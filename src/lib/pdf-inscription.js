import { jsPDF } from "jspdf";
import { formatFcfa } from "./inscription-pricing";

const NAVY = [0, 51, 102];
const GOLD = [212, 175, 55];
const INK = [30, 41, 59];
const MUTED = [100, 116, 139];
const LINE = [226, 232, 240];
const ZEBRA = [[255, 255, 255], [248, 250, 252]];

async function loadLogoDataUrl() {
  try {
    if (typeof window === "undefined") {
      const { readFile } = await import("fs/promises");
      const { join } = await import("path");
      const buf = await readFile(join(process.cwd(), "public", "logo-pdf.png"));
      return `data:image/png;base64,${buf.toString("base64")}`;
    }
    const res = await fetch("/logo-pdf.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error("Logo du récapitulatif indisponible:", error);
    return null;
  }
}

function formulaLabel(dossier) {
  const hasExam = (dossier.modules || []).length > 0;
  const hasPrep = (dossier.prepCourses || []).length > 0;
  if (hasExam && dossier.isComplet) return "Examen complet";
  if (hasExam) return "Épreuves au choix";
  if (hasPrep) return "Cours préparatoire seul";
  return "Dossier";
}

function drawSummary(doc, summary, pageWidth, logo) {
  const margin = 14;
  const inner = pageWidth - margin * 2;
  const cols = [
    { title: "Désignation", w: 92 },
    { title: "Niveau", w: 22 },
    { title: "Montant", w: 34, align: "right" },
    { title: "Cumul", w: 34, align: "right" },
  ];
  let y = 10;

  const paintTableHead = () => {
    let x = margin;
    doc.setFillColor(...NAVY);
    doc.rect(margin, y, inner, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    cols.forEach((col) => {
      const tx = col.align === "right" ? x + col.w - 2 : x + 2;
      doc.text(col.title, tx, y + 5.2, { align: col.align || "left" });
      x += col.w;
    });
    y += 8;
  };

  if (logo) {
    const size = 32;
    doc.addImage(logo, "PNG", (pageWidth - size) / 2, y, size, size);
    y += size + 3;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...NAVY);
  doc.text("Récapitulatif d'inscription", pageWidth / 2, y + 4, { align: "center" });
  y += 9;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(120, 90, 0);
  doc.text("Spass mit Deutsch Benin  ·  À régler à la caisse", pageWidth / 2, y, { align: "center" });
  y += 3;
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.8);
  doc.line(70, y, pageWidth - 70, y);
  y += 6;

  const boxH = 28;
  doc.setFillColor(244, 247, 251);
  doc.setDrawColor(...LINE);
  doc.roundedRect(margin, y, inner, boxH, 1.5, 1.5, "FD");
  const fields = [
    ["Candidat", `${summary.lastName || ""} ${summary.firstName || ""}`.trim() || "—"],
    ["Email", summary.email || "—"],
    ["Téléphone", summary.phone || "—"],
    ["Session", summary.sessionTitle || "—"],
  ];
  const half = inner / 2;
  fields.forEach((field, index) => {
    const x = margin + 4 + (index % 2) * half;
    const fy = y + 6 + Math.floor(index / 2) * 12;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    doc.text(field[0].toUpperCase(), x, fy);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...INK);
    const lines = doc.splitTextToSize(String(field[1]), half - 8);
    doc.text(lines[0], x, fy + 4.4);
  });
  y += boxH + 4;

  const kind = summary.formType === "OSD" ? "Examen ÖSD" : "Cours / préinscription";
  const issued = new Date().toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(`${kind}    ·    Émis le ${issued}`, margin, y);
  y += 5;
  paintTableHead();

  let running = 0;
  let stripe = 0;

  const ensure = (height) => {
    if (y + height <= 278) return;
    doc.addPage();
    y = 14;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...NAVY);
    doc.text("Récapitulatif d'inscription  ·  suite", margin, y);
    y += 4;
    paintTableHead();
  };

  (summary.dossiers || []).forEach((dossier) => {
    const items = [
      ...(dossier.modules || []).map((item) => ({ label: item.label, price: Number(item.price || 0) })),
      ...(dossier.prepCourses || []).map((item) => ({ label: item.label, price: Number(item.price || 0) })),
    ];
    ensure(7);
    doc.setFillColor(232, 239, 247);
    doc.rect(margin, y, inner, 7, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...NAVY);
    doc.text(
      `Niveau ${dossier.level || "—"}    ·    ${dossier.candidateNumber || "—"}    ·    ${formulaLabel(dossier)}`,
      margin + 2,
      y + 4.6
    );
    y += 7;

    items.forEach((item) => {
      running += item.price;
      const label = doc.splitTextToSize(String(item.label || "—"), cols[0].w - 4);
      const height = Math.max(8, label.length * 4 + 3.2);
      ensure(height);
      doc.setFillColor(...ZEBRA[stripe % 2]);
      doc.rect(margin, y, inner, height, "F");
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.15);
      doc.rect(margin, y, inner, height, "S");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(...INK);
      doc.text(label, margin + 2, y + 5);
      doc.text(String(dossier.level || "—"), margin + cols[0].w + 2, y + 5);
      doc.text(formatFcfa(item.price), margin + cols[0].w + cols[1].w + cols[2].w - 2, y + 5, { align: "right" });
      doc.setFont("helvetica", "bold");
      doc.text(formatFcfa(running), pageWidth - margin - 2, y + 5, { align: "right" });
      y += height;
      stripe += 1;
    });

    ensure(8);
    doc.setFillColor(255, 251, 235);
    doc.rect(margin, y, inner, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(110, 75, 0);
    doc.text(`Sous-total niveau ${dossier.level || "—"}`, margin + 2, y + 5.2);
    doc.text(formatFcfa(dossier.totalAmount), margin + cols[0].w + cols[1].w + cols[2].w - 2, y + 5.2, { align: "right" });
    y += 8;
  });

  ensure(16);
  y += 2;
  doc.setFillColor(...NAVY);
  doc.roundedRect(margin, y, inner, 14, 1.5, 1.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text("MONTANT À PAYER À LA CAISSE", margin + 4, y + 8.5);
  doc.setTextColor(...GOLD);
  doc.setFontSize(14);
  doc.text(formatFcfa(summary.totalAmount), pageWidth - margin - 4, y + 8.8, { align: "right" });
  y += 20;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  const note = doc.splitTextToSize(
    "Aucun paiement en ligne. Présentez ce document au secrétariat. Le tableau est le même pour chaque étudiant : les choix, le montant de chaque ligne, le cumul, puis le total à la caisse.",
    inner
  );
  doc.text(note, margin, y);
}

/** Construit le document jsPDF (partagé client/serveur). */
export async function buildInscriptionSummaryDoc(summary) {
  const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
  const logo = await loadLogoDataUrl();
  drawSummary(doc, summary, 210, logo);
  return doc;
}

/** Téléchargement navigateur. */
export async function downloadInscriptionSummaryPdf(summary) {
  const doc = await buildInscriptionSummaryDoc(summary);
  const name = `Inscription_${(summary.lastName || "SMD").replace(/\s+/g, "_")}_${Date.now()}.pdf`;
  doc.save(name);
}

/** Buffer Node pour email (API route uniquement). */
export async function generateInscriptionSummaryBuffer(summary) {
  const doc = await buildInscriptionSummaryDoc(summary);
  const arrayBuffer = doc.output("arraybuffer");
  const { Buffer } = await import("buffer");
  return Buffer.from(arrayBuffer);
}
