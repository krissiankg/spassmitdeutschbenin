"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import {
  ArrowLeft, ArrowRight, BookOpen, CalendarDays, CheckCircle2, ChevronDown, Download, Info, Laptop, Loader2, Mail, MapPin,
  MessageSquare, Phone, Receipt, School, ShieldCheck, User, Wifi,
} from "lucide-react";

const fcfa = (n) => `${Number(n || 0).toLocaleString("fr-FR").replace(/[  ]/g, " ")} FCFA`;

const LEVEL_TONES = {
  A1: "from-[#00509e] to-[#003366]",
  A2: "from-[#0077cc] to-[#00509e]",
  B1: "from-[#D4AF37] to-[#b8932a]",
  B2: "from-[#DD0000] to-[#a30000]",
  C1: "from-[#1f2937] to-[#003366]",
};

function Field({ label, required, icon: Icon, select = false, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-sm font-bold text-gray-700 mb-1.5">{label}{required && <span className="text-[#DD0000]"> *</span>}</span>
      <span className="relative block">
        {Icon && <Icon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />}
        {children}
        {select && <ChevronDown size={18} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#003366]" />}
      </span>
    </label>
  );
}

function StepTitle({ n, done, title, hint }) {
  return (
    <div className="flex items-start gap-4">
      <span className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center font-extrabold transition-colors ${done ? "bg-green-500 text-white" : "bg-[#003366] text-[#D4AF37]"}`}>
        {done ? <CheckCircle2 size={20} /> : n}
      </span>
      <div>
        <h2 className="text-xl font-extrabold text-[#003366]">{title}</h2>
        {hint && <p className="text-sm text-gray-500 mt-0.5">{hint}</p>}
      </div>
    </div>
  );
}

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
  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const chooseMode = (m) => {
    if (m === mode) return;
    setMode(m);
    setOffer("");
    setForm((f) => ({ ...f, city: "", startPeriod: "" }));
  };
  const input = "w-full pl-11 pr-4 py-3.5 bg-[#f7f9fc] border-2 border-transparent rounded-xl text-gray-800 placeholder:text-gray-400 focus:bg-white focus:border-[#003366] focus:ring-4 focus:ring-[#003366]/10 outline-none transition";
  const inputNoIcon = input.replace("pl-11", "pl-4");

  const stepDone = {
    formation: Boolean(selected),
    lieu: Boolean(form.city.trim()),
    contact: Boolean(form.lastName.trim() && form.firstName.trim() && form.phone.trim()),
  };
  const progress = Math.round(((stepDone.formation ? 1 : 0) + (stepDone.lieu ? 1 : 0) + (stepDone.contact ? 1 : 0)) / 3 * 100);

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

  const submit = async (e) => {
    e.preventDefault();
    if (!offer) {
      document.getElementById("etape-formation")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return toast.error("Choisissez votre niveau.");
    }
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

  const hero = (children) => (
    <div className="relative overflow-hidden bg-[#003366] text-white">
      <div aria-hidden className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]" />
      <div aria-hidden className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#00509e]/60 blur-3xl" />
      <div aria-hidden className="absolute right-0 -bottom-24 h-72 w-72 rounded-full bg-[#D4AF37]/25 blur-3xl" />
      <div className="h-1 flex absolute top-0 inset-x-0"><span className="flex-1 bg-black" /><span className="flex-1 bg-[#DD0000]" /><span className="flex-1 bg-[#FFCE00]" /></div>
      <div className="relative max-w-6xl mx-auto px-5 pt-8 pb-28 md:pb-32">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"><ArrowLeft size={17} /> Accueil</Link>
          <Link href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt="Spass Mit Deutsch Bénin" className="h-12 w-12 rounded-full bg-white p-1 object-contain" />
          </Link>
        </div>
        {children}
      </div>
    </div>
  );

  if (!open) {
    return (
      <div className="min-h-screen bg-[#f2f5fa] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-10 max-w-lg w-full text-center shadow-2xl border border-gray-100">
          <h1 className="text-2xl font-bold text-[#003366]">Inscriptions aux cours fermées</h1>
          <p className="mt-4 text-gray-500">{closedMessage || "Les inscriptions aux cours ne sont pas disponibles pour le moment."}</p>
          <a href={`tel:${phone.replace(/\s/g, "")}`} className="mt-8 inline-flex items-center gap-2 bg-[#003366] text-white px-6 py-3 rounded-xl font-bold"><Phone size={18} /> Nous appeler</a>
        </div>
      </div>
    );
  }

  if (done) {
    const enLigne = done.mode === "EN_LIGNE";
    return (
      <div className="min-h-screen bg-[#f2f5fa]">
        {hero(
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-10 text-center">
            <h1 className="text-3xl md:text-4xl font-extrabold">Inscription enregistrée !</h1>
            <p className="mt-3 text-white/75">Merci {form.firstName}, il ne reste plus qu&apos;à régler votre inscription.</p>
          </motion.div>
        )}
        <div className="relative -mt-20 max-w-xl mx-auto px-4 pb-16">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 120, damping: 14 }}
            className="bg-white rounded-3xl p-8 md:p-10 shadow-2xl border border-gray-100 text-center">
            <motion.div initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.15 }}
              className="relative mx-auto h-20 w-20 rounded-full bg-green-500 text-white flex items-center justify-center shadow-xl shadow-green-500/30">
              <span className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-30" />
              <CheckCircle2 size={44} className="relative" />
            </motion.div>
            <p className="mt-6 text-sm font-bold uppercase tracking-widest text-gray-500">Votre numéro de dossier</p>
            <p className="mt-1 text-3xl md:text-4xl font-mono font-extrabold text-[#003366] tracking-wider">{done.candidateNumber}</p>
            <div className="mt-6 grid grid-cols-2 gap-3 text-left">
              <div className="rounded-2xl bg-[#f5f8fc] p-4">
                <p className="text-xs text-gray-500">Formation</p>
                <p className="mt-0.5 font-bold text-[#003366] leading-snug">{done.offer}</p>
              </div>
              <div className="rounded-2xl bg-[#fffaf0] p-4">
                <p className="text-xs text-gray-500">À régler</p>
                <p className="mt-0.5 font-extrabold text-[#003366] text-lg">{fcfa(done.price)}</p>
              </div>
              <div className="col-span-2 rounded-2xl bg-[#f5f8fc] p-4 flex items-center gap-3">
                {enLigne ? <CalendarDays size={20} className="text-[#D4AF37] shrink-0" /> : <MapPin size={20} className="text-[#D4AF37] shrink-0" />}
                <p className="text-sm"><span className="text-gray-500">{enLigne ? "En ligne · rentrée le" : "Centre :"}</span> <strong className="text-[#003366]">{enLigne ? online.start : form.city}</strong></p>
              </div>
            </div>
            <motion.button type="button" onClick={downloadPdf} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="mt-7 w-full flex items-center justify-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold uppercase tracking-wide py-4 rounded-xl shadow-lg shadow-[#D4AF37]/40 hover:bg-[#c9a42f] transition-colors">
              <Download size={20} /> Télécharger mon récapitulatif (PDF)
            </motion.button>
            <p className="mt-3 text-sm text-gray-500">{enLigne ? "Présentez ce PDF au secrétariat, puis réglez à la caisse de l'établissement avant la rentrée." : "Présentez ce PDF à la caisse de l'établissement pour régler votre inscription."}</p>
            {enLigne && (
              <div className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-left text-sm text-amber-900 flex gap-3">
                <Info size={18} className="shrink-0 mt-0.5" />
                <p>{online.notice}</p>
              </div>
            )}
            {form.email && <p className="mt-5 text-sm text-gray-500">Un e-mail de confirmation vous a été envoyé.</p>}
            <Link href="/" className="mt-7 inline-flex items-center gap-2 text-[#003366] font-bold hover:gap-3 transition-all"><ArrowLeft size={18} /> Retour à l&apos;accueil</Link>
          </motion.div>
        </div>
      </div>
    );
  }

  const renderOffer = (o, i) => {
    const active = o.key === offer;
    const tone = LEVEL_TONES[o.level] || LEVEL_TONES.A1;
    const isPack = o.kind === "pack";
    return (
      <motion.button
        key={o.key}
        type="button"
        onClick={() => setOffer(o.key)}
        aria-pressed={active}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.05 }}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.97 }}
        className={`relative text-left rounded-2xl p-[2px] transition-all ${active ? "bg-gradient-to-br from-[#D4AF37] to-[#b8932a] shadow-xl shadow-[#D4AF37]/25" : "bg-gray-200 hover:bg-[#D4AF37]/60"}`}
      >
        <span className={`block h-full rounded-[14px] p-4 ${active ? "bg-[#003366] text-white" : "bg-white"}`}>
          <span className="flex items-start justify-between gap-2">
            {isPack ? (
              <span className={`text-lg font-extrabold leading-tight ${active ? "text-[#D4AF37]" : "text-[#003366]"}`}>{o.name}</span>
            ) : (
              <span className={`h-11 w-11 rounded-xl bg-gradient-to-br ${tone} text-white flex items-center justify-center text-lg font-extrabold shadow-md`}>{o.level}</span>
            )}
            <span className={`h-6 w-6 shrink-0 rounded-full border-2 flex items-center justify-center ${active ? "border-[#D4AF37] bg-[#D4AF37]" : "border-gray-300"}`}>
              {active && <CheckCircle2 size={16} className="text-[#003366]" />}
            </span>
          </span>
          <span className={`mt-3 block text-xs ${active ? "text-white/70" : "text-gray-500"}`}>{o.duration}</span>
          <span className={`mt-1 flex flex-wrap items-baseline gap-x-1 font-extrabold ${active ? "text-[#D4AF37]" : "text-[#003366]"}`}>
            <span className="text-base sm:text-lg whitespace-nowrap">{Number(o.price || 0).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ")}</span>
            <span className={`text-xs font-bold ${active ? "text-white/70" : "text-gray-400"}`}>FCFA</span>
          </span>
        </span>
      </motion.button>
    );
  };

  const nextSteps = isOnline
    ? ["Vous recevez votre numéro de dossier", "Vous téléchargez votre récapitulatif PDF", `Vous réglez à la caisse avant le ${online.startShort}`]
    : ["Vous recevez votre numéro de dossier", "Vous téléchargez votre récapitulatif PDF", "Vous réglez à la caisse de votre centre"];

  const Summary = (
    <div className="rounded-3xl bg-white shadow-2xl shadow-[#003366]/10 border border-gray-100 overflow-hidden">
      <div className="bg-[#003366] text-white p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-white/60">Votre inscription</p>
        <AnimatePresence mode="wait">
          <motion.div key={offer || "none"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <p className="mt-2 text-lg font-bold leading-snug">{selected ? selected.name : "Choisissez votre niveau"}</p>
            <p className="mt-3 text-3xl font-extrabold text-[#D4AF37]">{selected ? fcfa(selected.price) : "—"}</p>
          </motion.div>
        </AnimatePresence>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
          {isOnline ? <><Wifi size={13} className="text-[#D4AF37]" /> En ligne · rentrée le {online.start}</> : <><School size={13} className="text-[#D4AF37]" /> En présentiel{form.city ? ` · ${form.city}` : ""}</>}
        </p>
      </div>
      <div className="p-6">
        <div className="flex items-center justify-between text-xs font-bold text-gray-500"><span>Progression</span><span>{progress} %</span></div>
        <div className="mt-2 h-2 rounded-full bg-gray-100 overflow-hidden">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#003366]" animate={{ width: `${progress}%` }} transition={{ type: "spring", stiffness: 80, damping: 18 }} />
        </div>
        <p className="mt-6 text-xs font-bold uppercase tracking-widest text-gray-500">Et ensuite ?</p>
        <ol className="mt-3 space-y-3">
          {nextSteps.map((t, i) => (
            <li key={t} className="flex items-start gap-3 text-sm text-gray-700">
              <span className="h-6 w-6 shrink-0 rounded-full bg-[#D4AF37]/15 text-[#8a6d12] text-xs font-extrabold flex items-center justify-center">{i + 1}</span>{t}
            </li>
          ))}
        </ol>
        <button type="submit" form="form-cours" disabled={sending}
          className="mt-6 w-full hidden lg:flex items-center justify-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold uppercase tracking-wide py-4 rounded-xl shadow-lg shadow-[#D4AF37]/30 hover:bg-[#c9a42f] disabled:opacity-60 transition">
          {sending ? <><Loader2 className="animate-spin" size={20} /> Envoi…</> : <>Valider mon inscription <ArrowRight size={18} /></>}
        </button>
        <p className="mt-4 flex items-center gap-2 text-xs text-gray-400"><ShieldCheck size={14} /> Aucun paiement en ligne : vous payez à la caisse.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f2f5fa] pb-28 lg:pb-0">
      {hero(
        <div className="mt-8 md:mt-10 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-widest px-4 py-1.5"><BookOpen size={14} className="text-[#D4AF37]" /> Inscription aux cours d&apos;allemand</span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold leading-tight">Inscrivez-vous en <span className="text-[#D4AF37]">3 étapes</span></h1>
          <p className="mt-3 text-white/75 md:text-lg">Choisissez votre formule et votre niveau, indiquez vos coordonnées, puis téléchargez votre récapitulatif pour payer à la caisse.</p>
        </div>
      )}

      <div className="relative -mt-20 md:-mt-24 max-w-6xl mx-auto px-4 pb-16 grid gap-6 lg:grid-cols-[1fr_340px] items-start">
        <form id="form-cours" onSubmit={submit} className="bg-white rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl shadow-[#003366]/10 border border-gray-100 space-y-12">
          <section id="etape-formation" className="scroll-mt-24">
            <StepTitle n={1} done={stepDone.formation} title="Votre formation" hint="Cours en ligne ou en présentiel, puis votre niveau." />
            <div className="mt-6 grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Modalité du cours">
              {[
                { m: "EN_LIGNE", Icon: Laptop, title: "Cours en ligne", sub: `Rentrée le ${online.start}`, badge: "Nouveau" },
                { m: "PRESENTIEL", Icon: School, title: "Cours en présentiel", sub: "Dans l'un de nos centres au Bénin" },
              ].map(({ m, Icon, title, sub, badge }) => {
                const on = mode === m;
                return (
                  <motion.button key={m} type="button" role="radio" aria-checked={on} onClick={() => chooseMode(m)} whileTap={{ scale: 0.98 }}
                    className={`relative flex items-center gap-4 text-left rounded-2xl border-2 p-5 transition-all ${on ? "border-[#003366] bg-gradient-to-br from-[#003366] to-[#00509e] text-white shadow-xl shadow-[#003366]/25" : "border-gray-200 bg-white hover:border-[#003366]/40"}`}>
                    <span className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center ${on ? "bg-[#D4AF37] text-[#003366]" : "bg-[#f2f5fa] text-[#003366]"}`}><Icon size={24} /></span>
                    <span>
                      <span className="block font-extrabold">{title}</span>
                      <span className={`block text-xs mt-0.5 ${on ? "text-white/75" : "text-gray-500"}`}>{sub}</span>
                    </span>
                    {badge && <span className="absolute -top-2.5 right-4 text-[10px] font-extrabold uppercase tracking-wider bg-[#D4AF37] text-[#003366] px-2.5 py-1 rounded-full shadow">{badge}</span>}
                  </motion.button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={mode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                {isOnline ? (
                  <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#fffaf0] border border-[#D4AF37]/30 px-4 py-3 text-sm text-[#5c4a0c]">
                    <CalendarDays size={20} className="text-[#D4AF37] shrink-0" />
                    <p><strong>Cours 100 % en ligne</strong>, niveaux A1 à B2. Rentrée le <strong>{online.start}</strong>.</p>
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-gray-500">Cours de 45 minutes, 4 unités par jour, 5 jours par semaine.</p>
                )}
                <div className={`mt-4 grid grid-cols-2 sm:grid-cols-3 ${isOnline ? "xl:grid-cols-4" : "xl:grid-cols-5"} gap-3`}>
                  {levels.map((o, i) => renderOffer(o, i))}
                </div>
                {packs.length > 0 && (
                  <>
                    <p className="mt-6 text-sm font-bold text-gray-700">Ou un pack</p>
                    <div className="mt-3 grid sm:grid-cols-2 gap-3">
                      {packs.map((o, i) => renderOffer(o, i))}
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </section>

          <section>
            <StepTitle n={2} done={stepDone.lieu} title={isOnline ? "Où habitez-vous ?" : "Votre centre"} hint={isOnline ? "Les cours se suivent depuis chez vous, partout." : "Choisissez le centre le plus proche de chez vous."} />
            <div className="mt-6 grid sm:grid-cols-2 gap-4">
              {isOnline ? (
                <Field label="Ville de résidence" required icon={MapPin}>
                  <input name="city" value={form.city} onChange={set} required maxLength={60} placeholder="Ex. Cotonou, Lomé, Paris…" className={input} autoComplete="address-level2" />
                </Field>
              ) : (
                <>
                  <Field label="Ville" required icon={MapPin} select>
                    <select name="city" value={form.city} onChange={set} required className={`${input} appearance-none pr-10`}>
                      <option value="">Choisissez une ville</option>
                      {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </Field>
                  <Field label="Début souhaité" icon={CalendarDays} select>
                    <select name="startPeriod" value={form.startPeriod} onChange={set} className={`${input} appearance-none pr-10`}>
                      <option value="">Dès que possible</option>
                      <option value="Ce mois-ci">Ce mois-ci</option>
                      <option value="Le mois prochain">Le mois prochain</option>
                      <option value="Dans 2 à 3 mois">Dans 2 à 3 mois</option>
                    </select>
                  </Field>
                </>
              )}
            </div>
          </section>

          <section>
            <StepTitle n={3} done={stepDone.contact} title="Vos coordonnées" hint="Le secrétariat vous contactera à ce numéro." />
            <div className="mt-6 grid sm:grid-cols-2 gap-4">
              <Field label="Nom" required icon={User}><input name="lastName" value={form.lastName} onChange={set} required className={input} autoComplete="family-name" /></Field>
              <Field label="Prénom(s)" required icon={User}><input name="firstName" value={form.firstName} onChange={set} required className={input} autoComplete="given-name" /></Field>
              <Field label="Téléphone (WhatsApp)" required icon={Phone}><input name="phone" type="tel" value={form.phone} onChange={set} required placeholder="+229 ..." className={input} autoComplete="tel" /></Field>
              <Field label="E-mail" icon={Mail}><input name="email" type="email" value={form.email} onChange={set} placeholder="facultatif" className={input} autoComplete="email" /></Field>
              <div>
                <span className="block text-sm font-bold text-gray-700 mb-1.5">Sexe</span>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Sexe">
                  {[["M", "Masculin"], ["F", "Féminin"]].map(([v, l]) => (
                    <button key={v} type="button" role="radio" aria-checked={form.gender === v} onClick={() => setForm((f) => ({ ...f, gender: f.gender === v ? "" : v }))}
                      className={`py-3.5 rounded-xl border-2 font-bold text-sm transition ${form.gender === v ? "border-[#003366] bg-[#003366] text-white" : "border-transparent bg-[#f7f9fc] text-gray-600 hover:border-[#003366]/30"}`}>{l}</button>
                  ))}
                </div>
              </div>
              <Field label="Date de naissance"><input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={set} className={inputNoIcon} /></Field>
              <Field label="Une question ou une précision ?" icon={MessageSquare} className="sm:col-span-2">
                <textarea name="message" rows={3} value={form.message} onChange={set} className={`${input} !pt-3.5`} />
              </Field>
            </div>
          </section>

          <div className="lg:hidden">{Summary}</div>
        </form>

        <aside className="hidden lg:block sticky top-6">{Summary}</aside>
      </div>

      {/* Barre fixe sur mobile : prix + validation toujours accessibles */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur border-t border-gray-200 px-4 py-3 shadow-[0_-8px_24px_rgba(0,51,102,0.12)]">
        <div className="max-w-xl mx-auto flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500 truncate">{selected ? selected.name : "Aucun niveau choisi"}</p>
            <p className="text-lg font-extrabold text-[#003366] whitespace-nowrap">{selected ? fcfa(selected.price) : "—"}</p>
          </div>
          <button type="submit" form="form-cours" disabled={sending}
            className="shrink-0 flex items-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold uppercase text-sm tracking-wide px-5 py-3.5 rounded-xl shadow-lg shadow-[#D4AF37]/30 disabled:opacity-60">
            {sending ? <Loader2 className="animate-spin" size={18} /> : <Receipt size={18} />} Valider
          </button>
        </div>
      </div>
    </div>
  );
}
