import prisma from "@/lib/prisma";
import { LEVELS, ONLINE, PACKS } from "@/lib/site-content";

// Offres de cours affichées sur le site et dans le formulaire d'inscription aux cours.
// Source : src/lib/site-content.js (LEVELS et PACKS).

function defaultOffers() {
  return [
    ...LEVELS.map((l) => ({
      key: l.code,
      courseId: null,
      kind: "level",
      level: l.code,
      name: `Cours d'allemand ${l.code}`,
      price: l.price,
      duration: `${l.months} mois · ${l.units} unités`,
    })),
    ...PACKS.map((p) => ({
      key: p.key,
      courseId: null,
      kind: "pack",
      level: p.name.match(/A1|A2|B1|B2|C1/)?.[0] || "A1",
      name: p.name,
      price: p.price,
      duration: p.highlight,
    })),
    ...ONLINE.levels.map((o) => {
      return {
        key: `EN_LIGNE_${o.code}`,
        courseId: null,
        kind: "online",
        mode: "EN_LIGNE",
        level: o.code,
        name: `Cours d'allemand en ligne ${o.code}`,
        price: o.price,
        // Durée du présentiel non reprise : le rythme en ligne est précisé par le secrétariat.
        duration: `En ligne · rentrée le ${ONLINE.startShort}`,
      };
    }),
  ];
}

export async function getCourseOffers() {
  // Les tarifs des cours sont ceux du site (115 000 FCFA pour A1, etc.).
  // Admin > Cours contient des cours de test et d'autres tarifs : on ne s'en sert pas ici.
  return { offers: defaultOffers(), fromAdmin: false };
}

/** Prix d'un niveau ou d'un pack du site, d'après les offres . */
export function priceFor(offers, key) {
  return offers.find((o) => o.key === key)?.price ?? null;
}

/** Inscriptions ÖSD : ouvertes seulement quand l'admin a activé le formulaire et une session. */
export async function getOsdStatus() {
  try {
    const settings = await prisma.formSettings.findUnique({ where: { id: "global" } });
    if (!settings || !settings.isOpen || !settings.osdFormActive || !settings.activeSessions?.length) {
      return { open: false, sessions: [] };
    }
    const sessions = await prisma.session.findMany({
      where: { id: { in: settings.activeSessions } },
      select: { title: true, date: true },
      orderBy: { date: "asc" },
    });
    return { open: sessions.length > 0, sessions };
  } catch {
    return { open: false, sessions: [] };
  }
}

/** Formulaire cours : fermé si l'admin a fermé les inscriptions ou désactivé le formulaire cours. */
export async function getCourseFormStatus() {
  try {
    const settings = await prisma.formSettings.findUnique({ where: { id: "global" } });
    if (!settings) return { open: true, message: "" };
    if (!settings.isOpen) return { open: false, message: settings.closingMessage || "" };
    if (settings.simpleFormActive === false) return { open: false, message: "" };
    return { open: true, message: "" };
  } catch {
    return { open: true, message: "" };
  }
}
