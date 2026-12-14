import Link from "next/link";
import { ArrowRight, PenLine, Heart, Lightbulb, BadgeCheck, MapPin, CheckCircle2, Quote, Clock, Laptop, CalendarDays } from "lucide-react";
import { ADVANTAGES, EXAMS, IMG, LEVELS, ONLINE, PROGRAMS, RHYTHM, SERVICES, TESTIMONIALS, formatFcfa } from "@/lib/site-content";
import { getInscriptionLinks, getSitePrefix } from "@/lib/site-prefix";
import { getCourseOffers, getOsdStatus, priceFor } from "@/lib/course-offers";
import { getPosts } from "@/lib/blog";
import { CtaBand, Eyebrow, SectionTitle } from "@/components/site/ui";
import PostCard from "@/components/site/PostCard";
import ProgramTiles from "@/components/site/ProgramTiles";

const ICONS = { Heart, Lightbulb, BadgeCheck, MapPin };

export default async function SiteHome() {
  const prefix = getSitePrefix();
  const links = getInscriptionLinks();
  const [allPosts, { offers }, osd] = await Promise.all([getPosts(), getCourseOffers(), getOsdStatus()]);
  const posts = allPosts.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#003366] text-white">
        <div className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]" />
        <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-[#00509e]/50 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-[#D4AF37]/20 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-6 pt-16 pb-20 md:pt-24 md:pb-28 grid gap-14 lg:grid-cols-[1.1fr_1fr] items-center">
          <div>
            <Eyebrow light>Centre de formation en langue allemande</Eyebrow>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05]">
              Bienvenue chez <span className="text-[#D4AF37]">Spass Mit Deutsch</span> Bénin&nbsp;!
            </h1>
            <p className="mt-6 text-lg md:text-xl text-white/80 max-w-xl leading-relaxed">
              Le centre de référence pour apprendre l&apos;allemand au Bénin : des cours du niveau A1 au C1, la préparation aux examens internationaux et un accompagnement pour vos projets en Allemagne.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-4">
              <a href={links.inscription} className="inline-flex items-center justify-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold uppercase tracking-wide px-8 py-4 rounded-xl shadow-xl shadow-black/20 ring-4 ring-[#D4AF37]/30 hover:bg-[#e0bd45] hover:-translate-y-0.5 transition">
                <PenLine size={20} /> Inscrivez-vous à un cours
              </a>
              <Link href={`${prefix}/nos-formations`} className="inline-flex items-center justify-center gap-2 border-2 border-white/30 px-8 py-4 rounded-xl font-bold hover:bg-white/10 transition">
                Nos formations <ArrowRight size={18} />
              </Link>
            </div>
            {osd.open && (
              <a href={links.osd} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 border border-[#D4AF37]/50 px-4 py-2 text-sm font-semibold hover:bg-white/15 transition">
                <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D4AF37] opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#D4AF37]" /></span>
                Inscriptions ÖSD ouvertes{osd.sessions?.[0]?.title ? ` : ${osd.sessions[0].title}` : ""} <ArrowRight size={16} />
              </a>
            )}
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
              <span className="font-semibold text-white/90">Préparation aux examens :</span>
              {EXAMS.map((e) => (<span key={e} className="flex items-center gap-1.5"><CheckCircle2 size={16} className="text-[#D4AF37]" />{e}</span>))}
            </div>
          </div>
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG.home.services} alt="Apprenants de Spass Mit Deutsch Bénin en classe" className="w-full aspect-[4/3] object-cover rounded-3xl shadow-2xl ring-8 ring-white/10" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG.home.servicesSecondary} alt="" className="hidden sm:block absolute -bottom-10 -left-10 w-48 aspect-[4/3] object-cover rounded-2xl shadow-2xl ring-4 ring-white" />
            <div className="absolute -top-5 -right-3 sm:right-6 bg-white text-[#003366] rounded-2xl shadow-xl px-5 py-4">
              <p className="text-3xl font-extrabold">A1 → C1</p>
              <p className="text-xs font-semibold text-gray-500">Tous les niveaux</p>
            </div>
          </div>
        </div>
      </section>

      {/* Cours en ligne */}
      <section className="bg-gradient-to-br from-[#fffaf0] via-white to-[#f5f8fc] border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-20 grid gap-10 lg:grid-cols-[1fr_1.4fr] items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] text-[#003366] text-xs font-extrabold uppercase tracking-widest px-4 py-1.5"><Laptop size={14} /> Nouveau · Cours en ligne</span>
            <h2 className="mt-5 text-3xl md:text-4xl font-extrabold text-[#003366] leading-tight">Apprenez l&apos;allemand en ligne, où que vous soyez</h2>
            <p className="mt-4 text-gray-600 leading-relaxed">Les mêmes formateurs et la même méthode, depuis chez vous. Niveaux A1 à B2. Choisissez votre niveau, remplissez le formulaire, puis réglez votre inscription à la caisse avec votre récapitulatif PDF.</p>
            <p className="mt-6 inline-flex items-center gap-3 rounded-2xl bg-[#003366] text-white px-5 py-3 font-bold"><CalendarDays size={20} className="text-[#D4AF37]" /> Rentrée le {ONLINE.start} · inscriptions ouvertes</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {ONLINE.levels.map((o) => {
              const level = LEVELS.find((l) => l.code === o.code);
              return (
                <a href={`${links.cours}?offre=EN_LIGNE_${o.code}`} key={o.code} className="group block rounded-2xl bg-white border-2 border-gray-100 p-5 shadow-sm hover:border-[#D4AF37] hover:shadow-xl hover:-translate-y-1 transition-all">
                  <p className="text-3xl font-extrabold text-[#003366]">{o.code}</p>
                  <p className="mt-1 text-xs text-gray-500">{level?.name} · en ligne</p>
                  <p className="mt-4 text-lg font-extrabold text-[#003366] whitespace-nowrap">{formatFcfa(priceFor(offers, `EN_LIGNE_${o.code}`) ?? o.price)}</p>
                  <p className="mt-3 text-sm font-bold text-[#c9a42f] group-hover:text-[#003366] transition-colors">S&apos;inscrire →</p>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Le meilleur centre de formation */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-24">
        <SectionTitle center eyebrow="Le meilleur centre de formation" title="Épanouissez-vous en apprenant l'allemand !" text="Des cours du niveau A1 au C1 avec une méthode interactive, la préparation aux certifications ÖSD, TELC, Goethe et ECL, et un accompagnement personnalisé." />
        <ProgramTiles programs={PROGRAMS} />
      </section>

      {/* Services */}
      <section className="bg-[#f5f8fc]">
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-24 grid gap-14 lg:grid-cols-2 items-center">
          <div className="relative order-2 lg:order-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG.home.certifications} alt="Cours d'allemand chez Spass Mit Deutsch Bénin" className="w-full aspect-[4/3] object-cover rounded-3xl shadow-xl" />
            <div className="absolute -bottom-6 right-6 flex gap-3">
              {IMG.home.servicesIcons.map((src) => (
                <div key={src} className="h-16 w-16 rounded-2xl bg-white shadow-lg flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-10 w-10 object-contain" />
                </div>
              ))}
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <SectionTitle eyebrow="Nos services" title="Apprenez l'allemand et épanouissez-vous !" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {SERVICES.map((s, i) => (
                <div key={s.title} className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100">
                  <span className="text-sm font-extrabold text-[#D4AF37]">0{i + 1}</span>
                  <h3 className="mt-1 font-bold text-[#003366]">{s.title}</h3>
                  <p className="mt-2 text-sm text-gray-600">{s.text}</p>
                </div>
              ))}
            </div>
            <Link href={`${prefix}/a-propos-de-nous`} className="mt-8 inline-flex items-center gap-2 py-2 font-bold text-[#003366] hover:gap-3 transition-all">
              En savoir plus <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Avantages */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-24">
        <SectionTitle center eyebrow="Nos avantages" title="Pourquoi choisir Spass Mit Deutsch Bénin ?" />
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map((a) => {
            const Icon = ICONS[a.icon];
            return (
              <div key={a.title} className="relative rounded-2xl p-7 bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all overflow-hidden">
                <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-[#003366] to-[#D4AF37]" />
                <div className="h-14 w-14 rounded-xl bg-[#003366] text-[#D4AF37] flex items-center justify-center"><Icon size={26} /></div>
                <h3 className="mt-5 text-lg font-bold text-[#003366]">{a.title}</h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">{a.text}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-10 text-center">
          <a href={links.inscription} className="inline-flex items-center gap-2 bg-[#003366] text-white font-bold px-7 py-4 rounded-xl hover:bg-[#002244] transition"><PenLine size={18} /> S&apos;inscrire à un cours</a>
        </div>
      </section>

      {/* Niveaux et tarifs */}
      <section className="bg-[#003366] text-white">
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <SectionTitle light eyebrow="Cours en présentiel" title="Un niveau pour chaque objectif" text={RHYTHM} />
            <Link href={`${prefix}/nos-formations`} className="inline-flex items-center gap-2 py-2 font-bold text-[#D4AF37] hover:gap-3 transition-all shrink-0">Tous les détails et les packs <ArrowRight size={18} /></Link>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {LEVELS.map((l) => (
              <a href={`${links.inscription}?offre=${l.code}`} key={l.code} className="block rounded-2xl bg-white/5 border border-white/10 p-6 hover:bg-white/10 hover:border-[#D4AF37]/50 transition">
                <p className="text-4xl font-extrabold text-[#D4AF37]">{l.code}</p>
                <p className="mt-1 text-sm text-white/70">{l.name}</p>
                <p className="mt-5 flex items-center gap-2 text-sm text-white/80"><Clock size={15} /> {l.months} mois · {l.units} unités</p>
                <p className="mt-3 text-xl font-bold">{formatFcfa(priceFor(offers, l.code) ?? l.price)}</p>
                <p className="mt-4 text-sm font-bold text-[#D4AF37]">S&apos;inscrire →</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Formateurs */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-24 grid gap-14 lg:grid-cols-2 items-center">
        <div>
          <SectionTitle eyebrow="Notre équipe" title="Rencontrez nos formateurs experts" text="Des formateurs qualifiés et expérimentés, passionnés par l'allemand et engagés dans la réussite de chaque apprenant." />
          <a href={links.inscription} className="mt-8 inline-flex items-center gap-2 bg-[#D4AF37] text-[#003366] font-extrabold px-7 py-4 rounded-xl shadow-lg shadow-[#D4AF37]/30 hover:bg-[#c9a42f] transition">
            Rejoignez-nous dès maintenant <ArrowRight size={18} />
          </a>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IMG.home.trainers} alt="L'équipe de formateurs de Spass Mit Deutsch Bénin" className="w-full aspect-[4/3] object-cover rounded-3xl shadow-xl" />
      </section>

      {/* Témoignages */}
      <section className="bg-[#f5f8fc]">
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-24">
          <SectionTitle center eyebrow="Témoignages" title="Ce que disent nos étudiants" />
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="relative flex flex-col rounded-2xl bg-white p-8 shadow-sm border border-gray-100">
                <Quote className="absolute right-6 top-6 text-[#D4AF37]/30" size={48} />
                <blockquote className="text-gray-700 leading-relaxed">« {t.quote} »</blockquote>
                <figcaption className="mt-auto pt-6 flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.photo} alt="" className="h-14 w-14 rounded-full object-cover ring-4 ring-[#D4AF37]/20" />
                  <div>
                    <p className="font-bold text-[#003366]">{t.name}</p>
                    <p className="text-sm text-gray-500">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Actualités */}
      {posts.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-20 md:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <SectionTitle eyebrow="Blog" title="Dernières nouvelles" />
            <Link href={`${prefix}/blog`} className="inline-flex items-center gap-2 py-2 font-bold text-[#003366] hover:gap-3 transition-all">Tous les articles <ArrowRight size={18} /></Link>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <PostCard key={p.slug} post={p} prefix={prefix} />)}
          </div>
        </section>
      )}

      {/* Galerie */}
      <section className="border-y border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-3 md:grid-cols-6 gap-6 items-center">
          {IMG.home.gallery.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" className="h-14 w-full object-contain opacity-70 hover:opacity-100 transition" loading="lazy" />
          ))}
        </div>
      </section>

      <CtaBand prefix={prefix} />
    </>
  );
}
