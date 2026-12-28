import { Mail, Phone, MapPin, PenLine, MessageCircle } from "lucide-react";
import Facebook from "@/components/site/FacebookIcon";
import { CONTACT, LOCATIONS } from "@/lib/site-content";
import { getInscriptionLinks, getSitePrefix } from "@/lib/site-prefix";
import { PageHero, SectionTitle } from "@/components/site/ui";

export const metadata = { title: "Contact" };

const mapUrl = (q) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=m&z=13&output=embed&iwloc=near`;

export default function ContactPage() {
  const prefix = getSitePrefix();
  const whatsapp = CONTACT.phones[0].replace(/\D/g, "");
  return (
    <>
      <PageHero prefix={prefix} crumb="Contact" title="Contactez-nous" text="Spass Mit Deutsch Bénin est présent dans plusieurs villes du Bénin. Appelez-nous, écrivez-nous ou passez nous voir." />

      <section className="max-w-7xl mx-auto px-6 -mt-10 relative z-10 grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-7 shadow-xl border border-gray-100">
          <div className="h-12 w-12 rounded-xl bg-[#003366] text-[#D4AF37] flex items-center justify-center"><Phone size={22} /></div>
          <h2 className="mt-4 text-lg font-bold text-[#003366]">Téléphone</h2>
          <ul className="mt-2 space-y-1">
            <li><a href={`tel:${CONTACT.secretariat.replace(/\s/g, "")}`} className="inline-block py-1.5 text-gray-700 hover:text-[#003366] font-semibold"><span className="block text-xs text-gray-500">Secrétariat</span>{CONTACT.secretariat}</a></li>
            {CONTACT.phones.map((p) => (<li key={p}><a href={`tel:${p.replace(/\s/g, "")}`} className="inline-block py-1.5 text-gray-700 hover:text-[#003366] font-semibold">{p}</a></li>))}
          </ul>
        </div>
        <div className="rounded-2xl bg-white p-7 shadow-xl border border-gray-100">
          <div className="h-12 w-12 rounded-xl bg-[#003366] text-[#D4AF37] flex items-center justify-center"><Mail size={22} /></div>
          <h2 className="mt-4 text-lg font-bold text-[#003366]">E-mail</h2>
          <a href={`mailto:${CONTACT.email}`} className="mt-2 block py-1.5 text-gray-700 hover:text-[#003366] font-semibold break-all">{CONTACT.email}</a>
          <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 py-2 text-sm font-semibold text-[#1877F2]"><Facebook size={18} /> Suivez-nous sur Facebook</a>
        </div>
        <div className="rounded-2xl bg-[#003366] text-white p-7 shadow-xl">
          <div className="h-12 w-12 rounded-xl bg-[#D4AF37] text-[#003366] flex items-center justify-center"><PenLine size={22} /></div>
          <h2 className="mt-4 text-lg font-bold">Inscription en ligne</h2>
          <p className="mt-2 text-white/75 text-sm">Inscrivez-vous à un cours en quelques minutes.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={getInscriptionLinks().inscription} className="inline-flex items-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold px-5 py-3 rounded-xl hover:bg-[#e0bd45] transition">S&apos;inscrire</a>
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-white/30 px-5 py-3 rounded-xl font-bold hover:bg-white/10 transition"><MessageCircle size={18} /> WhatsApp</a>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20 md:py-24">
        <SectionTitle center eyebrow="Nos centres" title="Trouvez le centre le plus proche" />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LOCATIONS.map((l) => (
            <a key={l.address} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.address}, ${l.city}, Bénin`)}`} target="_blank" rel="noopener noreferrer" className="group flex gap-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-xl hover:border-[#D4AF37]/50 transition-all">
              <div className="h-12 w-12 shrink-0 rounded-xl bg-[#D4AF37]/15 text-[#8a6d12] flex items-center justify-center group-hover:bg-[#D4AF37] group-hover:text-[#003366] transition"><MapPin size={22} /></div>
              <div>
                <h3 className="font-bold text-[#003366] text-lg">{l.city}</h3>
                <p className="mt-1 text-sm text-gray-600">{l.address}</p>
                <p className="mt-2 text-xs font-semibold text-[#003366]/70 group-hover:text-[#003366]">Voir sur la carte →</p>
              </div>
            </a>
          ))}
        </div>
        <div className="mt-12 overflow-hidden rounded-3xl border border-gray-100 shadow-xl">
          <iframe title="Carte des centres Spass Mit Deutsch Bénin" src={mapUrl("Bénin, Abomey-Calavi")} className="w-full h-[420px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </section>
    </>
  );
}
