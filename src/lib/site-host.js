// Le site vitrine vit sous /site, mais le middleware le sert à la racine :
// platform.spassmitdeutschbenin.com/contact -> /site/contact. Sur le domaine
// principal (www), toute l'application tourne ; les adresses hors plateforme
// sont servies par le site vitrine.

const DEFAULT_SITE_HOSTS = "www.spassmitdeutschbenin.com,spassmitdeutschbenin.com";

export function siteHosts() {
  return (process.env.SITE_HOSTS || DEFAULT_SITE_HOSTS)
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

export function isSiteHost(host) {
  const name = String(host || "").toLowerCase().split(":")[0];
  return siteHosts().includes(name);
}

export function isSitePath(pathname) {
  return pathname === "/site" || pathname.startsWith("/site/") || pathname.startsWith("/site-images/");
}

const SITE_ROOT_PAGES = ["/a-propos-de-nous", "/nos-formations", "/contact", "/resultats", "/blog"];

/** Pages du site vitrine servies à la racine sur tous les domaines. */
export function isSiteRootPath(pathname) {
  if (pathname === "/") return true;
  return SITE_ROOT_PAGES.some((p) => pathname === p || pathname === `${p}/` || pathname.startsWith(`${p}/`));
}
