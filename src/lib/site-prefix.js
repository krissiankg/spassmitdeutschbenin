
/** Le site est servi à la racine sur tous les domaines (voir src/middleware.js). */
export function getSitePrefix() {
  return "";
}

/** Adresse de la plateforme : toute l'application tourne sur le même domaine, liens relatifs. */
export function getPlatformBase() {
  return "";
}

/** Liens d'inscription du site vitrine. */
export function getInscriptionLinks() {
  const base = getPlatformBase();
  return { inscription: `${base}/inscription`, cours: `${base}/inscription/cours`, osd: `${base}/inscription/osd` };
}
