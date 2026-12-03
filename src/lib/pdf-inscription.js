import { jsPDF } from "jspdf";
import { formatFcfa } from "./inscription-pricing";

const NAVY = [0, 51, 102];
const GOLD = [212, 175, 55];
const INK = [30, 41, 59];
const MUTED = [100, 116, 139];

function paintHeader(doc, pageWidth) {
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageWidth, 32, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 32, pageWidth, 2.2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Récapitulatif d'inscription", pageWidth / 2, 14, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GOLD);
  doc.text("Spass mit Deutsch Benin  ·  À régler à la caisse", pageWidth / 2, 23, { align: "center" });
}

function formulaLabel(dossier) {
  const hasExam = (dossier.modules || []).length > 0;
  const hasPrep = (dossier.prepCourses || []).length > 0;
  if (hasExam && dossier.isComplet) return "Examen complet";
  if (hasExam) return "Épreuves au choix";
  if (hasPrep) return "Cours préparatoire seul";
  return "Dossier";
}

function drawSummary(doc, summary, pageWidth) {
  const margin = 14;
  const inner = pageWidth - margin * 2;
  let y = 0;

  const ensure = (height) => {
    if (y + height <= 282) return;
    doc.addPage();
    paintHeader(doc, pageWidth);
    y = 42;
  };

  const row = (label, value, yy, x, width) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(label, x, yy);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    const lines = doc.splitTextToSize(String(value || "—"), width);
    doc.text(lines, x, yy + 5);
    return 5 + lines.length * 4.4;
  };

  paintHeader(doc, pageWidth);
  y = 42;

  const identityH = 38;
  ensure(identityH + 4);
  doc.setFillColor(244, 247, 251);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, inner, identityH, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  doc.text("CANDIDAT", margin + 5, y + 7);
  const col = (inner - 12) / 2;
  row("Nom", `${summary.lastName || ""} ${summary.firstName || ""}`.trim(), y + 12, margin + 5, col);
  row("Email", summary.email, y + 12, margin + 8 + col, col);
  row("Téléphone", summary.phone, y + 24, margin + 5, col);
  row("Session", summary.sessionTitle, y + 24, margin + 8 + col, col);
  y += identityH + 6;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text(summary.formType === "OSD" ? "Examen ÖSD" : "Cours / préinscription", margin, y);
  y += 6;

  (summary.dossiers || []).forEach((d, idx) => {
    const lines = [
      ...(d.modules || []).map((m) => ({ group: "Épreuves", label: m.label, price: m.price })),
      ...(d.prepCourses || []).map((p) => ({ group: "Cours préparatoire", label: p.label, price: p.price })),
    ];
    const groups = new Set(lines.map((item) => item.group)).size;
    const cardH = 20 + groups * 5 + Math.max(lines.length, 1) * 6 + 12;
    ensure(cardH + 4);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, inner, cardH, 2, 2, "FD");
    doc.setFillColor(...GOLD);
    doc.rect(margin, y, 1.6, cardH, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...NAVY);
    doc.text(`Niveau ${d.level || "—"}`, margin + 6, y + 8);
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(d.candidateNumber || "—", pageWidth - margin - 6, y + 8, { align: "right" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(120, 80, 0);
    doc.text(`${formulaLabel(d)}   ·   Dossier ${idx + 1}`, margin + 6, y + 14);

    let ly = y + 22;
    let lastGroup = "";
    lines.forEach((item) => {
      if (item.group !== lastGroup) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(...MUTED);
        doc.text(item.group.toUpperCase(), margin + 6, ly);
        ly += 5;
        lastGroup = item.group;
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(...INK);
      doc.text(String(item.label || ""), margin + 6, ly);
      doc.setFont("helvetica", "bold");
      doc.text(formatFcfa(item.price), pageWidth - margin - 6, ly, { align: "right" });
      ly += 6;
    });

    doc.setDrawColor(226, 232, 240);
    doc.line(margin + 6, y + cardH - 8, pageWidth - margin - 6, y + cardH - 8);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...NAVY);
    doc.text("Sous-total", margin + 6, y + cardH - 3.5);
    doc.text(formatFcfa(d.totalAmount), pageWidth - margin - 6, y + cardH - 3.5, { align: "right" });
    y += cardH + 5;
  });

  ensure(32);
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(...GOLD);
  doc.roundedRect(margin, y, inner, 24, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(120, 80, 0);
  doc.text("MONTANT À PAYER À LA CAISSE", margin + 6, y + 8);
  doc.setFontSize(18);
  doc.text(formatFcfa(summary.totalAmount), pageWidth - margin - 6, y + 16, { align: "right" });
  y += 30;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  const note = doc.splitTextToSize(
    "Aucun paiement en ligne. Présentez ce récapitulatif au secrétariat pour régler et valider le dossier.",
    inner
  );
  doc.text(note, margin, y);
  y += note.length * 4 + 4;
  const issued = new Date().toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ");
  doc.text(`Émis le ${issued}`, margin, y);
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
