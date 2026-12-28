import { getCourseFormStatus, getCourseOffers } from "@/lib/course-offers";
import { LOCATIONS, CONTACT, ONLINE } from "@/lib/site-content";
import CourseInscriptionForm from "@/components/inscription/CourseInscriptionForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inscription aux cours | Spass Mit Deutsch Bénin" };

export default async function CourseInscriptionPage({ searchParams }) {
  const [{ offers }, status] = await Promise.all([getCourseOffers(), getCourseFormStatus()]);
  const cities = [...new Set(LOCATIONS.map((l) => l.city))];
  const requested = String(searchParams?.offre || "").toUpperCase();
  const found = offers.find((o) => o.key === requested);
  const initialOffer = found?.key || "";
  // Par défaut on ouvre sur les cours en ligne (rentrée en cours), sauf offre présentiel demandée
  // ou ?mode=presentiel.
  const wantsPresentiel = String(searchParams?.mode || "").toLowerCase() === "presentiel";
  const initialMode = found ? (found.kind === "online" ? "EN_LIGNE" : "PRESENTIEL") : wantsPresentiel ? "PRESENTIEL" : "EN_LIGNE";
  return (
    <CourseInscriptionForm
      offers={offers}
      cities={cities}
      initialOffer={initialOffer}
      initialMode={initialMode}
      online={{ start: ONLINE.start, startShort: ONLINE.startShort, notice: ONLINE.notice }}
      phones={[CONTACT.secretariat]}
      open={status.open}
      closedMessage={status.message}
      phone={CONTACT.phones[0]}
      logo="/logo.png"
    />
  );
}
