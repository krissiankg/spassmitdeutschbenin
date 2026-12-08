// Le site vitrine vit sous /site. Sur le domaine public (www), le middleware
// sert ces pages à la racine : www.spassmitdeutschbenin.com/contact -> /site/contact.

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
