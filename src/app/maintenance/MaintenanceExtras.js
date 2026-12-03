"use client";

import { useEffect, useState } from "react";

const RETURN_AT = Date.parse("2026-12-04T10:00:00+01:00");

const UNITS = [
  { key: "days", label: "Jours" },
  { key: "hours", label: "Heures" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Secondes" },
];

const CHOICES = [
  { id: "schreiben", label: "Schreiben" },
  { id: "hoeren", label: "Hören" },
  { id: "sprechen", label: "Sprechen" },
];

function remaining(now) {
  const diff = Math.max(0, RETURN_AT - now);
  const totalSeconds = Math.floor(diff / 1000);
  return {
    done: diff === 0,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function pad(value) {
  return String(value).padStart(2, "0");
}

export default function MaintenanceExtras() {
  const [now, setNow] = useState(null);
  const [choice, setChoice] = useState(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const left = now == null ? null : remaining(now);
  const correct = choice === "schreiben";

  return (
    <div className="mt-8 space-y-6 text-left">
      <section aria-labelledby="return-online">
        <p id="return-online" className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] text-center mb-1">
          Retour en ligne prévu
        </p>
        <p className="text-center text-sm leading-snug text-[#003366] dark:text-gray-200 font-semibold mb-4">
          <span className="block">4 décembre 2026, 10:00</span>
          <span className="mt-0.5 block text-xs font-medium text-gray-500 dark:text-gray-400">
            Porto-Novo (UTC+1)
          </span>
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {UNITS.map((unit) => (
            <div
              key={unit.key}
              className="min-w-0 rounded-2xl border border-[#D4AF37]/50 bg-[#003366] text-white px-2 py-3 text-center"
            >
              <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#FFCC00]">
                {left ? (unit.key === "days" ? left.days : pad(left[unit.key])) : "—"}
              </div>
              <div className="mt-1 text-[11px] uppercase tracking-wide leading-none text-white/70 whitespace-nowrap">
                {unit.label}
              </div>
            </div>
          ))}
        </div>
        {left?.done && (
          <p className="mt-3 text-center text-sm text-[#003366] dark:text-gray-200">
            L’heure prévue de retour est atteinte.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-[#003366]/10 dark:border-gray-700 bg-[#f4f7fb] dark:bg-[#0A0A0A] p-4" aria-labelledby="mini-game">
        <p id="mini-game" className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-2">
          Mini-jeu · une question
        </p>
        <p className="text-sm font-bold leading-snug break-words text-[#003366] dark:text-white mb-3">
          Welches Prüfungsmodul bedeutet « écrire » ?
        </p>
        <div className="grid gap-2">
          {CHOICES.map((item) => {
            const selected = choice === item.id;
            const showCorrect = choice && item.id === "schreiben";
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setChoice(item.id)}
                className={`rounded-xl border px-3 py-2 text-sm font-semibold text-left transition-colors ${
                  showCorrect
                    ? "border-[#D4AF37] bg-[#003366] text-[#FFCC00]"
                    : selected
                      ? "border-[#DD0000] bg-white dark:bg-[#121212] text-[#DD0000]"
                      : "border-[#003366]/15 bg-white dark:bg-[#121212] text-[#003366] dark:text-gray-100 hover:border-[#D4AF37]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        {choice && (
          <p className="mt-3 text-sm text-[#003366] dark:text-gray-200" role="status">
            {correct
              ? "Richtig! Schreiben ist der schriftliche Teil."
              : "Noch nicht. Die Antwort ist Schreiben."}
          </p>
        )}
      </section>
    </div>
  );
}
