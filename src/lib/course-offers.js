import prisma from "@/lib/prisma";
import { LEVELS, PACKS } from "@/lib/site-content";

// Offres de cours affichées sur le site et dans le formulaire d'inscription aux cours.
// Source : Admin > Cours (table Course). Tant qu'aucun cours n'y est créé, on utilise
// les tarifs du site (src/lib/site-content.js).

const LEVEL_CODES = LEVELS.map((l) => l.code);

const slug = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "");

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
  ];
}

export async function getCourseOffers() {
  try {
    const courses = await prisma.course.findMany({ where: { isActive: true }, orderBy: [{ level: "asc" }, { price: "asc" }] });
    if (!courses.length) return { offers: defaultOffers(), fromAdmin: false };
    const offers = courses.map((c) => {
      const isLevel = LEVEL_CODES.includes(String(c.level).toUpperCase()) && !/pack/i.test(c.name);
      return {
        key: isLevel ? String(c.level).toUpperCase() : slug(c.name),
        courseId: c.id,
        kind: isLevel ? "level" : "pack",
        level: String(c.level).toUpperCase(),
        name: c.name,
        price: c.price,
        duration: c.duration,
      };
    });
    // Un seul cours « niveau » par code : on garde le premier (le moins cher).
    const seen = new Set();
    return {
      offers: offers.filter((o) => (o.kind === "pack" ? true : !seen.has(o.key) && seen.add(o.key))),
      fromAdmin: true,
    };
  } catch (e) {
    console.error("getCourseOffers:", e);
    return { offers: defaultOffers(), fromAdmin: false };
  }
}

/** Prix d'un niveau ou d'un pack du site, d'après les offres (Admin > Cours ou valeurs du site). */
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
