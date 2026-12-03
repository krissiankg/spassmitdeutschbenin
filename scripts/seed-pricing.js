const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Tarifs officiels (FCFA) — examen + préparatoire
 * Totaux « Examen complet » = somme des épreuves standard du niveau.
 * B1 : Lesen/Hören/Schreiben/Sprechen à 24 500 ; option séparée « NUR SCHREIBEN » à 35 000.
 */
const pricingData = [
  // Examen complet (raccourci UI — le total réel reste modules + prep)
  { code: 'ZA1_COMPLET', category: 'LEVEL', label: 'Examen complet A1', price: 70000, level: 'A1' },
  { code: 'ZA2_COMPLET', category: 'LEVEL', label: 'Examen complet A2', price: 76000, level: 'A2' },
  { code: 'B1_COMPLET', category: 'LEVEL', label: 'Examen complet B1', price: 98000, level: 'B1' },
  { code: 'B2_COMPLET', category: 'LEVEL', label: 'Examen complet B2', price: 114500, level: 'B2' },

  // Épreuves au choix — A1
  { code: 'ZA1_ECRIT', category: 'MODULE', label: 'Écrit', price: 50000, level: 'A1' },
  { code: 'ZA1_ORAL', category: 'MODULE', label: 'Oral', price: 20000, level: 'A1' },

  // Épreuves au choix — A2
  { code: 'ZA2_ECRIT', category: 'MODULE', label: 'Écrit', price: 53000, level: 'A2' },
  { code: 'ZA2_ORAL', category: 'MODULE', label: 'Oral', price: 23000, level: 'A2' },

  // Épreuves au choix — B1 (4 modules à 24 500)
  { code: 'B1_LESEN', category: 'MODULE', label: 'Lesen', price: 24500, level: 'B1' },
  { code: 'B1_HOREN', category: 'MODULE', label: 'Hören', price: 24500, level: 'B1' },
  { code: 'B1_SCHREIBEN', category: 'MODULE', label: 'Schreiben', price: 24500, level: 'B1' },
  { code: 'B1_SPRECHEN', category: 'MODULE', label: 'Sprechen', price: 24500, level: 'B1' },
  // Option B1 spéciale (hors examen complet)
  { code: 'B1_NUR_SCHREIBEN', category: 'MODULE', label: 'NUR SCHREIBEN', price: 35000, level: 'B1' },

  // Épreuves au choix — B2
  { code: 'B2_ECRIT', category: 'MODULE', label: 'Écrit', price: 80000, level: 'B2' },
  { code: 'B2_ORAL', category: 'MODULE', label: 'Oral', price: 34500, level: 'B2' },

  // Cours préparatoires — interne / externe
  { code: 'PREP_A1_INT', category: 'PREP_COURSE', label: 'Cours préparatoire interne — A1', price: 25000, level: 'A1' },
  { code: 'PREP_A1_EXT', category: 'PREP_COURSE', label: 'Cours préparatoire externe — A1', price: 45000, level: 'A1' },
  { code: 'PREP_A2_INT', category: 'PREP_COURSE', label: 'Cours préparatoire interne — A2', price: 25000, level: 'A2' },
  { code: 'PREP_A2_EXT', category: 'PREP_COURSE', label: 'Cours préparatoire externe — A2', price: 45000, level: 'A2' },
  { code: 'PREP_B1_INT', category: 'PREP_COURSE', label: 'Cours préparatoire interne — B1', price: 25000, level: 'B1' },
  { code: 'PREP_B1_EXT', category: 'PREP_COURSE', label: 'Cours préparatoire externe — B1', price: 50000, level: 'B1' },
  { code: 'PREP_B2_INT', category: 'PREP_COURSE', label: 'Cours préparatoire interne — B2', price: 35000, level: 'B2' },
  { code: 'PREP_B2_EXT', category: 'PREP_COURSE', label: 'Cours préparatoire externe — B2', price: 60000, level: 'B2' },
];

async function main() {
  console.log("Seeding Pricing...");

  for (const item of pricingData) {
    await prisma.pricing.upsert({
      where: { code: item.code },
      update: { price: item.price, label: item.label, category: item.category, level: item.level },
      create: item,
    });
  }

  // Henry : réafficher uniquement les prépas interne B1 et B2. Ne pas réactiver le reste.
  await prisma.pricing.updateMany({
    where: { code: { in: ['PREP_B1_INT', 'PREP_B2_INT'] } },
    data: { isActive: true },
  });

  console.log("Pricing Seeding Complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
