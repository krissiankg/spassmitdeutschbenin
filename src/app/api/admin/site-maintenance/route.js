import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

async function ensureColumn() {
  await prisma.$executeRawUnsafe(
    'ALTER TABLE "FormSettings" ADD COLUMN IF NOT EXISTS "siteMaintenance" BOOLEAN NOT NULL DEFAULT false'
  );
}

async function readFlag() {
  await ensureColumn();
  const rows = await prisma.$queryRawUnsafe(
    'SELECT "siteMaintenance" FROM "FormSettings" WHERE id = $1',
    "global"
  );
  return rows?.[0]?.siteMaintenance === true;
}

export async function GET() {
  const session = await getAuthSession();
  if (!session || session.user.userType !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ maintenance: await readFlag() });
}

export async function POST(request) {
  const session = await getAuthSession();
  if (!session || session.user.userType !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json().catch(() => ({}));
  const maintenance = body.maintenance === true;
  await ensureColumn();
  await prisma.$executeRawUnsafe(
    `INSERT INTO "FormSettings" (id, "siteMaintenance")
     VALUES ('global', $1)
     ON CONFLICT (id) DO UPDATE SET "siteMaintenance" = $1`,
    maintenance
  );
  return NextResponse.json({ maintenance });
}
