import { Clock, CalendarDays, CheckCircle2, PenLine, Sparkles, GraduationCap } from "lucide-react";
import { IMG, LEVELS, PACKS, RHYTHM, WHY_US, formatFcfa } from "@/lib/site-content";
import { getInscriptionLinks, getSitePrefix } from "@/lib/site-prefix";
import { getCourseOffers, getOsdStatus, priceFor } from "@/lib/course-offers";
import { CtaBand, PageHero, SectionTitle } from "@/components/site/ui";
import { getStandardModulesForLevel } from "@/lib/inscription-pricing";
import prisma from "@/lib/prisma";

export const metadata = { title: "Nos formations" };
export const revalidate = 600;

const EXAM_LEVELS = ["A1", "A2", "B1", "B2"];

/** Tarifs examens ÖSD et cours préparatoires, lus dans la plateforme (Admin > Tarifs). */
async function getExamPricing() {
  try {
    const rows = await prisma.pricing.findMany({
      where: { isActive: true, category: { in: ["LEVEL", "LEVEL_INTERNE", "MODULE", "PREP_COURSE"] } },
      select: { code: true, category: true, level: true, label: true, price: true },
    });
    return EXAM_LEVELS.map((level) => ({
      level,
      exam: rows.find((r) => r.level === level && r.category === "LEVEL")?.price ?? null,
      examInt: rows.find((r) => r.level === level && r.category === "LEVEL_INTERNE")?.price ?? null,
      modules: getStandardModulesForLevel(rows, level),
      prepInt: rows.find((r) => r.level === level && r.code.endsWith("_INT"))?.price ?? null,
      prepExt: rows.find((r) => r.level === level && r.code.endsWith("_EXT"))?.price ?? null,
    })).filter((r) => r.exam || r.examInt);
  } catch {
    return [];
  }
}

const price = (n) => (n ? formatFcfa(n) : "—");
const prepPrice = (n) => (n === 0 ? "Gratuit" : price(n));
const prepLabel = (e) => (e.prepInt === e.prepExt ? prepPrice(e.prepInt) : `${prepPrice(e.prepInt)} (apprenants du centre) · ${prepPrice(e.prepExt)} (externes)`);

export default async function FormationsPage() {
  const prefix = getSitePrefix();
  const links = getInscriptionLinks();
  const [exams, { offers }, osd] = await Promise.all([getExamPricing(), getCourseOffers(), getOsdStatus()]);

  return (
    <>
      <PageHero prefix={prefix} crumb="Nos formations" title="Formation en langue allemande" text="Des cours intensifs pour tous les niveaux, du débutant à l'avancé : immersifs, interactifs et efficaces." images={[IMG.formations.banner[3], IMG.formations.banner[0], IMG.about.banner[2]]} />

      <section className="max-w-7xl mx-auto px-6 py-20 md:py-24">
        <SectionTitle center eyebrow="Choisir Spass Mit Deutsch Bénin" title="Une formation complète, avec des enseignants qualifiés" text="Cours intensifs pour tous les niveaux, préparation aux certifications internationales et méthodes d'enseignement modernes." />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {WHY_US.map((w, i) => (
            <div key={w.title} className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm text-center">
              {IMG.formations.why[i] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={IMG.formations.why[i]} alt="" className="mx-auto h-16 w-16 object-contain" />
              )}
              <h3 className="mt-5 text-lg font-bold text-[#003366]">{w.title}</h3>
              <p className="mt-2 text-sm text-gray-600 leading-relaxed">{w.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="tarifs" className="bg-[#f5f8fc] scroll-mt-6">
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-24">
          <SectionTitle center eyebrow="Cours d'allemand" title="Nos niveaux et tarifs" text={RHYTHM} />
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {LEVELS.map((l) => (
              <div key={l.code} className="flex flex-col rounded-3xl bg-white p-8 shadow-sm border border-gray-100 hover:shadow-xl hover:border-[#D4AF37]/50 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-5xl font-extrabold text-[#003366]">{l.code}</span>
                  <span className="rounded-full bg-[#003366]/5 text-[#003366] text-xs font-bold px-3 py-1">{l.name}</span>
                </div>
                <p className="mt-5 text-gray-600 leading-relaxed">{l.text}</p>
                <ul className="mt-6 space-y-2 text-sm text-gray-700">
                  <li className="flex items-center gap-2"><Clock size={16} className="text-[#D4AF37]" /> {l.units} unités de cours (45 min)</li>
                  <li className="flex items-center gap-2"><CalendarDays size={16} className="text-[#D4AF37]" /> {l.months} mois · 5 jours/semaine · 4 unités/jour</li>
                </ul>
                <div className="mt-auto pt-8 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
                  <p className="text-2xl font-extrabold text-[#003366] whitespace-nowrap">{formatFcfa(priceFor(offers, l.code) ?? l.price)}</p>
                  <a href={`${links.inscription}?offre=${l.code}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-[#003366] bg-[#D4AF37] px-4 py-2.5 rounded-xl hover:bg-[#c9a42f] transition"><PenLine size={15} /> S&apos;inscrire</a>
                </div>
              </div>
            ))}
          </div>

          <h3 className="mt-20 text-center text-2xl md:text-3xl font-extrabold text-[#003366]">Nos packs</h3>
          <div className="mt-10 grid gap-6 md:grid-cols-2 max-w-5xl mx-auto">
            {PACKS.map((p, i) => (
              <div key={p.name} className={`relative rounded-3xl p-9 shadow-xl ${i === 1 ? "bg-[#003366] text-white" : "bg-white border border-gray-100"}`}>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${i === 1 ? "bg-[#D4AF37] text-[#003366]" : "bg-[#D4AF37]/15 text-[#8a6d12]"}`}><Sparkles size={14} /> {p.highlight}</span>
                <h4 className={`mt-4 text-2xl font-extrabold ${i === 1 ? "" : "text-[#003366]"}`}>{p.name}</h4>
                <p className={`mt-2 text-4xl font-extrabold ${i === 1 ? "text-[#D4AF37]" : "text-[#003366]"}`}>{formatFcfa(priceFor(offers, p.key) ?? p.price)}</p>
                <ul className="mt-6 space-y-3">
                  {p.items.map((it) => (<li key={it} className="flex gap-3"><CheckCircle2 size={20} className="text-[#D4AF37] shrink-0" /> {it}</li>))}
                </ul>
                <a href={`${links.inscription}?offre=${p.key}`} className={`mt-8 flex items-center justify-center gap-2 rounded-xl py-3.5 font-extrabold uppercase tracking-wide ${i === 1 ? "bg-[#D4AF37] text-[#003366] hover:bg-[#e0bd45]" : "bg-[#003366] text-white hover:bg-[#002244]"} transition`}><PenLine size={17} /> Choisir ce pack</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {exams.length > 0 && (
        <section id="examens" className="max-w-7xl mx-auto px-6 py-20 md:py-24 scroll-mt-6">
          <SectionTitle center eyebrow="Centre d'examen ÖSD" title="Examens ÖSD et cours préparatoires" text="Prix de l'examen complet, avec le détail par épreuve pour les candidats externes." />
          <div className="mt-12 overflow-x-auto rounded-2xl border border-gray-100 shadow-sm max-w-4xl mx-auto">
            <table className="w-full text-left min-w-[560px]">
              <thead className="bg-[#003366] text-white text-sm">
                <tr>
                  <th className="px-6 py-4">Niveau</th>
                  <th className="px-6 py-4">Apprenants du centre</th>
                  <th className="px-6 py-4">Candidats externes</th>
                  <th className="px-6 py-4">Cours préparatoire</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {exams.map((e) => (
                  <tr key={e.level} className="hover:bg-[#f5f8fc]">
                    <td className="px-6 py-4 font-extrabold text-[#003366]"><span className="inline-flex items-center gap-2"><GraduationCap size={18} className="text-[#D4AF37]" /> {e.level}</span></td>
                    <td className="px-6 py-4 font-semibold whitespace-nowrap">{price(e.examInt ?? e.exam)}</td>
                    <td className="px-6 py-4">
                      <span className="font-semibold whitespace-nowrap">{price(e.exam)}</span>
                      {e.modules.length > 0 && (
                        <span className="block mt-1 text-xs text-gray-600">{e.modules.map((m) => `${m.label} : ${formatFcfa(m.price).replace(" FCFA", "")}`).join(" · ")}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-semibold text-green-700">{prepLabel(e)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-8 text-center">
            {osd.open ? (
              <>
                <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-50 text-green-700 text-sm font-bold px-4 py-1.5">
                  <span className="h-2 w-2 rounded-full bg-green-500" /> Inscriptions ouvertes{osd.sessions?.[0]?.title ? ` : ${osd.sessions[0].title}` : ""}
                </p>
                <div>
                  <a href={links.osd} className="inline-flex items-center gap-2 bg-[#003366] text-white font-extrabold uppercase px-7 py-4 rounded-xl shadow-lg hover:bg-[#002244] transition"><GraduationCap size={18} /> S&apos;inscrire à l&apos;examen ÖSD</a>
                </div>
              </>
            ) : (
              <p className="inline-block rounded-2xl bg-[#f5f8fc] border border-gray-100 px-6 py-4 text-gray-600">Les inscriptions ÖSD ouvrent avant chaque session d&apos;examen. Les dates sont annoncées ici et sur notre page Facebook.</p>
            )}
          </div>
        </section>
      )}

      <CtaBand />
    </>
  );
}
