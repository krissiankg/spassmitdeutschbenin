import { jsPDF } from "jspdf";
import { formatFcfa } from "./inscription-pricing";

function drawSummary(doc, summary, pageWidth) {
  const margin = 16;
  let y = 20;
  const line = (text, opts = {}) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    const { size = 10, bold = false, color = [0, 0, 0], x = margin } = opts;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.text(String(text || ""), x, y);
    y += opts.gap ?? 6;
  };

  doc.setFillColor(0, 51, 102);
  doc.rect(0, 0, pageWidth, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Récapitulatif d'inscription", pageWidth / 2, 12, { align: "center" });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Spass mit Deutsch Benin — À régler à la caisse", pageWidth / 2, 20, { align: "center" });
  y = 38;

  line("Candidat", { bold: true, size: 12, color: [0, 51, 102], gap: 8 });
  line(`Nom : ${summary.lastName || ""} ${summary.firstName || ""}`);
  line(`Email : ${summary.email || "—"}`);
  line(`Téléphone : ${summary.phone || "—"}`);
  line(`Type : ${summary.formType === "OSD" ? "Examen ÖSD" : "Cours / préinscription"}`);
  line(`Session : ${summary.sessionTitle || "—"}`, { gap: 10 });

  (summary.dossiers || []).forEach((d, idx) => {
    line(`Dossier ${idx + 1} — Niveau ${d.level}`, { bold: true, size: 11, color: [0, 51, 102], gap: 7 });
    line(`N° dossier : ${d.candidateNumber || "—"}`);
    line(d.isComplet ? "Formule : Examen complet" : "Formule : Épreuves au choix", { gap: 5 });

    if ((d.modules || []).length) {
      line("Épreuves :", { bold: true, gap: 5 });
      d.modules.forEach((m) => {
        line(`• ${m.label} — ${formatFcfa(m.price)}`, { gap: 5 });
      });
    }
    if ((d.prepCourses || []).length) {
      line("Cours préparatoires :", { bold: true, gap: 5 });
      d.prepCourses.forEach((p) => {
        line(`• ${p.label} — ${formatFcfa(p.price)}`, { gap: 5 });
      });
    }
    line(`Sous-total : ${formatFcfa(d.totalAmount)}`, { bold: true, gap: 10 });
  });

  if (y > 250) {
    doc.addPage();
    y = 20;
  }

  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;
  line("Montant à payer à la caisse", { bold: true, size: 12, color: [0, 51, 102], gap: 8 });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(180, 120, 0);
  doc.text(formatFcfa(summary.totalAmount), margin, y);
  y += 12;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80);
  doc.text(
    "Aucun paiement en ligne. Présentez ce récapitulatif au secrétariat pour régler et valider votre dossier.",
    margin,
    y,
    { maxWidth: pageWidth - margin * 2 }
  );
  y += 14;
  doc.setFontSize(8);
  doc.setTextColor(140);
  doc.text(`Émis le ${new Date().toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ")}`, margin, y);
}

/** Construit le document jsPDF (partagé client/serveur). */
export function buildInscriptionSummaryDoc(summary) {
  const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
  drawSummary(doc, summary, 210);
  return doc;
}

/** Téléchargement navigateur. */
export function downloadInscriptionSummaryPdf(summary) {
  const doc = buildInscriptionSummaryDoc(summary);
  const name = `Inscription_${(summary.lastName || "SMD").replace(/\s+/g, "_")}_${Date.now()}.pdf`;
  doc.save(name);
}

/** Buffer Node pour email (API route uniquement). */
export async function generateInscriptionSummaryBuffer(summary) {
  const doc = buildInscriptionSummaryDoc(summary);
  const arrayBuffer = doc.output("arraybuffer");
  const { Buffer } = await import("buffer");
  return Buffer.from(arrayBuffer);
}
