/**
 * Destinataires équipe du PDF récapitulatif d'inscription.
 * Surcharge possible via INSCRIPTION_PDF_TEAM_EMAILS (liste séparée par des virgules).
 */
export const DEFAULT_INSCRIPTION_PDF_TEAM_EMAILS = [
  "necsima@yahoo.fr",
  "c37694387@gmail.com",
  "pdf@spassmitdeutschbenin.com",
];

export function getInscriptionPdfTeamEmails() {
  const raw = process.env.INSCRIPTION_PDF_TEAM_EMAILS;
  if (raw && String(raw).trim()) {
    return String(raw)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [...DEFAULT_INSCRIPTION_PDF_TEAM_EMAILS];
}
