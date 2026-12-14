"use client";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CalendarDays, Laptop, Users, BookOpenCheck, Receipt, Wifi } from "lucide-react";

const fcfa = (n) => `${Number(n || 0).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ")}`;

const TONES = [
  { ring: "from-[#00509e] to-[#003366]", chip: "bg-[#00509e]/10 text-[#00509e]" },
  { ring: "from-[#0077cc] to-[#00509e]", chip: "bg-[#0077cc]/10 text-[#0077cc]" },
  { ring: "from-[#D4AF37] to-[#b8932a]", chip: "bg-[#D4AF37]/15 text-[#8a6d12]" },
  { ring: "from-[#DD0000] to-[#a30000]", chip: "bg-[#DD0000]/10 text-[#b00000]" },
];

function useDaysLeft(iso) {
  const [days, setDays] = useState(null);
  useEffect(() => {
    const target = new Date(`${iso}T08:00:00+01:00`).getTime();
    const update = () => setDays(Math.max(0, Math.ceil((target - Date.now()) / 86400000)));
    update();
    const t = setInterval(update, 60000);
    return () => clearInterval(t);
  }, [iso]);
  return days;
}

/** Section « Cours en ligne » de l'accueil : annonce de la rentrée et cartes de prix animées. */
export default function OnlineCourses({ start, startISO, levels, coursHref, open = true }) {
  const days = useDaysLeft(startISO);
  const reduce = useReducedMotion();
  const loop = (frames, duration) => (reduce ? {} : { animate: frames, transition: { duration, repeat: Infinity } });
  const steps = [
    { Icon: BookOpenCheck, text: "Choisissez votre niveau" },
    { Icon: Users, text: "Remplissez le formulaire" },
    { Icon: Receipt, text: "Payez à la caisse avec votre PDF" },
  ];

  return (
    <section id="cours-en-ligne" className="relative overflow-hidden bg-[#001a33] text-white scroll-mt-32">
      <div aria-hidden className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]" />
      <motion.div aria-hidden {...loop({ scale: [1, 1.15, 1], opacity: [0.35, 0.55, 0.35] }, 8)} className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#00509e] blur-3xl" />
      <motion.div aria-hidden {...loop({ scale: [1.1, 1, 1.1], opacity: [0.25, 0.4, 0.25] }, 9)} className="absolute -bottom-32 right-0 h-[28rem] w-[28rem] rounded-full bg-[#D4AF37] blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr] items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] text-[#003366] text-xs font-extrabold uppercase tracking-widest px-4 py-1.5 shadow-lg shadow-[#D4AF37]/30">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-[#003366] opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#003366]" /></span>
              {open ? "Nouveau · Inscriptions ouvertes" : "Nouveau · Cours en ligne"}
            </span>
            <h2 className="mt-6 text-4xl md:text-5xl font-extrabold leading-[1.05] tracking-tight">
              Apprenez l&apos;allemand <span className="relative inline-block text-[#D4AF37]">100&nbsp;% en ligne<svg aria-hidden viewBox="0 0 200 12" className="absolute -bottom-2 left-0 w-full h-3 text-[#D4AF37]/60"><path d="M2 9 C 50 2, 150 2, 198 9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg></span>
            </h2>
            <p className="mt-6 text-lg text-white/75 leading-relaxed max-w-lg">Les mêmes formateurs et la même méthode qu&apos;en classe, depuis chez vous, où que vous soyez. Niveaux A1 à B2.</p>

            <div className="mt-8 flex flex-wrap items-stretch gap-4">
              <div className="flex items-center gap-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur px-5 py-4">
                <span className="h-12 w-12 rounded-xl bg-[#D4AF37] text-[#003366] flex items-center justify-center shadow-lg"><CalendarDays size={24} /></span>
                <span>
                  <span className="block text-xs uppercase tracking-widest text-white/60 font-bold">Rentrée</span>
                  <span className="block text-xl font-extrabold">{start}</span>
                </span>
              </div>
              {days !== null && days > 0 && (
                <div className="flex flex-col justify-center rounded-2xl bg-gradient-to-br from-[#D4AF37] to-[#b8932a] text-[#003366] px-5 py-3 shadow-xl shadow-[#D4AF37]/20">
                  <span className="text-3xl font-extrabold leading-none">J-{days}</span>
                  <span className="text-xs font-bold uppercase tracking-wider mt-1">avant la rentrée</span>
                </div>
              )}
            </div>

            <ol className="mt-8 grid sm:grid-cols-3 gap-3">
              {steps.map(({ Icon, text }, i) => (
                <motion.li key={text} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.12 }}
                  className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-3 py-3 text-sm text-white/85">
                  <span className="relative h-9 w-9 shrink-0 rounded-lg bg-white/10 flex items-center justify-center text-[#D4AF37]"><Icon size={18} /><span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-[#D4AF37] text-[#003366] text-[10px] font-extrabold flex items-center justify-center">{i + 1}</span></span>
                  {text}
                </motion.li>
              ))}
            </ol>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {levels.map((l, i) => {
              const tone = TONES[i % TONES.length];
              const Card = open ? motion.a : motion.div;
              return (
                <Card
                  key={l.code}
                  {...(open ? { href: `${coursHref}?offre=EN_LIGNE_${l.code}` } : {})}
                  initial={{ opacity: 0, y: 50, rotateX: 15 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ type: "spring", stiffness: 90, damping: 14, delay: i * 0.12 }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative block rounded-3xl p-[2px] bg-gradient-to-br from-white/30 via-white/5 to-white/20 hover:from-[#D4AF37] hover:via-[#D4AF37]/40 hover:to-[#D4AF37] transition-colors duration-500 [perspective:800px]"
                >
                  <div className="relative h-full overflow-hidden rounded-[22px] bg-white text-[#003366] p-6">
                    <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#D4AF37]/20 to-transparent translate-x-0 group-hover:translate-x-[350%] transition-transform duration-1000" />
                    <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${tone.ring} opacity-10 group-hover:opacity-20 group-hover:scale-125 transition-all duration-500`} />
                    <div className="relative flex items-start justify-between">
                      <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${tone.ring} text-white flex items-center justify-center shadow-lg group-hover:rotate-[-6deg] transition-transform`}>
                        <span className="text-2xl font-extrabold">{l.code}</span>
                      </div>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider ${tone.chip}`}><Wifi size={12} /> En ligne</span>
                    </div>
                    <p className="relative mt-5 text-sm font-semibold text-gray-500">{l.name}</p>
                    <p className="relative mt-1 flex items-baseline gap-1.5">
                      <span className="text-3xl font-extrabold tracking-tight">{fcfa(l.price)}</span>
                      <span className="text-sm font-bold text-gray-400">FCFA</span>
                    </p>
                    <p className="relative mt-1 flex items-center gap-1.5 text-xs text-gray-500"><Laptop size={13} /> Rentrée le {start}</p>
                    <span className="relative mt-5 flex items-center justify-between rounded-xl bg-[#003366] text-white px-4 py-3 text-sm font-extrabold uppercase tracking-wide group-hover:bg-[#D4AF37] group-hover:text-[#003366] transition-colors">
                      {open ? <>Je m&apos;inscris <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" /></> : "Inscriptions bientôt ouvertes"}
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
