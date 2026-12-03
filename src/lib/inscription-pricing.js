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

/** Helvetica (jsPDF) ne rend pas U+202F / NBSP — normaliser en espace simple. */
export function formatFcfa(amount) {
  return `${Number(amount || 0).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, ' ')} FCFA`;
}

/** Niveaux d'examen concrets. Tout autre libellé de session (MULTI, « Multi-niveaux », mois…) propose ces niveaux. */
const CONCRETE_SESSION_LEVELS = new Set(['A1', 'A2', 'B1', 'B2']);

export function sessionOffersAllLevels(sessionLevel) {
  const raw = String(sessionLevel || '').trim();
  if (!raw) return true;
  const upper = raw.toUpperCase();
  if (upper === 'MULTI' || upper.startsWith('MULTI')) return true;
  return !CONCRETE_SESSION_LEVELS.has(upper);
}

export function isSessionLevelAllowed(sessionLevel, examLevel) {
  if (sessionOffersAllLevels(sessionLevel)) return true;
  return String(sessionLevel).trim().toUpperCase() === String(examLevel || '').trim().toUpperCase();
}
