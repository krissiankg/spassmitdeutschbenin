import { redirect } from "next/navigation";

/** Alias historique — l'entrée publique est /inscription */
export default function RegisterRedirectPage() {
  redirect("/inscription");
}
