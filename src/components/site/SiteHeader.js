"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, Phone, Menu, X, PenLine, GraduationCap, ArrowRight, LogIn, Search, Laptop, CalendarDays } from "lucide-react";
import Facebook from "@/components/site/FacebookIcon";

export default function SiteHeader({ prefix, platformUrl, links: inscription, osd, online, logo, contact }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const links = [
    { href: prefix || "/", label: "Accueil" },
    { href: `${prefix}/a-propos-de-nous`, label: "À propos de nous" },
    { href: `${prefix}/nos-formations`, label: "Nos formations" },
    { href: `${prefix}/blog`, label: "Blog" },
    { href: `${prefix}/contact`, label: "Contact" },
    { href: `${prefix}/resultats`, label: "Résultats" },
  ];
  const login = `${platformUrl}/connexion`;
  const results = `${platformUrl}/consultation`;
  const home = prefix || "/";
  const isActive = (l) => !l.external && (l.href === home ? pathname === home || pathname === `${home}/` : pathname.startsWith(l.href));

  return (
    <header className="sticky top-0 z-50">
      {online && (
        <a href={`${inscription.cours}?mode=en-ligne`} className="group relative block overflow-hidden bg-gradient-to-r from-[#002244] via-[#003366] to-[#002244] text-white text-sm hover:brightness-110 transition">
          <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-[site-shine_3.5s_ease-in-out_infinite]" />
          <div className="relative max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37] text-[#003366] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
              <Laptop size={13} /> Nouveau
            </span>
            <span className="font-bold">Cours d&apos;allemand <span className="text-[#D4AF37]">100 % en ligne</span></span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-white/90"><CalendarDays size={15} className="text-[#D4AF37]" /> Rentrée le {online.start}</span>
            <span className="hidden sm:inline-flex items-center gap-1 font-bold text-[#D4AF37] underline underline-offset-2 group-hover:gap-2 transition-all">Je m&apos;inscris <ArrowRight size={15} /></span>
          </div>
        </a>
      )}
      {osd?.open && (
        <a href={inscription.osd} className="block bg-[#D4AF37] text-[#003366] text-sm font-bold hover:bg-[#e0bd45] transition">
          <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-center gap-2 text-center">
            <GraduationCap size={17} className="shrink-0" />
            <span>Inscriptions ÖSD ouvertes{osd.sessions?.[0]?.title ? ` : ${osd.sessions[0].title}` : ""}</span>
            <span className="hidden sm:inline-flex items-center gap-1 underline underline-offset-2">S&apos;inscrire à l&apos;examen <ArrowRight size={15} /></span>
          </div>
        </a>
      )}
      <div className="hidden md:block bg-[#003366] text-white/90 text-sm">
        <div className="max-w-7xl mx-auto px-6 h-10 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-[#D4AF37]"><Mail size={15} /> {contact.email}</a>
            <a href={`tel:${contact.phones[0].replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-[#D4AF37]"><Phone size={15} /> {contact.phones[0]} / {contact.phones[1].replace("+229 ", "")}</a>
          </div>
          <div className="flex items-center gap-5">
            <span className="text-white/70">Apprenez l&apos;allemand avec des professionnels</span>
            <a href={contact.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-[#D4AF37]"><Facebook size={16} /></a>
          </div>
        </div>
      </div>
      <div className="h-1 flex"><span className="flex-1 bg-black" /><span className="flex-1 bg-[#DD0000]" /><span className="flex-1 bg-[#FFCE00]" /></div>
      <nav className="bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <Link href={home} className="flex items-center gap-3 shrink-0" onClick={() => setOpen(false)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt="Spass Mit Deutsch Bénin" className="h-12 w-auto" />
          </Link>
          <ul className="hidden xl:flex items-center gap-0.5">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={`whitespace-nowrap px-3 py-2 rounded-lg font-semibold transition-colors ${isActive(l) ? "text-[#003366] bg-[#003366]/5" : "text-gray-600 hover:text-[#003366]"}`}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <a href={login} className="hidden lg:inline-flex whitespace-nowrap items-center gap-1.5 text-[#003366] font-bold text-sm px-3 py-2.5 rounded-xl border-2 border-[#003366]/15 hover:border-[#003366] transition">
              <LogIn size={16} /> <span className="hidden 2xl:inline">Se connecter</span><span className="2xl:hidden">Connexion</span>
            </a>
            <a href={results} className="hidden lg:inline-flex whitespace-nowrap items-center gap-1.5 bg-[#003366] text-white font-bold text-sm px-4 py-3 rounded-xl hover:bg-[#002244] transition">
              <Search size={16} /> <span className="hidden 2xl:inline">Consulter mes résultats</span><span className="2xl:hidden">Mes résultats</span>
            </a>
            <a href={inscription.inscription} className="hidden sm:inline-flex whitespace-nowrap items-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold uppercase tracking-wide text-sm px-4 py-3 rounded-xl shadow-lg shadow-[#D4AF37]/30 hover:bg-[#c9a42f] hover:-translate-y-0.5 transition-all">
              <PenLine size={16} /> S&apos;inscrire
            </a>
            <button onClick={() => setOpen(!open)} className="xl:hidden p-2 rounded-lg text-[#003366] hover:bg-gray-100" aria-label="Menu" aria-expanded={open}>
              {open ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
        {open && (
          <div className="xl:hidden border-t border-gray-100 bg-white px-4 pb-6 pt-2">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`block py-3 border-b border-gray-50 font-semibold ${isActive(l) ? "text-[#003366]" : "text-gray-600"}`}>
                {l.label}
              </Link>
            ))}
            <a href={inscription.inscription} className="mt-4 flex items-center justify-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold uppercase py-3 rounded-xl">
              <PenLine size={16} /> S&apos;inscrire à un cours
            </a>
            {osd?.open && (
              <a href={inscription.osd} className="mt-3 flex items-center justify-center gap-2 border-2 border-[#003366] text-[#003366] font-bold py-3 rounded-xl">
                <GraduationCap size={16} /> S&apos;inscrire à l&apos;examen ÖSD
              </a>
            )}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <a href={results} className="flex items-center justify-center gap-2 bg-[#003366] text-white font-bold py-3 rounded-xl text-sm"><Search size={16} /> Mes résultats</a>
              <a href={login} className="flex items-center justify-center gap-2 border-2 border-[#003366] text-[#003366] font-bold py-3 rounded-xl text-sm"><LogIn size={16} /> Se connecter</a>
            </div>
            <a href={`tel:${contact.phones[0].replace(/\s/g, "")}`} className="mt-3 flex items-center justify-center gap-2 text-[#003366] font-semibold py-2"><Phone size={16} /> {contact.phones[0]}</a>
          </div>
        )}
      </nav>
    </header>
  );
}
