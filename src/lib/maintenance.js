/** True only when MAINTENANCE_MODE is exactly "true" (after trim, any case). Default off. */
export function isMaintenanceMode() {
  const flag = process.env["MAINTENANCE_MODE"];
  return String(flag || "").trim().toLowerCase() === "true";
}

const ADMIN_PAGES = ["/admin", "/login", "/forgot-password", "/reset-password", "/maintenance"];

/** APIs Henry still needs while the public site is closed. */
const ADMIN_APIS = ["/api/admin", "/api/auth", "/api/form-settings", "/api/messages", "/api/upload"];

export function isAdminPath(pathname) {
  if (ADMIN_PAGES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return true;
  }
  return ADMIN_APIS.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
