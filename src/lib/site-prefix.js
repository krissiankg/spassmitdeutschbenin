import { headers } from "next/headers";
import { isSiteHost } from "@/lib/site-host";

/** "" sur le domaine public, "/site" ailleurs (plateforme, local). */
export function getSitePrefix() {
  const h = headers();
  return isSiteHost(h.get("x-forwarded-host") || h.get("host")) ? "" : "/site";
}
