"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, Phone, Menu, X, PenLine, GraduationCap, LogIn, Search, Laptop, ArrowRight } from "lucide-react";
import Facebook from "@/components/site/FacebookIcon";

const tel = (p) => `tel:${p.replace(/\s/g, "")}`;

export default function SiteHeader({ prefix, platformUrl, links: inscription, osd, online, logo, contact }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);
  const dialog = useRef(null);
  const wasOpen = useRef(false);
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
  const isActive = (l) => (l.href === home ? pathname === home || pathname === `${home}/` : pathname.startsWith(l.href));

  // Menu mobile plein écran : on bloque le défilement de la page derrière,
  // on garde le focus dans le menu et on le ferme si l'écran passe en grand format.
  useEffect(() => {
    if (!open) return undefined;
    const desktop = window.matchMedia("(min-width: 1280px)");
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () =>
      Array.from(dialog.current?.querySelectorAll('a[href], button:not([disabled])') || []);
    focusables()[0]?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") return setOpen(false);
      if (e.key !== "Tab") return undefined;
      const items = focusables();
      if (!items.length) return undefined;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return undefined;
    };
    const onDesktop = () => desktop.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  // Au retour du menu, le focus revient sur le bouton qui l'a ouvert.
  useEffect(() => {
    if (open) wasOpen.current = true;
    else if (wasOpen.current) {
      wasOpen.current = false;
      // Bouton caché en grand écran : on ne lui rend le focus que s'il est visible.
      if (menuButton.current?.offsetParent) menuButton.current.focus();
    }
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  const brand = (
    <Link href={home} className="flex items-center gap-2.5 shrink-0 min-w-0" onClick={() => setOpen(false)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} alt="" className="h-10 w-10 sm:h-11 sm:w-11 object-contain shrink-0" />
      <span className="leading-none min-w-0">
        <span className="block font-extrabold text-[#003366] text-[15px] sm:text-[17px] tracking-tight whitespace-nowrap">
          Spass Mit Deutsch
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
          <span aria-hidden className="flex h-2 w-3 overflow-hidden rounded-[2px]">
            <span className="flex-1 bg-black" /><span className="flex-1 bg-[#DD0000]" /><span className="flex-1 bg-[#FFCE00]" />
          </span>
          Bénin
        </span>
      </span>
    </Link>
  );

  return (
    <header className="relative z-30">
      {/* Bande contact, discrète */}
      <div className="hidden md:block bg-[#003366] text-white/85 text-xs">
        <div className="max-w-7xl mx-auto px-6 h-8 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <a href={`mailto:${contact.email}`} className="flex items-center gap-1.5 hover:text-[#D4AF37]"><Mail size={13} /> {contact.email}</a>
            <a href={tel(contact.phones[0])} className="flex items-center gap-1.5 hover:text-[#D4AF37]"><Phone size={13} /> {contact.phones[0]} / {contact.phones[1].replace("+229 ", "")}</a>
          </div>
          <a href={contact.facebook} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-[#D4AF37]">
            <Facebook size={13} /> Suivez-nous
          </a>
        </div>
      </div>

      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {brand}
          <ul className="hidden xl:flex items-center">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={`relative whitespace-nowrap px-2.5 py-2 text-[15px] font-semibold transition-colors ${isActive(l) ? "text-[#003366]" : "text-gray-500 hover:text-[#003366]"}`}>
                  {l.label}
                  {isActive(l) && <span className="absolute left-2.5 right-2.5 -bottom-0.5 h-0.5 rounded-full bg-[#D4AF37]" />}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <a href={login} title="Se connecter" className="hidden lg:inline-flex items-center gap-1.5 text-[#003366] font-bold text-sm px-2.5 py-2 rounded-lg hover:bg-[#003366]/5 transition">
              <LogIn size={17} /> <span className="hidden 2xl:inline">Se connecter</span><span className="sr-only 2xl:hidden">Se connecter</span>
            </a>
            <a href={results} className="hidden lg:inline-flex whitespace-nowrap items-center gap-1.5 border-2 border-[#003366]/15 text-[#003366] font-bold text-sm px-3 py-2 rounded-lg hover:border-[#003366] transition">
              <Search size={15} /> Mes résultats
            </a>
            <a href={inscription.inscription} className="hidden sm:inline-flex whitespace-nowrap items-center gap-1.5 bg-[#D4AF37] text-[#003366] font-extrabold text-sm px-4 py-2.5 rounded-lg shadow-md shadow-[#D4AF37]/30 hover:bg-[#c9a42f] transition">
              <PenLine size={15} /> S&apos;inscrire
            </a>
            <button ref={menuButton} onClick={() => setOpen(true)} className="xl:hidden p-2 rounded-lg text-[#003366] hover:bg-gray-100" aria-label="Ouvrir le menu" aria-expanded={open}>
              <Menu size={26} />
            </button>
          </div>
        </div>
        <div aria-hidden className="h-[3px] flex"><span className="flex-1 bg-black" /><span className="flex-1 bg-[#DD0000]" /><span className="flex-1 bg-[#FFCE00]" /></div>
      </nav>

      {/* Menu mobile plein écran */}
      {open && (
        <div ref={dialog} className="xl:hidden fixed inset-0 z-[100] flex flex-col bg-white" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 h-16 border-b border-gray-100 shrink-0">
            {brand}
            <button onClick={() => setOpen(false)} className="p-2 rounded-lg text-[#003366] hover:bg-gray-100" aria-label="Fermer le menu">
              <X size={26} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 pt-2 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
            <ul>
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={() => setOpen(false)} className={`flex items-center justify-between py-3.5 border-b border-gray-100 text-lg font-bold ${isActive(l) ? "text-[#003366]" : "text-gray-600"}`}>
                    {l.label}
                    <ArrowRight size={18} className={isActive(l) ? "text-[#D4AF37]" : "text-gray-300"} />
                  </Link>
                </li>
              ))}
            </ul>

            {(online || osd?.open) && (
              <div className="mt-5 grid gap-2.5">
                {online && (
                  <a href={`${inscription.cours}?mode=en-ligne`} className="flex items-center gap-3 rounded-2xl bg-[#003366] text-white p-4">
                    <span className="h-10 w-10 shrink-0 rounded-xl bg-[#D4AF37] text-[#003366] flex items-center justify-center"><Laptop size={20} /></span>
                    <span className="min-w-0">
                      <span className="block font-extrabold">Cours 100 % en ligne</span>
                      <span className="block text-sm text-white/75">Rentrée le {online.start}</span>
                    </span>
                  </a>
                )}
                {osd?.open && (
                  <a href={inscription.osd} className="flex items-center gap-3 rounded-2xl bg-[#D4AF37]/15 text-[#003366] p-4 border border-[#D4AF37]/40">
                    <span className="h-10 w-10 shrink-0 rounded-xl bg-[#D4AF37] text-[#003366] flex items-center justify-center"><GraduationCap size={20} /></span>
                    <span className="min-w-0">
                      <span className="block font-extrabold">Inscriptions ÖSD ouvertes</span>
                      {osd.sessions?.[0]?.title && <span className="block text-sm text-[#003366]/70 truncate">{osd.sessions[0].title}</span>}
                    </span>
                  </a>
                )}
              </div>
            )}

            <a href={inscription.inscription} className="mt-5 flex items-center justify-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold uppercase py-3.5 rounded-xl">
              <PenLine size={17} /> S&apos;inscrire
            </a>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <a href={results} className="flex items-center justify-center gap-2 bg-[#003366] text-white font-bold py-3 rounded-xl text-sm"><Search size={16} /> Mes résultats</a>
              <a href={login} className="flex items-center justify-center gap-2 border-2 border-[#003366] text-[#003366] font-bold py-3 rounded-xl text-sm"><LogIn size={16} /> Se connecter</a>
            </div>

            <div className="mt-6 rounded-2xl bg-[#f5f8fc] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Nous contacter</p>
              <div className="mt-3 grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
                {contact.phones.slice(0, 2).map((p) => (
                  <a key={p} href={tel(p)} className="flex items-center justify-center gap-2 rounded-xl bg-white border border-gray-200 py-2.5 px-2 text-sm font-bold text-[#003366] whitespace-nowrap">
                    <Phone size={15} className="shrink-0 text-[#D4AF37]" /> {p.replace("+229 ", "")}
                  </a>
                ))}
              </div>
              <a href={`mailto:${contact.email}`} className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-white border border-gray-200 py-2.5 px-3 text-sm font-semibold text-[#003366] break-all">
                <Mail size={15} className="shrink-0 text-[#D4AF37]" /> {contact.email}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
