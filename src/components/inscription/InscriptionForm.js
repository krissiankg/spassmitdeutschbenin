"use client";
import React, { useState, useEffect } from "react";
import {
  Upload, CheckCircle, Loader2, User, Calendar, ShieldCheck,
  CreditCard, PlusCircle, ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { fileToCompactDataUrl, formDataSize, readApiError, MAX_PDF_BYTES, MAX_REQUEST_BYTES } from "@/lib/client-files";
import { motion } from "framer-motion";
import {
  getStandardModulesForLevel,
  getSpecialModulesForLevel,
  getInternalDiscount,
  getInternalExamPrice,
  LEARNER_TYPES,
  isExamenCompletSelected,
  isSessionLevelAllowed,
  sessionOffersAllLevels,
} from "@/lib/inscription-pricing";

const SUMMARY_STORAGE_KEY = "inscriptionSummary";

const isInternalPrep = (p) => /interne/i.test(p.label) || /_INT$/.test(p.code);

/**
 * Formulaire public d'inscription — formType SIMPLE | OSD
 */
export default function InscriptionForm({ formType = "SIMPLE" }) {
  const isOsd = formType === "OSD";
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [pricings, setPricings] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [learnerType, setLearnerType] = useState("");
  const [formSettings, setFormSettings] = useState(null);
  const [customFields, setCustomFields] = useState([]);
  const [customData, setCustomData] = useState({});
  const [customFiles, setCustomFiles] = useState({});
  const [file, setFile] = useState(null);
  const [selectedLevels, setSelectedLevels] = useState([]);
  const [selectedModules, setSelectedModules] = useState([]);
  const [selectedPrepCourses, setSelectedPrepCourses] = useState([]);
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", gender: "", dateOfBirth: "", birthPlace: "",
    country: "", idType: "", idNumber: "", idIssueDate: "", idExpiryDate: "",
    phone: "", email: "", sessionId: "",
  });

  useEffect(() => {
    fetch("/api/form-settings")
      .then((r) => r.json())
      .then((cfg) => {
        setFormSettings(cfg.settings);
        setCustomFields(cfg.fields || []);
        setSessions(cfg.activeSessions || []);
        setPricings(cfg.activePricings || []);
        const init = {};
        (cfg.fields || []).forEach((f) => { init[f.id] = ""; });
        setCustomData(init);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    let t = 0;
    selectedModules.forEach((c) => {
      const p = pricings.find((x) => x.code === c);
      if (p) t += p.price;
    });
    selectedPrepCourses.forEach((c) => {
      const p = pricings.find((x) => x.code === c);
      if (p) t += p.price;
    });
    ["A1", "A2", "B1", "B2"].forEach((lvl) => { t -= getInternalDiscount(pricings, lvl, selectedModules, learnerType); });
    setTotalPrice(t);
  }, [selectedModules, selectedPrepCourses, pricings, learnerType]);

  const hc = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const syncLevelsFromModules = (modulesNext) => {
    const levels = Array.from(
      new Set(
        modulesNext
          .map((code) => pricings.find((x) => x.code === code)?.level)
          .filter(Boolean)
      )
    );
    setSelectedLevels(levels);
  };

  const toggleExamenComplet = (lvl) => {
    const standards = getStandardModulesForLevel(pricings, lvl).map((p) => p.code);
    const alreadyComplet = isExamenCompletSelected(pricings, lvl, selectedModules);

    let next;
    if (alreadyComplet) {
      next = selectedModules.filter((c) => !standards.includes(c));
    } else {
      next = selectedModules.filter((c) => !standards.includes(c));
      next = Array.from(new Set([...next, ...standards]));
    }
    setSelectedModules(next);
    syncLevelsFromModules(next);
  };

  const toggleMod = (code) => {
    const pricing = pricings.find((p) => p.code === code);
    if (!pricing) return;
    const next = selectedModules.includes(code)
      ? selectedModules.filter((x) => x !== code)
      : [...selectedModules, code];
    setSelectedModules(next);
    syncLevelsFromModules(next);
  };

  const togglePrep = (code) => {
    const pricing = pricings.find((p) => p.code === code);
    if (!pricing) return;
    setSelectedPrepCourses((prev) => {
      if (prev.includes(code)) return prev.filter((x) => x !== code);
      // Une seule option prep (interne OU externe) par niveau
      const withoutSameLevel = prev.filter((c) => {
        const p = pricings.find((x) => x.code === c);
        return p?.level !== pricing.level;
      });
      return [...withoutSameLevel, code];
    });
  };

  /** Les photos sont compressées à l'envoi ; un PDF doit rester léger (limite Vercel de 4,5 Mo par requête). */
  const pickFile = (picked) => {
    if (!picked) return null;
    const isPdf = picked.type === "application/pdf" || /\.pdf$/i.test(picked.name || "");
    if (isPdf && picked.size > MAX_PDF_BYTES) {
      toast.error("PDF trop lourd (2,5 Mo maximum). Envoyez plutôt une photo de la pièce.");
      return null;
    }
    if (!isPdf && picked.size > 15 * 1024 * 1024) {
      toast.error("Image trop lourde (15 Mo maximum).");
      return null;
    }
    return picked;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.sessionId) {
      return toast.error("Champs obligatoires manquants");
    }
    if (!learnerType) return toast.error("Indiquez si vous êtes apprenant du centre ou candidat externe");
    const dossierLevels = Array.from(new Set(
      [...selectedModules, ...selectedPrepCourses]
        .map((code) => pricings.find((x) => x.code === code)?.level)
        .filter(Boolean)
    ));
    if (!dossierLevels.length) {
      return toast.error("Choisissez une épreuve ou un cours préparatoire");
    }
    if (!file) return toast.error("Importez votre pièce d'identité");
    setLoading(true);

    try {
      const documentBase64 = await fileToCompactDataUrl(file);
      const base64CustomFiles = {};
      for (const id of Object.keys(customFiles)) {
        if (customFiles[id]) base64CustomFiles[id] = await fileToCompactDataUrl(customFiles[id]);
      }

      const data = new FormData();
      Object.keys(formData).forEach((k) => data.append(k, formData[k] || ""));
      data.append("document", documentBase64);
      data.append("selectedLevels", JSON.stringify(dossierLevels));
      data.append("selectedModules", JSON.stringify(selectedModules));
      data.append("selectedPrepCourses", JSON.stringify(selectedPrepCourses));
      data.append("customData", JSON.stringify({ ...customData, ...base64CustomFiles }));
      data.append("formType", formType);
      data.append("learnerType", learnerType);

      if (formDataSize(data) > MAX_REQUEST_BYTES) {
        return toast.error("Votre dossier est trop lourd. Envoyez des photos plutôt que des PDF volumineux.");
      }

      const res = await fetch("/api/register", { method: "POST", body: data });
      if (res.ok) {
        const payload = await res.json();
        if (payload.summary) {
          try {
            sessionStorage.setItem(SUMMARY_STORAGE_KEY, JSON.stringify(payload.summary));
          } catch (_) {}
        }
        router.push("/inscription/recap");
      } else {
        toast.error(await readApiError(res), { duration: 8000 });
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la préparation des fichiers ou erreur réseau");
    } finally {
      setLoading(false);
    }
  };

  const formTypeActive = isOsd
    ? (formSettings?.osdFormActive ?? false)
    : (formSettings?.simpleFormActive ?? true);

  if (formSettings && (!formSettings.isOpen || !formTypeActive)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-10 max-w-lg w-full text-center shadow-2xl">
          <ShieldCheck size={40} className="text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[#003366] mb-3">Inscriptions Fermées</h2>
          <p className="text-gray-500 mb-6">
            {!formSettings.isOpen
              ? formSettings.closingMessage
              : isOsd
                ? "Le formulaire d'examen ÖSD n'est pas ouvert pour le moment."
                : "Le formulaire d'inscription aux cours n'est pas ouvert pour le moment."}
          </p>
          <Link href="/inscription" className="inline-block bg-[#003366] text-white px-8 py-3 rounded-xl font-bold">Retour</Link>
        </div>
      </div>
    );
  }

  const selectedSession = sessions.find((s) => s.id === formData.sessionId);
  const levelOrder = ["A1", "A2", "B1", "B2"];
  const levelPricings = pricings
    .filter((p) => p.category === "LEVEL" && isSessionLevelAllowed(selectedSession?.level, p.level))
    .sort((a, b) => levelOrder.indexOf(a.level) - levelOrder.indexOf(b.level));
  const offeredLevels = levelPricings.map((p) => p.level);
  const prepPricings = pricings
    .filter((p) => p.category === "PREP_COURSE" && offeredLevels.includes(p.level) && isInternalPrep(p) === (learnerType === "INTERNE"))
    .sort((a, b) => levelOrder.indexOf(a.level) - levelOrder.indexOf(b.level));
  const chooseLearnerType = (type) => {
    if (type === learnerType) return;
    setLearnerType(type);
    // Les cours préparatoires sont enregistrés à part pour les internes et les externes.
    setSelectedPrepCourses([]);
  };
  const accent = isOsd ? "#D4AF37" : "#003366";
  const input = `w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 outline-none ${isOsd ? "focus:ring-[#D4AF37]" : "focus:ring-[#003366]"}`;
  const pageBg = isOsd ? "bg-amber-50/20" : "bg-gray-50";

  return (
    <div className={`min-h-screen ${pageBg} py-8 sm:py-12 px-3 sm:px-4 pb-44 sm:pb-32`}>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <Link href="/inscription" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#003366] mb-4">
            <ArrowLeft size={16} /> Retour au choix
          </Link>
          <br />
          <Link href="/">
            <Image src="/logo.png" alt="SMD" width={80} height={80} className="h-20 mx-auto object-contain mb-4 hover:scale-105 transition-transform" />
          </Link>
          {isOsd ? (
            <span className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 border border-amber-200 px-4 py-2 rounded-full text-sm font-bold mb-4">
              Inscription Examen ÖSD
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 bg-blue-50 text-[#003366] px-4 py-2 rounded-full text-sm font-bold mb-4">
              Inscription Cours Réguliers
            </span>
          )}
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#003366] mb-2">
            {isOsd ? "Formulaire d'Inscription ÖSD" : "Formulaire de Préinscription"}
          </h1>
          <p className="text-gray-500 text-lg">
            {isOsd
              ? "Renseignez votre dossier pour passer l'examen de certification officielle."
              : "Rejoignez nos cours d'allemand toute l'année."}
          </p>
        </div>

        {isOsd && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
            <p className="font-bold text-amber-800 text-sm">Examen Officiel ÖSD — Certification Internationale</p>
            <p className="text-xs text-amber-700 mt-1">
              Ce formulaire est réservé à la période d&apos;examens ÖSD. Les données transmises serviront à l&apos;émission de votre certificat.
            </p>
          </div>
        )}

        <motion.form
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className={`bg-white rounded-3xl p-4 sm:p-8 md:p-12 shadow-2xl space-y-10 ${isOsd ? "border-2 border-amber-200" : "border border-gray-100"}`}
          onSubmit={handleSubmit}
        >
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-[#003366] flex items-center gap-2 border-b pb-4">
              <User className="text-[#D4AF37]" /> 1. Identité Officielle
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Prénom(s) *</label><input required type="text" name="firstName" value={formData.firstName} onChange={hc} className={input} placeholder="Jean Luc" /></div>
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Nom *</label><input required type="text" name="lastName" value={formData.lastName} onChange={hc} className={input} placeholder="Dupont" /></div>
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Sexe *</label><select required name="gender" value={formData.gender} onChange={hc} className={input}><option value="">Sélectionner</option><option value="M">Masculin</option><option value="F">Féminin</option></select></div>
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Date de naissance *</label><input required type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={hc} className={input} /></div>
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Lieu de naissance *</label><input required type="text" name="birthPlace" value={formData.birthPlace} onChange={hc} className={input} placeholder="Cotonou" /></div>
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Pays *</label><input required type="text" name="country" value={formData.country} onChange={hc} className={input} placeholder="Bénin" /></div>
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Téléphone *</label><input required type="tel" name="phone" value={formData.phone} onChange={hc} className={input} placeholder="+229 00000000" /></div>
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Email *</label><input required type="email" name="email" value={formData.email} onChange={hc} className={input} placeholder="exemple@mail.com" /></div>
            </div>
          </div>

          <div className={`space-y-6 p-6 rounded-2xl border ${isOsd ? "bg-amber-50/50 border-amber-100" : "bg-gray-50/50 border-gray-100"}`}>
            <h3 className="text-lg font-bold text-[#003366] flex items-center gap-2">
              <ShieldCheck className="text-[#D4AF37]" size={20} /> 2. Document d&apos;Identité
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Nature *</label><select required name="idType" value={formData.idType} onChange={hc} className={input}><option value="">Sélectionner</option><option value="CIP">CIP</option><option value="CNI">CNI</option><option value="PASSPORT">Passeport</option></select></div>
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Numéro *</label><input required type="text" name="idNumber" value={formData.idNumber} onChange={hc} className={input} /></div>
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Date création *</label><input required type="date" name="idIssueDate" value={formData.idIssueDate} onChange={hc} className={input} /></div>
              <div><label className="block text-sm font-bold text-gray-600 mb-2">Expiration *</label><input required type="date" name="idExpiryDate" value={formData.idExpiryDate} onChange={hc} className={input} /></div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-600 mb-3">Pièce jointe (photo jusqu&apos;à 15 Mo ou PDF de 2,5 Mo max) *</label>
                <div className={`border-2 border-dashed rounded-2xl p-6 text-center ${file ? "border-green-400 bg-green-50" : isOsd ? "border-amber-300 bg-white hover:bg-amber-50/30" : "border-gray-300 bg-white hover:bg-gray-50"}`}>
                  <input
                    required
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    id={`id-upload-${formType}`}
                    className="sr-only"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        const picked = pickFile(e.target.files[0]);
                        setFile(picked);
                        if (!picked) e.target.value = "";
                      }
                    }}
                  />
                  <label htmlFor={`id-upload-${formType}`} className="cursor-pointer flex flex-col items-center">
                    {file ? (
                      <><CheckCircle className="text-green-500 mb-2" size={32} /><p className="font-bold text-green-700">{file.name}</p></>
                    ) : (
                      <><Upload className="mb-3" style={{ color: accent }} size={32} /><p className="font-bold text-lg text-[#003366]">Cliquer pour uploader</p></>
                    )}
                  </label>
                </div>
              </div>
            </div>
          </div>

          {customFields.length > 0 && (
            <div className="space-y-6 bg-blue-50/20 p-6 rounded-2xl border border-blue-50">
              <h3 className="text-lg font-bold text-[#003366] flex items-center gap-2">
                <ShieldCheck className="text-[#D4AF37]" size={20} /> Informations Complémentaires
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {customFields.map((f) => (
                  <div key={f.id} className={f.type === "TEXT" ? "md:col-span-2" : ""}>
                    <label className="block text-sm font-bold text-gray-600 mb-2">{f.label} {f.required ? "*" : ""}</label>
                    {f.type === "TEXT" && <input type="text" required={f.required} value={customData[f.id] || ""} onChange={(e) => setCustomData({ ...customData, [f.id]: e.target.value })} className={input} />}
                    {f.type === "NUMBER" && <input type="number" required={f.required} value={customData[f.id] || ""} onChange={(e) => setCustomData({ ...customData, [f.id]: e.target.value })} className={input} />}
                    {f.type === "DATE" && <input type="date" required={f.required} value={customData[f.id] || ""} onChange={(e) => setCustomData({ ...customData, [f.id]: e.target.value })} className={input} />}
                    {f.type === "SELECT" && (
                      <select required={f.required} value={customData[f.id] || ""} onChange={(e) => setCustomData({ ...customData, [f.id]: e.target.value })} className={input}>
                        <option value="">Sélectionner</option>
                        {f.options.map((o, i) => <option key={i} value={o}>{o}</option>)}
                      </select>
                    )}
                    {f.type === "FILE" && (
                      <input type="file" accept=".pdf,image/*" required={f.required} onChange={(e) => {
                      const picked = pickFile(e.target.files?.[0]);
                      if (picked) {
                        setCustomFiles({ ...customFiles, [f.id]: picked });
                      } else {
                        e.target.value = "";
                        const rest = { ...customFiles };
                        delete rest[f.id];
                        setCustomFiles(rest);
                      }
                    }} className={input} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-6">
            <h3 className="text-xl font-bold text-[#003366] flex items-center gap-2 border-b pb-4">
              <Calendar className="text-[#D4AF37]" /> 3. {isOsd ? "Choix de l'examen ÖSD" : "Niveau et épreuves"}
            </h3>

            <div className={`p-6 rounded-2xl border ${isOsd ? "bg-amber-50/50 border-amber-100" : "bg-blue-50/50 border-blue-100"}`}>
              <label className={`block text-sm font-bold mb-3 ${isOsd ? "text-amber-800" : "text-[#003366]"}`}>
                {isOsd ? "Session d'examen *" : "Session *"}
              </label>
              <select
                required
                name="sessionId"
                value={formData.sessionId}
                onChange={(e) => {
                  const nextSessionId = e.target.value;
                  const nextSession = sessions.find((s) => s.id === nextSessionId);
                  setFormData({ ...formData, sessionId: nextSessionId });
                  if (nextSession && !sessionOffersAllLevels(nextSession.level)) {
                    const nextModules = selectedModules.filter((code) => {
                      const p = pricings.find((x) => x.code === code);
                      return p && isSessionLevelAllowed(nextSession.level, p.level);
                    });
                    setSelectedModules(nextModules);
                    syncLevelsFromModules(nextModules);
                    setSelectedPrepCourses((prev) =>
                      prev.filter((code) => {
                        const p = pricings.find((x) => x.code === code);
                        return p && isSessionLevelAllowed(nextSession.level, p.level);
                      })
                    );
                  }
                }}
                className={`w-full px-4 py-3 bg-white border rounded-xl outline-none shadow-sm ${isOsd ? "border-amber-200 focus:ring-2 focus:ring-[#D4AF37]" : "border-gray-200 focus:ring-2 focus:ring-[#003366]"}`}
              >
                <option value="">{isOsd ? "Sélectionnez une session ÖSD disponible" : "Sélectionnez une session disponible"}</option>
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({sessionOffersAllLevels(s.level) && String(s.level).toUpperCase().startsWith("MULTI") ? "Multi-niveaux" : s.level})
                  </option>
                ))}
              </select>
            </div>

            <fieldset className="rounded-2xl border-2 border-[#003366]/30 bg-white p-5">
              <legend className="px-2 text-sm font-bold text-[#003366]">Vous êtes *</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  ["INTERNE", "Vous suivez les cours du centre. Le tarif réduit est vérifié au secrétariat."],
                  ["EXTERNE", "Vous ne suivez pas les cours du centre."],
                ].map(([type, hint]) => (
                  <label key={type} className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${learnerType === type ? "border-[#D4AF37] bg-amber-50/50" : "border-gray-100 bg-gray-50 hover:border-gray-200"}`}>
                    <input type="radio" name="learnerType" required value={type} checked={learnerType === type} onChange={() => chooseLearnerType(type)} className="w-5 h-5 mt-0.5 accent-[#D4AF37]" />
                    <span>
                      <span className="block font-bold text-gray-800">{LEARNER_TYPES[type]}</span>
                      <span className="block text-xs text-gray-600 mt-0.5">{hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {!learnerType && (
              <p className="text-sm text-gray-600">Choisissez votre statut pour voir les examens et leurs tarifs.</p>
            )}

            {learnerType && (<>
            <div className="rounded-2xl border-2 border-[#003366]/30 bg-blue-50/40 p-5">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[10px] font-black uppercase tracking-widest bg-[#003366] text-white px-2 py-1 rounded">Forfait</span>
                <h4 className="text-sm font-bold text-[#003366]">Examen complet</h4>
              </div>
              <p className="text-xs text-gray-600 mb-4">
                Un seul choix par niveau : toutes les épreuves de ce niveau sont incluses. Le montant est le tarif de l&apos;examen, sans cours préparatoire.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {levelPricings.map((lvl) => {
                  const checked = isExamenCompletSelected(pricings, lvl.level, selectedModules);
                  const included = getStandardModulesForLevel(pricings, lvl.level).map((m) => m.label).join(", ");
                  return (
                    <label
                      key={lvl.id}
                      className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        checked
                          ? isOsd
                            ? "border-[#D4AF37] bg-white shadow-sm"
                            : "border-[#003366] bg-white shadow-sm"
                          : isOsd
                            ? "border-transparent bg-white/80 hover:border-[#D4AF37]/40"
                            : "border-transparent bg-white/80 hover:border-[#003366]/30"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className={`w-5 h-5 mt-0.5 ${isOsd ? "accent-[#D4AF37]" : "accent-[#003366]"}`}
                        checked={checked}
                        onChange={() => toggleExamenComplet(lvl.level)}
                      />
                      <span className="text-gray-800">
                        <span className="block font-bold">{lvl.label}</span>
                        <span className={`block text-xs font-bold mt-0.5 ${isOsd ? "text-amber-700" : "text-[#003366]"}`}>{((learnerType === "INTERNE" && getInternalExamPrice(pricings, lvl.level)) || lvl.price).toLocaleString("fr-FR")} FCFA</span>
                        {included && <span className="block text-xs text-gray-500 mt-1">Inclut : {included}</span>}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-gray-400">
              <span className="flex-1 h-px bg-gray-200" />
              ou, à la place
              <span className="flex-1 h-px bg-gray-200" />
            </div>

            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/30 p-5 space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-amber-500 text-white px-2 py-1 rounded">À la carte</span>
                  <h4 className="text-sm font-bold text-[#003366]">Épreuves au choix</h4>
                </div>
                <p className="text-xs text-gray-600">
                  Alternative au forfait : cochez les épreuves voulues. NUR SCHREIBEN fait partie du niveau B1 et se combine avec les autres épreuves.
                </p>
              </div>
              {levelPricings.map((lvlRow) => {
                const lvlCode = lvlRow.level;
                const mods = getStandardModulesForLevel(pricings, lvlCode);
                const specials = getSpecialModulesForLevel(pricings, lvlCode);
                return (
                  <motion.div
                    key={`epreuves_${lvlCode}`}
                    className="p-4 rounded-xl border border-amber-100 bg-white"
                  >
                    <h5 className="font-bold text-[#003366] flex items-center gap-2 mb-3">
                      <PlusCircle size={16} className="text-[#D4AF37]" />
                      Niveau {lvlCode}
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[...mods, ...specials].map((m) => (
                        <label key={m.id} className="flex items-center gap-3 p-3 bg-amber-50/40 rounded-xl border border-amber-100 cursor-pointer hover:bg-amber-50">
                          <input
                            type="checkbox"
                            className="w-4 h-4 accent-[#D4AF37]"
                            checked={selectedModules.includes(m.code)}
                            onChange={() => toggleMod(m.code)}
                          />
                          <span className="text-sm font-medium text-gray-700">
                            {m.label}
                            <span className="text-xs text-amber-700 font-bold block">{m.price.toLocaleString("fr-FR")} FCFA</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {prepPricings.length > 0 && (
              <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-white p-5">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-gray-200 text-gray-700 px-2 py-1 rounded">Facultatif</span>
                  <h4 className="text-sm font-bold text-[#003366]">Cours préparatoires</h4>
                </div>
                <p className="text-xs text-gray-600 mb-4">
                  Indépendant de l&apos;examen : un cours préparatoire peut être envoyé seul. Un seul choix par niveau.
                </p>
                <div className="space-y-4">
                  {offeredLevels.map((lvlCode) => {
                    const rows = prepPricings.filter((p) => p.level === lvlCode);
                    if (!rows.length) return null;
                    return (
                      <div key={`prep_${lvlCode}`}>
                        <h5 className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">Niveau {lvlCode}</h5>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {[...rows].sort((a, b) => {
                            const interne = (p) => /interne/i.test(p.label) || /_INT$/.test(p.code);
                            return Number(interne(a)) - Number(interne(b));
                          }).map((p) => {
                            const isInterne = /interne/i.test(p.label) || /_INT$/.test(p.code);
                            return (
                              <label
                                key={p.id}
                                className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                  selectedPrepCourses.includes(p.code)
                                    ? "border-amber-500 bg-amber-50/50"
                                    : "border-gray-100 hover:border-gray-200 bg-gray-50"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  className="w-5 h-5 accent-amber-500"
                                  checked={selectedPrepCourses.includes(p.code)}
                                  onChange={() => togglePrep(p.code)}
                                />
                                <span className="font-bold text-gray-800">
                                  <span className={`inline-block text-[10px] uppercase tracking-wide px-2 py-0.5 rounded mb-1 ${isInterne ? "bg-blue-100 text-blue-800" : "bg-violet-100 text-violet-800"}`}>
                                    {isInterne ? "Interne" : "Externe"}
                                  </span>
                                  <span className="block">{p.label}</span>
                                  <span className="text-xs text-amber-600 font-bold block mt-1">{p.price ? `${p.price.toLocaleString("fr-FR")} FCFA` : "Gratuit"}</span>
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            </>)}
          </div>

          <div className="pt-8">
            <button
              disabled={loading}
              type="submit"
              className="w-full py-5 text-white rounded-2xl font-black text-xl shadow-xl hover:scale-[1.02] transition-transform flex justify-center items-center gap-3"
              style={{ backgroundColor: accent }}
            >
              {loading ? <Loader2 className="animate-spin" size={24} /> : <CheckCircle size={24} />}
              {loading ? "Génération du dossier..." : isOsd ? "Soumettre mon dossier ÖSD" : "Soumettre mon inscription"}
            </button>
          </div>
        </motion.form>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#003366] text-white p-4 sm:p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.2)] z-50 border-t-4 border-[#D4AF37]">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <div className="flex items-center gap-3">
            <CreditCard size={32} className="text-[#D4AF37]" />
            <div>
              <p className="text-sm text-blue-200">{isOsd ? "Frais d'examen estimés" : "Estimation des frais"}</p>
              <p className="text-2xl font-black">
                {totalPrice.toLocaleString("fr-FR")} <span className="text-lg text-[#D4AF37]">FCFA</span>
              </p>
            </div>
          </div>
          <p className="text-xs text-blue-100 sm:max-w-xs sm:text-right opacity-80">
            Total = épreuves sélectionnées + cours préparatoires. À régler à la caisse.
          </p>
        </div>
      </div>
    </div>
  );
}

export { SUMMARY_STORAGE_KEY };
