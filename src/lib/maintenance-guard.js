import { NextResponse } from "next/server";
import { isAdminPrincipal, isMaintenanceMode } from "./maintenance";

/** 503 for a student (or anonymous) session while maintenance is on. Admins pass. */
export function rejectStudentDuringMaintenance(session) {
  if (!isMaintenanceMode() || isAdminPrincipal(session)) return null;
  return NextResponse.json(
    { error: "Le site est en maintenance. Merci de réessayer plus tard." },
    { status: 503 }
  );
}
