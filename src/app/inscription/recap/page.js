"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle, Download, Home, CreditCard } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { SUMMARY_STORAGE_KEY } from "@/components/inscription/InscriptionForm";
import { formatFcfa } from "@/lib/inscription-pricing";

export default function InscriptionRecapPage() {
  const [summary, setSummary] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SUMMARY_STORAGE_KEY);
      if (raw) setSummary(JSON.parse(raw));
    } catch (_) {}
    setReady(true);
  }, []);

  const handleDownload = async () => {
    if (!summary) return;
    try {
      const { downloadInscriptionSummaryPdf } = await import("@/lib/pdf-inscription");
      await downloadInscriptionSummaryPdf(summary);
    } catch (err) {
      console.error(err);
      toast.error("Impossible de générer le PDF. Réessayez.");
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#003366] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-10 max-w-lg w-full text-center shadow-xl">
          <h1 className="text-2xl font-bold text-[#003366] mb-3">Aucun récapitulatif trouvé</h1>
          <p className="text-gray-500 mb-6">
            Le résumé d&apos;inscription n&apos;est plus disponible dans ce navigateur. Si vous venez de vous inscrire, vérifiez votre email pour le PDF, ou contactez le secrétariat.
          </p>
          <Link href="/inscription" className="inline-block bg-[#003366] text-white px-8 py-3 rounded-xl font-bold">
            Retour à l&apos;inscription
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-amber-50/30 py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center">
          <Link href="/">
            <Image src="/logo.png" alt="SMD" width={72} height={72} className="h-16 mx-auto object-contain mb-4" />
          </Link>
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} />
            </div>
            <h1 className="text-3xl font-extrabold text-[#003366] mb-2">Inscription enregistrée</h1>
            <p className="text-gray-500">
              Voici le récapitulatif de vos choix et le montant à régler à la caisse.
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
        >
          <div className="bg-[#003366] text-white px-6 py-5">
            <p className="text-sm text-blue-200">Candidat</p>
            <h2 className="text-xl font-bold">
              {summary.firstName} {summary.lastName}
            </h2>
            <p className="text-sm text-blue-100 mt-1">
              {summary.email} · {summary.phone || "—"}
            </p>
            <p className="text-xs text-[#D4AF37] mt-2 font-semibold uppercase tracking-wide">
              {summary.formType === "OSD" ? "Examen ÖSD" : "Cours / préinscription"} · Session : {summary.sessionTitle || "—"}{summary.learnerLabel ? ` · ${summary.learnerLabel}` : ""}
            </p>
          </div>

          <div className="p-6 space-y-6">
            {(summary.dossiers || []).map((d) => (
              <div key={d.candidateNumber || d.level} className="border border-gray-100 rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="font-bold text-[#003366]">
                    Niveau {d.level} · {d.candidateNumber}
                  </h3>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${d.isComplet ? "bg-blue-50 text-blue-800" : "bg-amber-50 text-amber-800"}`}>
                    {d.isComplet ? "Examen complet" : "Épreuves au choix"}
                  </span>
                </div>

                {(d.modules || []).length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-bold uppercase text-gray-400 mb-2">Épreuves</p>
                    <ul className="space-y-1">
                      {d.modules.map((m) => (
                        <li key={m.code} className="flex justify-between text-sm text-gray-700">
                          <span>{m.label}</span>
                          <span className="font-semibold">{formatFcfa(m.price)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(d.prepCourses || []).length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-bold uppercase text-gray-400 mb-2">Cours préparatoires</p>
                    <ul className="space-y-1">
                      {d.prepCourses.map((p) => (
                        <li key={p.code} className="flex justify-between text-sm text-gray-700">
                          <span>{p.label}</span>
                          <span className="font-semibold">{p.price ? formatFcfa(p.price) : "Gratuit"}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-right font-bold text-[#003366]">
                  Sous-total : {formatFcfa(d.totalAmount)}
                </p>
              </div>
            ))}

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4">
              <CreditCard className="text-amber-700 shrink-0 mt-1" size={28} />
              <div>
                <p className="text-sm text-amber-800 font-medium">Montant à payer à la caisse</p>
                <p className="text-3xl font-black text-amber-900 mt-1">{formatFcfa(summary.totalAmount)}</p>
                <p className="text-xs text-amber-700 mt-2">
                  Aucun paiement en ligne. Présentez ce récapitulatif (ou le PDF) au secrétariat pour valider votre dossier.
                </p>
              </div>
            </div>

            {summary.pdfEmailed && (
              <p className="text-sm text-green-700 bg-green-50 rounded-xl px-4 py-3">
                Un PDF identique a aussi été envoyé à {summary.email}.
              </p>
            )}
            {summary.lmsEmailSent && (
              <p className="text-sm text-blue-700 bg-blue-50 rounded-xl px-4 py-3">
                Vos identifiants Espace Étudiant ont été envoyés par email.
              </p>
            )}
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#D4AF37] text-[#003366] font-bold py-4 rounded-2xl shadow-lg hover:opacity-90"
          >
            <Download size={20} /> Télécharger le PDF
          </button>
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#003366] text-white font-bold py-4 rounded-2xl shadow-lg hover:bg-[#002244]"
          >
            <Home size={20} /> Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
