/** True only when MAINTENANCE_MODE is exactly "true" (after trim, any case). Default off. */
export function isMaintenanceMode() {
  const flag = process.env["MAINTENANCE_MODE"];
  return String(flag || "").trim().toLowerCase() === "true";
}

const ADMIN_PAGES = ["/admin", "/login", "/forgot-password", "/reset-password", "/maintenance"];

/** Visible pendant la maintenance pour relecture et test du formulaire. */
const INSCRIPTION_PREVIEW_PAGES = ["/inscription"];
const INSCRIPTION_PREVIEW_APIS = ["/api/register"];

/** Open without a session: admin auth and the admin screens that call them. */
const ADMIN_APIS = ["/api/admin", "/api/auth", "/api/form-settings"];

/**
 * Shared by the admin desk and the student portal. During maintenance only an
 * admin session may use them. Students stay on the maintenance response.
 */
const ADMIN_SESSION_APIS = ["/api/messages", "/api/upload"];

function matchesPrefix(pathname, prefix) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isAdminPath(pathname) {
  if (ADMIN_PAGES.some((prefix) => matchesPrefix(pathname, prefix))) return true;
  return ADMIN_APIS.some((prefix) => matchesPrefix(pathname, prefix));
}

export function isInscriptionPreviewPath(pathname) {
  if (INSCRIPTION_PREVIEW_PAGES.some((prefix) => matchesPrefix(pathname, prefix))) return true;
  return INSCRIPTION_PREVIEW_APIS.some((prefix) => matchesPrefix(pathname, prefix));
}

export function isAdminSessionApi(pathname) {
  return ADMIN_SESSION_APIS.some((prefix) => matchesPrefix(pathname, prefix));
}

/** Accepts a next-auth JWT or a session. Students are never staff. */
export function isAdminPrincipal(principal) {
  const userType = principal?.userType ?? principal?.user?.userType;
  const role = principal?.role ?? principal?.user?.role;
  return userType === "ADMIN" && role !== "STUDENT";
}
