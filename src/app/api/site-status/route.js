import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// La colonne n'est créée qu'une fois par instance, pas à chaque appel.
let columnReady = false;
async function ensureColumn() {
  if (columnReady) return;
  await prisma.$executeRawUnsafe(
    'ALTER TABLE "FormSettings" ADD COLUMN IF NOT EXISTS "siteMaintenance" BOOLEAN NOT NULL DEFAULT false'
  );
  columnReady = true;
}

export async function GET() {
  try {
    await ensureColumn();
    const rows = await prisma.$queryRawUnsafe(
      'SELECT "siteMaintenance" FROM "FormSettings" WHERE id = $1',
      "global"
    );
    const maintenance = rows?.[0]?.siteMaintenance === true;
    return NextResponse.json({ maintenance });
  } catch (error) {
    console.error("Lecture maintenance:", error);
    return NextResponse.json({ maintenance: false }, { status: 503 });
  }
}
