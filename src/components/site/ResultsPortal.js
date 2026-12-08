"use client";
import { motion } from "framer-motion";
import { Search, ShieldCheck, Smartphone, CheckCircle, HelpCircle, BookOpen, GraduationCap, LogIn } from "lucide-react";
import { useTranslations } from "@/hooks/useTranslations";

// Contenu de l'accueil de la plateforme (portail des résultats), affiché dans le site vitrine.
const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="card-premium p-8 flex flex-col items-center text-center">
    <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 text-[#003366]">
      <Icon size={32} />
    </div>
    <h3 className="text-xl font-bold mb-3 text-[#003366]">{title}</h3>
    <p className="text-gray-500 leading-relaxed">{description}</p>
  </div>
);

const Step = ({ number, title, description }) => (
  <div className="flex items-start gap-6 relative group">
    <div className="absolute top-12 left-6 w-0.5 h-16 bg-gray-200 group-last:hidden"></div>
    <div className="flex-shrink-0 w-12 h-12 bg-[#003366] text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg z-10">
      {number}
    </div>
    <div>
      <h4 className="text-xl font-bold mb-2 text-[#003366]">{title}</h4>
      <p className="text-gray-600">{description}</p>
    </div>
  </div>
);

export default function ResultsPortal({ platformUrl }) {
  const { t } = useTranslations();
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/50 to-white pt-20 pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-100 text-[#DD0000] rounded-full text-xs font-bold uppercase tracking-widest mb-6">
                <GraduationCap size={14} /> {t("public.hero.portalTag")}
              </div>
              <h1 className="text-5xl md:text-6xl font-extrabold text-[#003366] tracking-tight mb-8 leading-[1.1]">
                {t("public.hero.title")}<span className="text-[#D4AF37]">{t("public.hero.titleAccent")}</span>
              </h1>
              <p className="text-xl text-gray-600 mb-10 leading-relaxed">
                {t("public.hero.subtitle")}
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
                <a href={`${platformUrl}/consultation`} className="w-full sm:w-auto text-lg px-10 py-4 flex items-center justify-center gap-2 rounded-xl bg-[#003366] text-white font-extrabold shadow-xl shadow-blue-900/20 hover:bg-[#002244] hover:-translate-y-0.5 transition-all">
                  <Search size={20} /> Consulter mes résultats
                </a>
                <a href={`${platformUrl}/connexion`} className="w-full sm:w-auto text-lg px-8 py-4 flex items-center justify-center gap-2 rounded-xl border-2 border-[#003366] text-[#003366] font-bold hover:bg-blue-50 transition-all">
                  <LogIn size={20} /> Se connecter
                </a>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Background Patterns (Bauhaus / Letters) */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden flex items-center justify-center">
          <div className="absolute top-[10%] left-[15%] text-[15rem] font-bold text-gray-200/40 opacity-30 select-none">Ä</div>
          <div className="absolute bottom-[20%] right-[10%] text-[20rem] font-bold text-[#D4AF37]/10 opacity-30 select-none">ß</div>
          <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] bg-red-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-[10%] left-[20%] w-[400px] h-[400px] bg-blue-500/10 rounded-tl-full blur-3xl transform rotate-45" />
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-yellow-500/10 rounded-full blur-3xl" />
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-[#003366] mb-8 flex items-center gap-3">
                <BookOpen className="text-[#D4AF37]" size={36}/> {t("public.howItWorks.title")}
              </h2>
              <div className="space-y-10">
                <Step 
                  number="1" 
                  title={t("public.howItWorks.step1Title")} 
                  description={t("public.howItWorks.step1Desc")} 
                />
                <Step 
                  number="2" 
                  title={t("public.howItWorks.step2Title")} 
                  description={t("public.howItWorks.step2Desc")} 
                />
                <Step 
                  number="3" 
                  title={t("public.howItWorks.step3Title")} 
                  description={t("public.howItWorks.step3Desc")} 
                />
              </div>
            </div>
            <div className="bg-[#003366] rounded-3xl p-10 relative overflow-hidden shadow-2xl">
              <div className="relative z-10">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-6">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-white font-medium">ÖSD Zertifikat B2</span>
                    <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">bestanden</span>
                  </div>
                  <div className="space-y-3">
                    <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold">Schriftliche Prüfung</p>
                    {[
                      { m: "Lesen", s: "15", max: "20" },
                      { m: "Hören", s: "18", max: "20" },
                      { m: "Schreiben", s: "16", max: "30" },
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between text-white/80 text-sm">
                        <span>{item.m}</span>
                        <span className="font-mono">{item.s}<span className="text-white/30">/{item.max}</span></span>
                      </div>
                    ))}
                    <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold pt-2">Mündliche Prüfung</p>
                    <div className="flex justify-between text-white/80 text-sm">
                      <span>Sprechen</span>
                      <span className="font-mono">20<span className="text-white/30">/30</span></span>
                    </div>
                    <div className="flex justify-between text-white font-bold text-sm pt-3 border-t border-white/10">
                      <span>Gesamtpunktezahl</span>
                      <span className="font-mono">69<span className="text-white/50">/100</span></span>
                    </div>
                  </div>
                </div>
                <button className="w-full py-4 bg-[#D4AF37] text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 hover:bg-[#c4a132] transition-colors">
                  {t("public.howItWorks.downloadPdf")} <Smartphone size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[#003366] mb-4">{t("public.features.title")}</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">{t("public.features.subtitle")}</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={Search} 
              title={t("public.features.card1Title")} 
              description={t("public.features.card1Desc")} 
            />
            <FeatureCard 
              icon={ShieldCheck} 
              title={t("public.features.card2Title")} 
              description={t("public.features.card2Desc")} 
            />
            <FeatureCard 
              icon={Smartphone} 
              title={t("public.features.card3Title")} 
              description={t("public.features.card3Desc")} 
            />
            <FeatureCard 
              icon={CheckCircle} 
              title={t("public.features.card4Title")} 
              description={t("public.features.card4Desc")} 
            />
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <HelpCircle size={48} className="mx-auto text-[#003366] mb-4 opacity-20" />
            <h2 className="text-4xl font-bold text-[#003366] mb-4">{t("public.faq.title")}</h2>
          </div>
          <div className="space-y-6">
            {[
              { q: t("public.faq.q1"), a: t("public.faq.a1") },
              { q: t("public.faq.q2"), a: t("public.faq.a2") },
              { q: t("public.faq.q3"), a: t("public.faq.a3") }
            ].map((faq, i) => (
              <div key={i} className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                <h4 className="font-bold text-[#003366] mb-2">{faq.q}</h4>
                <p className="text-gray-600">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
