import { redirect } from "next/navigation";

// L'ancien formulaire « simple » est remplacé par l'inscription aux cours.
export default function InscriptionSimplePage() {
  redirect("/inscription/cours");
}
