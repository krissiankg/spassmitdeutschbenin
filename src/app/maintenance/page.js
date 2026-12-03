import Image from "next/image";
import MaintenanceExtras from "./MaintenanceExtras";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Maintenance — Spass mit Deutsch Benin",
};

export default function MaintenancePage() {
  return (
    <main className="min-h-screen bg-[#f4f7fb] dark:bg-[#0A0A0A] flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-xl w-full min-w-0 bg-white dark:bg-[#121212] rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 p-5 sm:p-10 text-center">
        <div className="h-1 w-full rounded-full mb-8 bg-gradient-to-r from-black via-[#DD0000] to-[#FFCC00]" />
        <Image
          src="/logo.png"
          alt="Spass mit Deutsch Benin"
          width={64}
          height={64}
          className="mx-auto mb-6 object-contain"
        />
        <p className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-3">Maintenance</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight text-[#003366] dark:text-white mb-4">
          Site en cours de mise à jour
        </h1>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          Le portail public est momentanément fermé. Les inscriptions, la consultation des résultats
          et la connexion étudiant sont suspendues.
        </p>
        <p className="text-gray-500 dark:text-gray-400 mt-4 text-sm">
          Merci de revenir un peu plus tard. Aucun dossier ne peut être envoyé pendant cette pause.
        </p>
        <MaintenanceExtras />
      </div>
    </main>
  );
}
