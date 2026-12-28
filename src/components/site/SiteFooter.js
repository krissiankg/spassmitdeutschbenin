import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import Facebook from "@/components/site/FacebookIcon";

export default function SiteFooter({ prefix, platformUrl, logo, badge, contact }) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-[#002244] text-white/80">
      <div className="max-w-7xl mx-auto px-6 py-16 grid gap-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="inline-flex bg-white rounded-xl p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt="Spass Mit Deutsch Bénin" className="h-12 w-auto" />
          </div>
          <p className="mt-5 text-sm leading-relaxed">Centre de formation en langue allemande au Bénin. Cours du niveau A1 au C1 et préparation aux examens ÖSD, TELC, Goethe et ECL.</p>
          {badge && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={badge} alt="" className="mt-5 h-12 w-auto opacity-90" />
          )}
        </div>
        <div>
          <h3 className="text-white font-bold text-lg mb-5">Le centre</h3>
          <ul className="space-y-1.5 text-sm">
            <li><Link href={`${prefix}/a-propos-de-nous`} className="inline-block py-1.5 hover:text-[#D4AF37]">À propos de nous</Link></li>
            <li><Link href={`${prefix}/nos-formations`} className="inline-block py-1.5 hover:text-[#D4AF37]">Nos formations et tarifs</Link></li>
            <li><Link href={`${prefix}/blog`} className="inline-block py-1.5 hover:text-[#D4AF37]">Blog</Link></li>
            <li><Link href={`${prefix}/contact`} className="inline-block py-1.5 hover:text-[#D4AF37]">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-bold text-lg mb-5">Plateforme</h3>
          <ul className="space-y-1.5 text-sm">
            <li><a href={`${platformUrl}/inscription`} className="inline-block py-1.5 hover:text-[#D4AF37]">S&apos;inscrire à un cours</a></li>
            <li><a href={`${platformUrl}/inscription/osd`} className="inline-block py-1.5 hover:text-[#D4AF37]">Examen ÖSD</a></li>
            <li><a href={`${platformUrl}/consultation`} className="inline-block py-1.5 hover:text-[#D4AF37]">Consulter mes résultats</a></li>
            <li><a href={`${platformUrl}/connexion`} className="inline-block py-1.5 hover:text-[#D4AF37]">Espace étudiant</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-bold text-lg mb-5">Contactez-nous</h3>
          <ul className="space-y-1.5 text-sm">
            <li className="flex gap-3"><MapPin size={18} className="text-[#D4AF37] shrink-0 mt-0.5" /> Cotonou : 1er étage, au-dessus de la Pharmacie Okpe Olouwa, direction Canal Olympiades</li>
            <li className="flex gap-3"><Phone size={18} className="text-[#D4AF37] shrink-0 mt-0.5" /> <span><a href={`tel:${contact.secretariat.replace(/\s/g, "")}`} className="block py-1 hover:text-[#D4AF37]">{contact.secretariat} (secrétariat)</a>{contact.phones.map((p) => (<a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="block py-1 hover:text-[#D4AF37]">{p}</a>))}</span></li>
            <li className="flex gap-3"><Mail size={18} className="text-[#D4AF37] shrink-0 mt-0.5" /> <a href={`mailto:${contact.email}`} className="inline-block py-1.5 hover:text-[#D4AF37]">{contact.email}</a></li>
            <li className="flex gap-3"><Facebook size={18} className="text-[#D4AF37] shrink-0 mt-0.5" /> <a href={contact.facebook} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 hover:text-[#D4AF37]">Spass Mit Deutsch Bénin</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row gap-3 justify-between text-xs text-white/60">
          <p>© {year} Spass Mit Deutsch Bénin. Tous droits réservés.</p>
          <p>SMD version 2 produit par{" "}<a href="https://offre.guelichweb.online/" target="_blank" rel="noopener" className="font-semibold text-[#D4AF37] hover:underline">Guelichweb</a></p>
          <div className="flex gap-5">
            <a href={`${platformUrl}/legal`} className="hover:text-white">Mentions légales</a>
            <a href={`${platformUrl}/privacy`} className="hover:text-white">Confidentialité</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
