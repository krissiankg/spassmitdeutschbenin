import { ArrowRight, CalendarDays, GraduationCap, Laptop } from "lucide-react";
import { formatDate } from "@/components/site/PostCard";

/**
 * Annonces de la page d'accueil (cours en ligne, inscriptions ÖSD) : deux cartes
 * posées à cheval sur le bas du hero, visibles dès l'arrivée sur le site.
 */
export default function Announcements({ online, osd, coursHref, osdHref, coursOpen = true }) {
  const session = osd?.open ? osd.sessions?.[0] : null;
  if (!online && !session) return null;
  const both = online && session;

  return (
    <section aria-label="Annonces" className="hidden md:block relative z-10 -mt-16 px-6 md:pb-12">
      <div className={`max-w-7xl mx-auto grid gap-4 ${both ? "md:grid-cols-2" : ""}`}>
        {online && (
          <div className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00264d] via-[#003366] to-[#004080] text-white p-6 sm:p-7 shadow-2xl shadow-[#003366]/25 ring-1 ring-white/10 ${both ? "" : "md:flex md:items-center md:justify-between md:gap-8"}`}>
            <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent motion-safe:animate-[site-shine_4s_ease-in-out_infinite]" />
            <span aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#D4AF37]/20 blur-2xl" />
            <div className="relative flex items-start gap-4">
              <span className="h-12 w-12 shrink-0 rounded-2xl bg-[#D4AF37] text-[#003366] flex items-center justify-center shadow-lg"><Laptop size={24} /></span>
              <div className="min-w-0">
                <span className="inline-flex items-center rounded-full bg-[#D4AF37] text-[#003366] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">Nouveau</span>
                <h2 className="mt-2 text-xl sm:text-2xl font-extrabold leading-tight">
                  Cours d&apos;allemand <span className="text-[#D4AF37]">100 % en ligne</span>
                </h2>
                <p className="mt-2 flex items-center gap-2 font-semibold text-white/85">
                  <CalendarDays size={17} className="text-[#D4AF37] shrink-0" /> Rentrée le {online.start}
                </p>
                <p className="mt-1 text-sm text-white/65">Niveaux A1 à B2, depuis chez vous, partout au Bénin.</p>
              </div>
            </div>
            <div className={`relative mt-5 flex flex-wrap gap-2.5 ${both ? "" : "md:mt-0 md:shrink-0"}`}>
              {coursOpen ? (
                <a href={`${coursHref}?mode=en-ligne`} className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] text-[#003366] px-5 py-3 text-sm font-extrabold hover:bg-[#e0bd45] transition">
                  Je m&apos;inscris <ArrowRight size={16} />
                </a>
              ) : (
                <span className="inline-flex items-center rounded-xl bg-white/10 px-5 py-3 text-sm font-bold text-white/80">Inscriptions bientôt ouvertes</span>
              )}
              <a href="#cours-en-ligne" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-bold hover:bg-white/10 transition">
                Voir les prix
              </a>
            </div>
          </div>
        )}

        {session && (
          <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#f3d877] via-[#D4AF37] to-[#c39c25] text-[#003366] p-6 sm:p-7 shadow-2xl shadow-[#D4AF37]/30 ${both ? "" : "md:flex md:items-center md:justify-between md:gap-8"}`}>
            <span aria-hidden className="absolute -right-8 -bottom-12 h-44 w-44 rounded-full bg-white/25 blur-2xl" />
            <div className="relative flex items-start gap-4">
              <span className="h-12 w-12 shrink-0 rounded-2xl bg-[#003366] text-[#D4AF37] flex items-center justify-center shadow-lg"><GraduationCap size={24} /></span>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#003366] text-white px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
                  <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full rounded-full bg-[#D4AF37] opacity-75 motion-safe:animate-ping" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#D4AF37]" /></span>
                  Inscriptions ouvertes
                </span>
                <h2 className="mt-2 text-xl sm:text-2xl font-extrabold leading-tight">Examen ÖSD</h2>
                <p className="mt-2 font-bold">{session.title}</p>
                {session.date && <p className="mt-1 text-sm font-semibold text-[#003366]/75">Session du {formatDate(session.date)}</p>}
              </div>
            </div>
            <div className={`relative mt-5 ${both ? "" : "md:mt-0 md:shrink-0"}`}>
              <a href={osdHref} className="inline-flex items-center gap-2 rounded-xl bg-[#003366] text-white px-5 py-3 text-sm font-extrabold hover:bg-[#002244] transition">
                S&apos;inscrire à l&apos;examen <ArrowRight size={16} />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** Version mobile : deux annonces compactes en haut du hero, visibles sans défiler. */
export function AnnouncementsCompact({ online, osd, coursHref, osdHref, coursOpen = true }) {
  const session = osd?.open ? osd.sessions?.[0] : null;
  if (!online && !session) return null;
  return (
    <div className="md:hidden -mt-4 mb-8 grid gap-2.5">
      {online && (
        <a href={coursOpen ? `${coursHref}?mode=en-ligne` : "#cours-en-ligne"} className="flex items-center gap-3 rounded-2xl bg-white/10 ring-1 ring-white/15 p-3 pr-4">
          <span className="h-10 w-10 shrink-0 rounded-xl bg-[#D4AF37] text-[#003366] flex items-center justify-center"><Laptop size={20} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-extrabold leading-tight">Cours <span className="text-[#D4AF37]">100 % en ligne</span></span>
            <span className="block text-[13px] text-white/75">Rentrée le {online.start}</span>
          </span>
          <ArrowRight size={18} className="shrink-0 text-[#D4AF37]" />
        </a>
      )}
      {session && (
        <a href={osdHref} className="flex items-center gap-3 rounded-2xl bg-[#D4AF37] text-[#003366] p-3 pr-4">
          <span className="h-10 w-10 shrink-0 rounded-xl bg-[#003366] text-[#D4AF37] flex items-center justify-center"><GraduationCap size={20} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-extrabold leading-tight">Inscriptions ÖSD ouvertes</span>
            <span className="block text-[13px] font-semibold text-[#003366]/75 truncate">{session.title}</span>
          </span>
          <ArrowRight size={18} className="shrink-0" />
        </a>
      )}
    </div>
  );
}
