/**
 * Helpers tarifs inscription — conserve LEVEL / MODULE / PREP_COURSE
 * sans casser la création Candidate (chosenModules + prepCourses).
 */

/** Codes modules exclus de l'« examen complet » (options spéciales). */
export const NON_COMPLET_MODULE_CODES = new Set(['B1_NUR_SCHREIBEN']);

export function isStandardModule(pricing) {
  return pricing?.category === 'MODULE' && !NON_COMPLET_MODULE_CODES.has(pricing.code);
}

export function getStandardModulesForLevel(pricings, level) {
  return pricings.filter((p) => p.level === level && isStandardModule(p));
}

export function getSpecialModulesForLevel(pricings, level) {
  return pricings.filter(
    (p) => p.level === level && p.category === 'MODULE' && NON_COMPLET_MODULE_CODES.has(p.code)
  );
}

export function isExamenCompletSelected(pricings, level, selectedModules) {
  const standards = getStandardModulesForLevel(pricings, level);
  if (!standards.length) return false;
  return standards.every((m) => selectedModules.includes(m.code));
}

export function resolvePricingLines(pricings, codes) {
  return (codes || [])
    .map((code) => {
      const p = pricings.find((x) => x.code === code);
      return p
        ? { code: p.code, label: p.label, price: p.price, category: p.category, level: p.level }
        : { code, label: code, price: 0, category: null, level: null };
    })
    .filter(Boolean);
}

export function computeBasketTotal(pricings, selectedModules, selectedPrepCourses) {
  let total = 0;
  (selectedModules || []).forEach((code) => {
    total += pricings.find((p) => p.code === code)?.price || 0;
  });
  (selectedPrepCourses || []).forEach((code) => {
    total += pricings.find((p) => p.code === code)?.price || 0;
  });
  return total;
}

export function formatFcfa(amount) {
  return `${Number(amount || 0).toLocaleString('fr-FR')} FCFA`;
}

/** Vérifie la table officielle (utile seed / audit). */
export const OFFICIAL_PRICING_TABLE = {
  A1: {
    complet: 70000,
    epreuves: { Écrit: 50000, Oral: 20000 },
    prepInterne: 25000,
    prepExterne: 45000,
  },
  A2: {
    complet: 76000,
    epreuves: { Écrit: 53000, Oral: 23000 },
    prepInterne: 25000,
    prepExterne: 45000,
  },
  B1: {
    complet: 98000,
    epreuves: { Lesen: 24500, Hören: 24500, Schreiben: 24500, Sprechen: 24500 },
    nurSchreiben: 35000,
    prepInterne: 25000,
    prepExterne: 50000,
  },
  B2: {
    complet: 114500,
    epreuves: { Écrit: 80000, Oral: 34500 },
    prepInterne: 35000,
    prepExterne: 60000,
  },
};
