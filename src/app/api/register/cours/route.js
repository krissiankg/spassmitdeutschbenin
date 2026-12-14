import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCourseFormStatus, getCourseOffers } from "@/lib/course-offers";
import { LOCATIONS, ONLINE } from "@/lib/site-content";

export const maxDuration = 60;

const CITIES = [...new Set(LOCATIONS.map((l) => l.city))];
const clean = (v, max = 120) => String(v ?? "").trim().slice(0, max);

/** Inscription à un cours (site vitrine) : un dossier « SIMPLE » sans session d'examen. */
export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "Requête invalide" }, { status: 400 });

    const firstName = clean(body.firstName, 80);
    const lastName = clean(body.lastName, 80);
    const phone = clean(body.phone, 40);
    const email = clean(body.email, 120).toLowerCase() || null;
    const gender = ["M", "F"].includes(body.gender) ? body.gender : null;
    const dateOfBirth = body.dateOfBirth ? new Date(body.dateOfBirth) : null;
    const city = clean(body.city, 60);
    const startPeriod = clean(body.startPeriod, 60);
    const message = clean(body.message, 1000);
    const offerKey = clean(body.offer, 60);

    if (!firstName || !lastName || !phone || !offerKey || !city) {
      return NextResponse.json({ error: "Merci de remplir les champs obligatoires." }, { status: 400 });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Adresse e-mail invalide." }, { status: 400 });
    }
    if (dateOfBirth && Number.isNaN(dateOfBirth.getTime())) {
      return NextResponse.json({ error: "Date de naissance invalide." }, { status: 400 });
    }

    const status = await getCourseFormStatus();
    if (!status.open) {
      return NextResponse.json({ error: status.message || "Les inscriptions aux cours sont fermées pour le moment." }, { status: 403 });
    }

    const { offers } = await getCourseOffers();
    const offer = offers.find((o) => o.key === offerKey);
    if (!offer) return NextResponse.json({ error: "Formation inconnue." }, { status: 400 });
    const online = offer.kind === "online";
    // Présentiel : un de nos centres. En ligne : ville de résidence libre.
    if (!online && !CITIES.includes(city)) {
      return NextResponse.json({ error: "Ville inconnue." }, { status: 400 });
    }
    const center = online ? "En ligne" : city;
    const start = online ? `Rentrée le ${ONLINE.start}` : startPeriod;

    // Double clic ou nouvel envoi : même téléphone, même formation, dans les 30 dernières minutes.
    const recent = await prisma.candidate.findFirst({
      where: {
        formType: "SIMPLE",
        phone,
        lastName: { equals: lastName, mode: "insensitive" },
        createdAt: { gte: new Date(Date.now() - 30 * 60 * 1000) },
        customData: { path: ["offerKey"], equals: offer.key },
      },
    });
    if (recent) {
      return NextResponse.json({ success: true, duplicate: true, candidateNumber: recent.candidateNumber, offer: offer.name, offerKey: offer.key, level: offer.level, mode: offer.kind === "online" ? "EN_LIGNE" : "PRESENTIEL", price: offer.price });
    }

    const bcrypt = await import("bcryptjs");
    const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ", lower = "abcdefghjkmnpqrstuvwxyz", digits = "23456789";
    const all = upper + lower + digits + "@#!";
    const pick = (s) => s[Math.floor(Math.random() * s.length)];
    let pwd = pick(upper) + pick(lower) + pick(digits) + pick("@#!");
    for (let i = 0; i < 5; i++) pwd += pick(all);
    const lmsPasswordClear = pwd.split("").sort(() => Math.random() - 0.5).join("");
    const lmsPassword = await bcrypt.default.hash(lmsPasswordClear, 10);

    const readLastNumber = async () => {
      const last = await prisma.candidate.findFirst({
        where: { candidateNumber: { startsWith: "SMD-" } },
        orderBy: { candidateNumber: "desc" },
        select: { candidateNumber: true },
      });
      const m = last?.candidateNumber?.match(/SMD-(\d+)/);
      return m ? parseInt(m[1], 10) : 0;
    };

    let lastNumber = await readLastNumber();
    let candidate = null;
    for (let attempt = 0; attempt < 6 && !candidate; attempt += 1) {
      try {
        candidate = await prisma.candidate.create({
          data: {
            firstName, lastName, gender, phone, email, dateOfBirth,
            level: offer.level,
            center,
            candidateNumber: `SMD-${String(lastNumber + 1).padStart(6, "0")}`,
            consultationCode: Math.random().toString(36).substring(2, 8).toUpperCase().padEnd(6, "X"),
            status: "PENDING",
            formType: "SIMPLE",
            chosenModules: [],
            prepCourses: [],
            totalAmount: offer.price,
            lmsPassword,
            customData: {
              source: "site-inscription-cours",
              offerKey: offer.key,
              formation: offer.name,
              mode: online ? "EN_LIGNE" : "PRESENTIEL",
              ville: online ? null : city,
              villeResidence: online ? city : null,
              debutSouhaite: start || null,
              message: message || null,
            },
            ...(offer.courseId ? { enrollments: { create: { courseId: offer.courseId, status: "PENDING" } } } : {}),
          },
        });
      } catch (e) {
        if (e?.code !== "P2002" || attempt === 5) throw e;
        lastNumber = Math.max(lastNumber + 1, await readLastNumber());
      }
    }

    const { sendRegistrationEmail, sendAdminNotificationEmail } = await import("@/lib/email");
    const tasks = [
      import("@/lib/notifications")
        .then(({ createAdminNotification }) => createAdminNotification({
          title: "Nouvelle inscription à un cours",
          message: `${firstName} ${lastName} (${phone}) s'est inscrit(e) : ${offer.name}, ${online ? `en ligne (${city})` : city}.`,
          type: "SUCCESS",
        }))
        .catch((e) => console.error("Notification inscription cours:", e)),
      sendAdminNotificationEmail({ firstName, lastName, email, phone, formType: "SIMPLE", sessionId: null }, [`${offer.name} — ${online ? `en ligne, ${city}` : city}`], [])
        .catch((e) => console.error("E-mail admin inscription cours:", e)),
    ];
    if (email) {
      tasks.push(sendRegistrationEmail({ ...candidate, formType: "SIMPLE" }, lmsPasswordClear).catch((e) => console.error("E-mail inscription cours:", e)));
    }
    await Promise.allSettled(tasks);

    return NextResponse.json({ success: true, candidateNumber: candidate.candidateNumber, offer: offer.name, offerKey: offer.key, level: offer.level, mode: online ? "EN_LIGNE" : "PRESENTIEL", price: offer.price });
  } catch (err) {
    console.error("Erreur inscription cours:", err);
    return NextResponse.json({ error: "Erreur lors de l'inscription. Merci de réessayer ou de nous appeler." }, { status: 500 });
  }
}
