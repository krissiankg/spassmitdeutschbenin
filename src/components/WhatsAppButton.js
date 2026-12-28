"use client";

import { usePathname } from "next/navigation";

const NUMBER = "22991937674";
const MESSAGE = "Bonjour Spass mit Deutsch, je voudrais plus de renseignements.";
const HIDDEN = ["/admin", "/lms", "/maintenance"];
// Ces formulaires ont une barre fixe en bas : le bouton passe au-dessus.
const WITH_BOTTOM_BAR = ["/inscription/cours", "/inscription/osd"];

const under = (path, list) => list.some((p) => path === p || path.startsWith(`${p}/`));

/** Bouton flottant « Renseignements » : ouvre WhatsApp avec un message prêt à envoyer. */
export function WhatsAppButton() {
  const pathname = usePathname() || "/";
  if (under(pathname, HIDDEN)) return null;
  return (
    <a
      href={`https://wa.me/${NUMBER}?text=${encodeURIComponent(MESSAGE)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Demander des renseignements sur WhatsApp"
      className={`fixed right-4 md:right-6 z-[80] inline-flex items-center gap-2 rounded-full bg-[#0B7A3E] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-black/20 transition-colors hover:bg-[#096433] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B7A3E] print:hidden ${under(pathname, WITH_BOTTOM_BAR) ? "bottom-32" : "bottom-4 md:bottom-6"}`}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.16-1.5A9.93 9.93 0 1 0 12.04 2Zm0 1.8a8.13 8.13 0 1 1-4.3 15.02l-.3-.18-3.02.88.9-2.94-.2-.31A8.13 8.13 0 0 1 12.04 3.8Zm-3.5 4.02c-.17 0-.45.06-.68.32-.24.25-.9.88-.9 2.14s.92 2.48 1.05 2.65c.13.17 1.8 2.87 4.44 3.91 2.19.87 2.64.7 3.11.65.48-.04 1.54-.63 1.76-1.23.21-.61.21-1.13.15-1.24-.06-.1-.24-.17-.5-.3-.25-.13-1.53-.76-1.77-.84-.24-.09-.41-.13-.58.13-.17.25-.67.84-.82 1.01-.15.17-.3.2-.56.07-.26-.14-1.1-.41-2.09-1.3a7.8 7.8 0 0 1-1.44-1.8c-.15-.26-.02-.4.11-.53.12-.11.26-.3.39-.45.13-.15.17-.26.26-.43.09-.17.04-.32-.02-.45-.07-.13-.57-1.4-.8-1.9-.2-.48-.41-.41-.57-.42h-.54Z" />
      </svg>
      Renseignements
    </a>
  );
}
