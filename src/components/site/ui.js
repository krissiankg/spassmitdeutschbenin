import Link from "next/link";
import { ArrowRight, PenLine, Phone } from "lucide-react";
import { CONTACT } from "@/lib/site-content";
import { getInscriptionLinks } from "@/lib/site-prefix";

export function Eyebrow({ children, light = false }) {
  return (
    <span className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] ${light ? "text-[#D4AF37]" : "text-[#b8932a]"}`}>
      <span className="flex h-1.5 w-6 overflow-hidden rounded-full"><span className="flex-1 bg-black" /><span className="flex-1 bg-[#DD0000]" /><span className="flex-1 bg-[#FFCE00]" /></span>
      {children}
    </span>
  );
}

export function SectionTitle({ eyebrow, title, text, center = false, light = false }) {
  return (
    <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <h2 className={`mt-3 text-3xl md:text-4xl font-extrabold tracking-tight ${light ? "text-white" : "text-[#003366]"}`}>{title}</h2>
      {text && <p className={`mt-4 text-lg leading-relaxed ${light ? "text-white/75" : "text-gray-600"}`}>{text}</p>}
    </div>
  );
}

export function PageHero({ title, text, crumb, prefix, images = [] }) {
  return (
    <section className="relative overflow-hidden bg-[#003366] text-white">
      <div className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]" />
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#D4AF37]/20 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-6 py-16 md:py-20 grid gap-10 lg:grid-cols-2 items-center">
        <div>
          <nav className="text-sm text-white/60">
            <Link href={prefix || "/"} className="hover:text-white">Accueil</Link> <span className="mx-2">/</span> <span className="text-[#D4AF37]">{crumb}</span>
          </nav>
          <h1 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight">{title}</h1>
          {text && <p className="mt-5 text-lg text-white/80 max-w-xl leading-relaxed">{text}</p>}
        </div>
        {images.length > 0 && (
          <div className="hidden lg:grid grid-cols-3 gap-3">
            {images.slice(0, 3).map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className={`h-56 w-full object-cover rounded-2xl ring-4 ring-white/10 shadow-2xl ${i === 1 ? "translate-y-6" : ""}`} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function CtaBand({ prefix, title = "Prêt à commencer votre aventure en allemand ?", text = "Inscrivez-vous en ligne en quelques minutes ou appelez-nous : nous vous aidons à choisir le bon niveau." }) {
  return (
    <section className="px-6 py-16">
      <div className="relative max-w-6xl mx-auto overflow-hidden rounded-3xl bg-gradient-to-br from-[#003366] to-[#001a33] px-8 py-12 md:px-14 md:py-14 text-white shadow-2xl">
        <div className="absolute -right-16 -bottom-16 h-64 w-64 rounded-full bg-[#D4AF37]/25 blur-3xl" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-extrabold">{title}</h2>
            <p className="mt-3 text-white/75 text-lg">{text}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a href={getInscriptionLinks().inscription} className="inline-flex items-center justify-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold uppercase tracking-wide px-7 py-4 rounded-xl shadow-lg shadow-black/20 hover:bg-[#e0bd45] transition">
              <PenLine size={18} /> S&apos;inscrire à un cours
            </a>
            <a href={`tel:${CONTACT.phones[0].replace(/\s/g, "")}`} className="inline-flex items-center justify-center gap-2 border-2 border-white/30 px-7 py-4 rounded-xl font-bold hover:bg-white/10 transition">
              <Phone size={18} /> Nous appeler
            </a>
          </div>
        </div>
        {prefix !== undefined && (
          <Link href={`${prefix}/nos-formations`} className="relative mt-6 inline-flex items-center gap-2 py-2 text-[#D4AF37] font-semibold hover:gap-3 transition-all">
            Voir les formations et les tarifs <ArrowRight size={18} />
          </Link>
        )}
      </div>
    </section>
  );
}
