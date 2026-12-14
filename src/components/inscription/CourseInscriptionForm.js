"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import { BookOpen, CheckCircle2, Loader2, MapPin, Phone, Sparkles, User, ArrowLeft, Download, Laptop, School, Info } from "lucide-react";

const fcfa = (n) => `${Number(n || 0).toLocaleString("fr-FR").replace(/[  ]/g, " ")} FCFA`;

export default function CourseInscriptionForm({ offers, cities, initialOffer, initialMode, open, closedMessage, phone, phones = [], online, logo }) {
  const [offer, setOffer] = useState(initialOffer);
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ firstName: "", lastName: "", gender: "", dateOfBirth: "", phone: "", email: "", city: "", startPeriod: "", message: "" });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);
  const isOnline = mode === "EN_LIGNE";
  const levels = useMemo(() => offers.filter((o) => o.kind === (isOnline ? "online" : "level")), [offers, isOnline]);
  const packs = useMemo(() => (isOnline ? [] : offers.filter((o) => o.kind === "pack")), [offers, isOnline]);
  const selected = offers.find((o) => o.key === offer);
  const chooseMode = (m) => {
    if (m === mode) return;
    setMode(m);
    setOffer("");
    setForm((f) => ({ ...f, city: "", startPeriod: "" }));
  };

  const downloadPdf = async () => {
    if (!done) return;
    try {
      const { downloadInscriptionSummaryPdf } = await import("@/lib/pdf-inscription");
      const enLigne = done.mode === "EN_LIGNE";
      const label = enLigne ? `${done.offer} · rentrée le ${online.start}` : done.offer;
      await downloadInscriptionSummaryPdf({
        formType: "SIMPLE",
        kindLabel: enLigne ? "Cours en ligne" : "Cours en présentiel",
        lastName: form.lastName,
        firstName: form.firstName,
        phone: form.phone,
        email: form.email,
        sessionTitle: enLigne ? `Cours en ligne · rentrée le ${online.start}` : `Cours en présentiel · ${form.city}`,
        totalAmount: done.price,
        dossiers: [{
          candidateNumber: done.candidateNumber,
          level: done.level,
          formula: enLigne ? "Cours en ligne" : "Cours en présentiel",
          modules: [{ label, price: done.price, type: "Cours" }],
          prepCourses: [],
          totalAmount: done.price,
        }],
        notice: enLigne ? {
          title: "Cours en ligne : informations pratiques",
          text: `${online.notice}${phones.length ? ` Secrétariat : ${phones.join(" · ")}.` : ""}`,
        } : null,
        nextSteps: enLigne ? [
          "Présentez ce document au secrétariat (imprimé ou sur votre téléphone).",
          "Réglez le montant total à la caisse de l'établissement avant la rentrée.",
          `Conservez le reçu officiel : il confirme votre place pour la rentrée du ${online.startShort}.`,
        ] : null,
      });
    } catch (err) {
      console.error(err);
      toast.error("Impossible de générer le PDF. Réessayez.");
    }
  };
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const input = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#003366] outline-none";

  const submit = async (e) => {
    e.preventDefault();
    if (!offer) return toast.error("Choisissez une formation.");
    setSending(true);
    try {
      const res = await fetch("/api/register/cours", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, offer, mode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Erreur lors de l'inscription.");
      setDone(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast.error(err.message, { duration: 8000 });
    } finally {
      setSending(false);
    }
  };

  const Header = (
    <div className="text-center mb-10">
      <Link href="/">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="Spass Mit Deutsch Bénin" className="h-16 mx-auto object-contain mb-5" />
      </Link>
      <span className="inline-flex items-center gap-2 rounded-full bg-[#003366]/5 text-[#003366] text-xs font-bold uppercase tracking-widest px-4 py-1.5"><BookOpen size={14} /> Inscription aux cours</span>
      <h1 className="mt-4 text-3xl md:text-4xl font-extrabold text-[#003366]">Inscrivez-vous à une formation</h1>
      <p className="mt-3 text-gray-500 max-w-xl mx-auto">Choisissez en ligne ou en présentiel, puis votre niveau, et laissez-nous vos coordonnées. À la fin, téléchargez votre récapitulatif PDF pour payer à la caisse.</p>
    </div>
  );

  if (!open) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-10 max-w-lg w-full text-center shadow-2xl border border-gray-100">
          <h1 className="text-2xl font-bold text-[#003366]">Inscriptions aux cours fermées</h1>
          <p className="mt-4 text-gray-500">{closedMessage || "Les inscriptions aux cours ne sont pas disponibles pour le moment."}</p>
          <a href={`tel:${phone.replace(/\s/g, "")}`} className="mt-8 inline-flex items-center gap-2 bg-[#003366] text-white px-6 py-3 rounded-xl font-bold"><Phone size={18} /> Nous appeler</a>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-slate-100 py-12 px-4">
        <div className="max-w-xl mx-auto">
          {Header}
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl p-10 shadow-2xl border border-gray-100 text-center">
            <div className="mx-auto h-20 w-20 rounded-full bg-green-50 text-green-600 flex items-center justify-center"><CheckCircle2 size={44} /></div>
            <h2 className="mt-6 text-2xl font-extrabold text-[#003366]">Inscription enregistrée !</h2>
            <p className="mt-3 text-gray-600">Merci {form.firstName}. Votre numéro de dossier :</p>
            <p className="mt-2 text-3xl font-mono font-extrabold text-[#D4AF37] tracking-wider">{done.candidateNumber}</p>
            <div className="mt-6 rounded-2xl bg-[#f5f8fc] p-5 text-left text-sm space-y-1">
              <p><span className="text-gray-500">Formation :</span> <strong className="text-[#003366]">{done.offer}</strong></p>
              <p><span className="text-gray-500">Montant :</span> <strong className="text-[#003366]">{fcfa(done.price)}</strong></p>
              {done.mode === "EN_LIGNE" ? (
                <p><span className="text-gray-500">Modalité :</span> <strong className="text-[#003366]">En ligne · rentrée le {online.start}</strong></p>
              ) : (
                <p><span className="text-gray-500">Centre :</span> <strong className="text-[#003366]">{form.city}</strong></p>
              )}
            </div>
            <button type="button" onClick={downloadPdf} className="mt-6 w-full flex items-center justify-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold uppercase tracking-wide py-4 rounded-xl shadow-lg shadow-[#D4AF37]/30 hover:bg-[#c9a42f] transition">
              <Download size={20} /> Télécharger mon récapitulatif (PDF)
            </button>
            <p className="mt-3 text-sm text-gray-500">{done.mode === "EN_LIGNE" ? "Présentez ce PDF au secrétariat, puis réglez à la caisse de l'établissement avant la rentrée." : "Présentez ce PDF à la caisse de l'établissement pour régler votre inscription."}</p>
            {done.mode === "EN_LIGNE" && (
              <div className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-left text-sm text-amber-900 flex gap-3">
                <Info size={18} className="shrink-0 mt-0.5" />
                <p>{online.notice}</p>
              </div>
            )}
            <p className="mt-5 text-sm text-gray-500">{form.email ? "Un e-mail de confirmation vous a été envoyé." : ""}</p>
            <Link href="/" className="mt-8 inline-flex items-center gap-2 text-[#003366] font-bold"><ArrowLeft size={18} /> Retour à l&apos;accueil</Link>
          </motion.div>
        </div>
      </div>
    );
  }

  const OfferCard = ({ o }) => {
    const active = o.key === offer;
    return (
      <button
        type="button"
        onClick={() => setOffer(o.key)}
        aria-pressed={active}
        className={`relative text-left rounded-2xl border-2 p-5 transition-all ${active ? "border-[#003366] bg-[#003366] text-white shadow-xl -translate-y-0.5" : "border-gray-200 bg-white hover:border-[#D4AF37] hover:shadow-md"}`}
      >
        {active && <CheckCircle2 size={20} className="absolute top-4 right-4 text-[#D4AF37]" />}
        <p className={`text-2xl font-extrabold ${active ? "text-[#D4AF37]" : "text-[#003366]"}`}>{o.kind === "pack" ? o.name : o.level}</p>
        <p className={`mt-1 text-xs ${active ? "text-white/70" : "text-gray-500"}`}>{o.duration}</p>
        <p className={`mt-3 font-bold ${active ? "text-white" : "text-[#003366]"}`}>{fcfa(o.price)}</p>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-slate-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {Header}
        <form onSubmit={submit} className="bg-white rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl border border-gray-100 space-y-10">
          <section>
            <h2 className="text-xl font-bold text-[#003366] flex items-center gap-2"><Sparkles className="text-[#D4AF37]" size={22} /> 1. Votre formation</h2>
            <div className="mt-5 grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Modalité du cours">
              {[
                { m: "EN_LIGNE", Icon: Laptop, title: "Cours en ligne", sub: `Rentrée le ${online.startShort} · inscriptions ouvertes`, badge: "Nouveau" },
                { m: "PRESENTIEL", Icon: School, title: "Cours en présentiel", sub: "Dans l'un de nos centres au Bénin" },
              ].map(({ m, Icon, title, sub, badge }) => {
                const on = mode === m;
                return (
                  <button key={m} type="button" role="radio" aria-checked={on} onClick={() => chooseMode(m)}
                    className={`relative flex items-center gap-4 text-left rounded-2xl border-2 p-5 transition-all ${on ? "border-[#D4AF37] bg-[#fffaf0] shadow-lg" : "border-gray-200 bg-white hover:border-[#D4AF37]/60"}`}>
                    <span className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center ${on ? "bg-[#003366] text-[#D4AF37]" : "bg-gray-100 text-gray-500"}`}><Icon size={24} /></span>
                    <span>
                      <span className="block font-extrabold text-[#003366]">{title}</span>
                      <span className="block text-xs text-gray-500 mt-0.5">{sub}</span>
                    </span>
                    {badge && <span className="absolute top-3 right-3 text-[10px] font-extrabold uppercase tracking-wider bg-[#D4AF37] text-[#003366] px-2 py-0.5 rounded-full">{badge}</span>}
                  </button>
                );
              })}
            </div>
            <p className="mt-5 text-sm text-gray-500">{isOnline ? `Cours d'allemand en ligne, niveaux A1 à B2. Rentrée le ${online.start}.` : "Cours de 45 minutes, 4 unités par jour, 5 jours par semaine."}</p>
            <div className={`mt-4 grid grid-cols-2 sm:grid-cols-3 ${isOnline ? "lg:grid-cols-4" : "lg:grid-cols-5"} gap-3`}>
              {levels.map((o) => <OfferCard key={o.key} o={o} />)}
            </div>
            {packs.length > 0 && (
              <>
                <p className="mt-6 text-sm font-bold text-gray-700">Ou un pack</p>
                <div className="mt-3 grid sm:grid-cols-2 gap-3">
                  {packs.map((o) => <OfferCard key={o.key} o={o} />)}
                </div>
              </>
            )}
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#003366] flex items-center gap-2"><MapPin className="text-[#D4AF37]" size={22} /> 2. {isOnline ? "Où habitez-vous ?" : "Votre centre"}</h2>
            {isOnline ? (
              <div className="mt-5 grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm font-bold text-gray-700 mb-1.5">Ville de résidence *</span>
                  <input name="city" value={form.city} onChange={set} required maxLength={60} placeholder="Ex. Cotonou, Lomé, Paris…" className={input} autoComplete="address-level2" />
                </label>
                <div className="rounded-xl bg-[#f5f8fc] px-4 py-3 text-sm text-[#003366] self-end">
                  <p className="font-bold">Rentrée : {online.start}</p>
                  <p className="text-gray-500 text-xs mt-0.5">Le secrétariat vous précise les horaires et l&apos;accès aux cours.</p>
                </div>
              </div>
            ) : (
            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-sm font-bold text-gray-700 mb-1.5">Ville *</span>
                <select name="city" value={form.city} onChange={set} required className={input}>
                  <option value="">Choisissez une ville</option>
                  {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="block text-sm font-bold text-gray-700 mb-1.5">Début souhaité</span>
                <select name="startPeriod" value={form.startPeriod} onChange={set} className={input}>
                  <option value="">Dès que possible</option>
                  <option value="Ce mois-ci">Ce mois-ci</option>
                  <option value="Le mois prochain">Le mois prochain</option>
                  <option value="Dans 2 à 3 mois">Dans 2 à 3 mois</option>
                </select>
              </label>
            </div>
            )}
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#003366] flex items-center gap-2"><User className="text-[#D4AF37]" size={22} /> 3. Vos coordonnées</h2>
            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              <label className="block"><span className="block text-sm font-bold text-gray-700 mb-1.5">Nom *</span><input name="lastName" value={form.lastName} onChange={set} required className={input} autoComplete="family-name" /></label>
              <label className="block"><span className="block text-sm font-bold text-gray-700 mb-1.5">Prénom(s) *</span><input name="firstName" value={form.firstName} onChange={set} required className={input} autoComplete="given-name" /></label>
              <label className="block"><span className="block text-sm font-bold text-gray-700 mb-1.5">Téléphone (WhatsApp) *</span><input name="phone" type="tel" value={form.phone} onChange={set} required placeholder="+229 ..." className={input} autoComplete="tel" /></label>
              <label className="block"><span className="block text-sm font-bold text-gray-700 mb-1.5">E-mail</span><input name="email" type="email" value={form.email} onChange={set} className={input} autoComplete="email" /></label>
              <label className="block"><span className="block text-sm font-bold text-gray-700 mb-1.5">Sexe</span>
                <select name="gender" value={form.gender} onChange={set} className={input}><option value="">—</option><option value="M">Masculin</option><option value="F">Féminin</option></select>
              </label>
              <label className="block"><span className="block text-sm font-bold text-gray-700 mb-1.5">Date de naissance</span><input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={set} className={input} /></label>
              <label className="block sm:col-span-2"><span className="block text-sm font-bold text-gray-700 mb-1.5">Une question ou une précision ?</span><textarea name="message" rows={3} value={form.message} onChange={set} className={input} /></label>
            </div>
          </section>

          <AnimatePresence>
            {selected && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl bg-[#003366] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-white/70">Votre choix</p>
                  <p className="text-lg font-bold">{selected.name}</p>
                </div>
                <p className="text-3xl font-extrabold text-[#D4AF37]">{fcfa(selected.price)}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <button type="submit" disabled={sending} className="w-full flex items-center justify-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold uppercase tracking-wide py-4 rounded-xl shadow-lg shadow-[#D4AF37]/30 hover:bg-[#c9a42f] disabled:opacity-60 transition">
            {sending ? <><Loader2 className="animate-spin" size={20} /> Envoi…</> : "Valider mon inscription"}
          </button>
        </form>
      </div>
    </div>
  );
}
