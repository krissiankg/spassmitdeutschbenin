"use client";

import { useEffect, useState } from "react";

export default function SiteMaintenanceSwitch() {
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/site-maintenance")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setOn(data.maintenance === true);
      })
      .finally(() => setReady(true));
  }, []);

  const toggle = async () => {
    const next = !on;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/site-maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maintenance: next }),
      });
      if (res.ok) {
        const data = await res.json();
        setOn(data.maintenance === true);
      }
    } finally {
      setSaving(false);
    }
  };

  if (!ready) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={saving}
      className={`mb-3 w-full rounded-2xl px-3 py-2 text-left text-xs font-bold ${
        on ? "bg-amber-100 text-amber-900" : "bg-emerald-50 text-emerald-800"
      }`}
    >
      {on ? "Site fermé au public" : "Site ouvert au public"}
      <span className="mt-1 block font-medium opacity-80">
        {saving ? "Enregistrement..." : on ? "Cliquer pour rouvrir" : "Cliquer pour fermer"}
      </span>
    </button>
  );
}
