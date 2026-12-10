import { headers } from "next/headers";
import { isSiteHost } from "@/lib/site-host";
import { PLATFORM_URL } from "@/lib/site-content";

/** Le site est servi à la racine sur tous les domaines (voir src/middleware.js). */
export function getSitePrefix() {
  return "";
}

/** Adresse de la plateforme : absolue sur le domaine public (www), relative ailleurs. */
export function getPlatformBase() {
  const h = headers();
  return isSiteHost(h.get("x-forwarded-host") || h.get("host")) ? PLATFORM_URL : "";
}

/** Liens d'inscription du site vitrine. */
export function getInscriptionLinks() {
  const base = getPlatformBase();
  return { inscription: `${base}/inscription`, cours: `${base}/inscription/cours`, osd: `${base}/inscription/osd` };
}
