import { headers } from "next/headers";
import { isSiteHost } from "@/lib/site-host";
import { PLATFORM_URL } from "@/lib/site-content";

/** "" sur le domaine public, "/site" ailleurs (plateforme, local). */
export function getSitePrefix() {
  const h = headers();
  return isSiteHost(h.get("x-forwarded-host") || h.get("host")) ? "" : "/site";
}

/** Adresse de la plateforme : relative quand le site est servi par la plateforme elle-même (aperçu, local). */
export function getPlatformBase() {
  return getSitePrefix() ? "" : PLATFORM_URL;
}

/** Liens d'inscription du site vitrine. */
export function getInscriptionLinks() {
  const base = getPlatformBase();
  return { cours: `${base}/inscription/cours`, osd: `${base}/inscription/osd` };
}
