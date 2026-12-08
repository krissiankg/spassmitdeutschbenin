import { getCourseFormStatus, getCourseOffers } from "@/lib/course-offers";
import { LOCATIONS, CONTACT } from "@/lib/site-content";
import CourseInscriptionForm from "@/components/inscription/CourseInscriptionForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inscription aux cours | Spass Mit Deutsch Bénin" };

export default async function CourseInscriptionPage({ searchParams }) {
  const [{ offers }, status] = await Promise.all([getCourseOffers(), getCourseFormStatus()]);
  const cities = [...new Set(LOCATIONS.map((l) => l.city))];
  const requested = String(searchParams?.offre || "").toUpperCase();
  const initialOffer = offers.find((o) => o.key === requested)?.key || "";
  return (
    <CourseInscriptionForm
      offers={offers}
      cities={cities}
      initialOffer={initialOffer}
      open={status.open}
      closedMessage={status.message}
      phone={CONTACT.phones[0]}
      logo="/logo.png"
    />
  );
}
