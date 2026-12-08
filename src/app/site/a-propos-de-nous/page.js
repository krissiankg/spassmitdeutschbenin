import { CheckCircle2 } from "lucide-react";
import { IMG, MISSIONS, STATS, VALUES } from "@/lib/site-content";
import { getSitePrefix } from "@/lib/site-prefix";
import { CtaBand, PageHero, SectionTitle } from "@/components/site/ui";

export const metadata = { title: "À propos de nous" };

const HIGHLIGHTS = ["Pédagogie interactive", "Formateurs qualifiés", "Flexibilité maximale", "Résultats prouvés"];

export default function AboutPage() {
  const prefix = getSitePrefix();
  return (
    <>
      <PageHero prefix={prefix} crumb="À propos de nous" title="À propos de nous" text="Apprenez l'allemand avec des professionnels, dans un centre qui accompagne chaque apprenant jusqu'à la réussite." images={IMG.about.banner} />

      <section className="max-w-7xl mx-auto px-6 py-20 md:py-24 grid gap-14 lg:grid-cols-2 items-center">
        <div className="relative">
          <div className="grid grid-cols-2 gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG.about.banner[0]} alt="" className="w-full aspect-[3/4] object-cover rounded-3xl shadow-xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG.about.banner[1]} alt="" className="w-full aspect-[3/4] object-cover rounded-3xl shadow-xl mt-10" />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMG.about.whoWeAre} alt="" className="absolute -bottom-6 left-1/2 -translate-x-1/2 h-20 w-20 object-contain bg-white rounded-2xl p-3 shadow-xl" />
        </div>
        <div>
          <SectionTitle eyebrow="Qui sommes-nous ?" title="Spass Mit Deutsch Bénin est un centre de formation en langue allemande" />
          <p className="mt-6 text-lg text-gray-600 leading-relaxed">
            Nous proposons des cours d&apos;allemand accessibles et interactifs, du niveau débutant (A1) au niveau avancé (C1). Nous préparons nos apprenants aux certifications Goethe, TELC et ÖSD, avec des supports audiovisuels, des jeux de rôle et des échanges linguistiques.
          </p>
          <ul className="mt-8 grid sm:grid-cols-2 gap-3">
            {HIGHLIGHTS.map((h) => (
              <li key={h} className="flex items-center gap-3 font-semibold text-[#003366]"><CheckCircle2 className="text-[#D4AF37]" size={22} /> {h}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#003366]">
        <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {STATS.map((s, i) => (
            <div key={s.label} className="min-w-0 flex items-center gap-4 rounded-2xl bg-white/5 border border-white/10 p-5">
              <div className="h-14 w-14 shrink-0 rounded-xl bg-white flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={IMG.about.stats[i]} alt="" className="h-9 w-9 object-contain" />
              </div>
              <div>
                <p className="text-3xl font-extrabold text-[#D4AF37]">{s.value}</p>
                <p className="text-sm text-white/75">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20 md:py-24">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr] items-start">
          <div className="lg:sticky lg:top-32">
            <SectionTitle eyebrow="Notre mission" title="Former, certifier et ouvrir les portes de l'Allemagne" />
            <div className="mt-8 flex gap-4">
              {IMG.about.mission.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" className="h-16 w-16 object-contain" />
              ))}
            </div>
          </div>
          <ol className="space-y-5">
            {MISSIONS.map((m, i) => (
              <li key={m.title} className="flex gap-6 rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
                <span className="text-4xl font-extrabold text-[#D4AF37]/80">0{i + 1}</span>
                <div>
                  <h3 className="text-xl font-bold text-[#003366]">{m.title}</h3>
                  <p className="mt-2 text-gray-600 leading-relaxed">{m.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-[#f5f8fc]">
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-24">
          <SectionTitle center eyebrow="Nos valeurs" title="Ce qui nous guide chaque jour" />
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <div key={v.title} className="rounded-2xl bg-white p-7 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all">
                <div className="h-16 w-16 rounded-2xl bg-[#003366]/5 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={IMG.about.values[i]} alt="" className="h-10 w-10 object-contain" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-[#003366]">{v.title}</h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand prefix={prefix} title="Vous voulez en savoir plus sur nos programmes ou vous inscrire à un cours ?" text="Posez-nous vos questions ou inscrivez-vous directement en ligne." />
    </>
  );
}
