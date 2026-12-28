import { jsPDF } from "jspdf";
import { formatFcfa } from "./inscription-pricing";

const NAVY = [0, 51, 102];
const NAVY_SOFT = [232, 239, 247];
const GOLD = [212, 175, 55];
const GOLD_DARK = [133, 100, 4];
const GOLD_SOFT = [255, 248, 225];
const INK = [30, 41, 59];
const MUTED = [100, 116, 139];
const LINE = [226, 232, 240];
const PANEL = [248, 250, 252];

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 16;
const INNER = PAGE_W - MARGIN * 2;
const CONTENT_BOTTOM = PAGE_H - 22;

const CENTER = {
  name: "Spass mit Deutsch Benin",
  tagline: "Centre de formation en allemand · Centre d'examens ÖSD",
  contact: "Cotonou, Bénin  ·  +229 01 96 64 19 61  ·  +229 01 96 81 94 92",
  web: "www.spassmitdeutschbenin.com",
};

/** Heure du Bénin, même si le serveur (Vercel) tourne en UTC. */
function formatIssued(date = new Date()) {
  const opts = { timeZone: "Africa/Porto-Novo" };
  const day = date.toLocaleDateString("fr-FR", { ...opts, day: "2-digit", month: "2-digit", year: "numeric" });
  const time = date.toLocaleTimeString("fr-FR", { ...opts, hour: "2-digit", minute: "2-digit" });
  return `${day} à ${time}`.replace(/[  ]/g, " ");
}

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
  if (dossier.formula) return dossier.formula;
  const hasExam = (dossier.modules || []).length > 0;
  const hasPrep = (dossier.prepCourses || []).length > 0;
  if (hasExam && dossier.isComplet) return hasPrep ? "Examen complet + cours préparatoire" : "Examen complet";
  if (hasExam) return hasPrep ? "Épreuves au choix + cours préparatoire" : "Épreuves au choix";
  if (hasPrep) return "Cours préparatoire seul";
  return "Dossier";
}

function setText(doc, { size = 9, style = "normal", color = INK } = {}) {
  doc.setFont("helvetica", style);
  doc.setFontSize(size);
  doc.setTextColor(...color);
}

/** Pastille arrondie avec texte centré. Retourne sa largeur. */
function pill(doc, text, x, y, { fill, color, size = 7, padX = 3, h = 5.6, align = "left" }) {
  setText(doc, { size, style: "bold", color });
  const w = doc.getTextWidth(text) + padX * 2;
  const left = align === "right" ? x - w : x;
  doc.setFillColor(...fill);
  doc.roundedRect(left, y, w, h, h / 2, h / 2, "F");
  doc.text(text, left + w / 2, y + h / 2 + size * 0.13, { align: "center" });
  return w;
}

function drawHeader(doc, summary, logo) {
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, 4, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 4, PAGE_W, 1, "F");

  const top = 12;
  const logoSize = 24;
  let textX = MARGIN;
  if (logo) {
    doc.addImage(logo, "PNG", MARGIN, top - 2, logoSize, logoSize);
    textX = MARGIN + logoSize + 4;
  }

  setText(doc, { size: 14, style: "bold", color: NAVY });
  doc.text(CENTER.name, textX, top + 5);
  setText(doc, { size: 8, color: MUTED });
  doc.text(CENTER.tagline, textX, top + 10.5);
  setText(doc, { size: 7.5, color: MUTED });
  doc.text(CENTER.contact, textX, top + 15);
  doc.text(CENTER.web, textX, top + 19);

  const right = PAGE_W - MARGIN;
  const ref = (summary.dossiers || []).map((d) => d.candidateNumber).filter(Boolean);
  setText(doc, { size: 7, style: "bold", color: GOLD_DARK });
  doc.text("RÉCAPITULATIF D'INSCRIPTION", right, top + 5, { align: "right" });
  setText(doc, { size: 11, style: "bold", color: INK });
  doc.text(ref[0] ? `N° ${ref[0]}` : "N° —", right, top + 10.5, { align: "right" });
  setText(doc, { size: 7.5, color: MUTED });
  doc.text(`Émis le ${formatIssued()}`, right, top + 15, { align: "right" });

  let y = top + logoSize + 3;
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, y, right, y);
  return y + 6;
}

function drawIdentity(doc, summary, y) {
  const kind = summary.kindLabel || (summary.formType === "OSD" ? "Examen ÖSD" : "Cours / préinscription");
  let x = MARGIN;
  x += pill(doc, "EN ATTENTE DE PAIEMENT", x, y, { fill: GOLD_SOFT, color: GOLD_DARK }) + 2;
  pill(doc, kind.toUpperCase(), x, y, { fill: NAVY_SOFT, color: NAVY });
  y += 10;

  const gap = 6;
  const cardW = (INNER - gap) / 2;
  const cards = [
    {
      title: "Candidat",
      rows: [
        ["Nom", summary.lastName],
        ["Prénom(s)", summary.firstName],
        ["Téléphone", summary.phone],
        ["Email", summary.email],
      ],
    },
    {
      title: "Inscription",
      rows: [
        ["Session", summary.sessionTitle],
        ["Niveau(x)", (summary.dossiers || []).map((d) => d.level).filter(Boolean).join(", ")],
        ["N° de dossier", (summary.dossiers || []).map((d) => d.candidateNumber).filter(Boolean).join(", ")],
        ["Type", kind],
        ...(summary.learnerLabel ? [["Statut", summary.learnerLabel]] : []),
      ],
    },
  ];
  const rowH = 6.4;
  const valueW = cardW - 34;
  setText(doc, { size: 8.5, style: "bold" });
  const laidOut = cards.map((card) =>
    card.rows.map(([label, value]) => {
      const text = String(value ?? "").trim() || "—";
      const lines = doc.splitTextToSize(text, valueW);
      return { label, lines, h: rowH + (lines.length - 1) * 3.8 };
    })
  );
  const cardH = 12 + Math.max(...laidOut.map((rows) => rows.reduce((sum, row) => sum + row.h, 0)));

  cards.forEach((card, index) => {
    const cx = MARGIN + index * (cardW + gap);
    doc.setFillColor(...PANEL);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.3);
    doc.roundedRect(cx, y, cardW, cardH, 2, 2, "FD");
    doc.setFillColor(...NAVY);
    doc.rect(cx, y + 3, 1.2, 5, "F");
    setText(doc, { size: 8, style: "bold", color: NAVY });
    doc.text(card.title.toUpperCase(), cx + 5, y + 7);

    let ry = y + 14;
    laidOut[index].forEach((row) => {
      setText(doc, { size: 7.5, color: MUTED });
      doc.text(row.label, cx + 5, ry);
      setText(doc, { size: 8.5, style: "bold", color: INK });
      doc.text(row.lines, cx + 29, ry, { lineHeightFactor: 1.25 });
      ry += row.h;
    });
  });

  return y + cardH + 8;
}

function drawLines(doc, summary, y, startPage) {
  const cols = [
    { title: "Désignation", w: 108 },
    { title: "Type", w: 36 },
    { title: "Montant", w: INNER - 144, align: "right" },
  ];
  const colX = [];
  cols.reduce((x, col) => { colX.push(x); return x + col.w; }, MARGIN);

  const tableHead = () => {
    doc.setFillColor(...NAVY);
    doc.roundedRect(MARGIN, y, INNER, 8, 1.5, 1.5, "F");
    setText(doc, { size: 7.5, style: "bold", color: [255, 255, 255] });
    cols.forEach((col, i) => {
      const tx = col.align === "right" ? colX[i] + col.w - 3 : colX[i] + 3;
      doc.text(col.title.toUpperCase(), tx, y + 5.2, { align: col.align || "left" });
    });
    y += 8;
  };

  const ensure = (height) => {
    if (y + height <= CONTENT_BOTTOM) return;
    doc.addPage();
    startPage(doc);
    y = 16;
    setText(doc, { size: 8, style: "bold", color: NAVY });
    doc.text("Récapitulatif d'inscription (suite)", MARGIN, y);
    y += 4;
    tableHead();
  };

  setText(doc, { size: 10, style: "bold", color: NAVY });
  doc.text("Détail des frais", MARGIN, y);
  y += 3;
  tableHead();

  (summary.dossiers || []).forEach((dossier) => {
    const items = [
      ...(dossier.modules || []).map((item) => ({ type: "Épreuve", ...item })),
      ...(dossier.prepCourses || []).map((item) => ({ ...item, type: "Cours prépa." })),
    ];

    ensure(9 + 8);
    doc.setFillColor(...NAVY_SOFT);
    doc.rect(MARGIN, y, INNER, 9, "F");
    const w = pill(doc, dossier.level || "—", MARGIN + 3, y + 1.7, { fill: NAVY, color: [255, 255, 255], size: 7.5, h: 5.6 });
    setText(doc, { size: 8, style: "bold", color: NAVY });
    doc.text(dossier.candidateNumber || "—", MARGIN + 3 + w + 3, y + 5.8);
    setText(doc, { size: 8, color: NAVY });
    doc.text(formulaLabel(dossier), MARGIN + INNER - 3, y + 5.8, { align: "right" });
    y += 9;

    items.forEach((item, index) => {
      const price = Number(item.price || 0);
      setText(doc, { size: 9 });
      const label = doc.splitTextToSize(String(item.label || "—"), cols[0].w - 6);
      const height = Math.max(8, label.length * 4 + 4);
      ensure(height);
      if (index % 2 === 1) {
        doc.setFillColor(...PANEL);
        doc.rect(MARGIN, y, INNER, height, "F");
      }
      setText(doc, { size: 9, color: INK });
      doc.text(label, colX[0] + 3, y + 5.2);
      setText(doc, { size: 8, color: MUTED });
      doc.text(item.type, colX[1] + 3, y + 5.2);
      setText(doc, { size: 9, color: INK });
      doc.text((item.type === "Cours prépa." && !price ? "Gratuit" : formatFcfa(price)), colX[2] + cols[2].w - 3, y + 5.2, { align: "right" });
      y += height;
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.2);
      doc.line(MARGIN, y, MARGIN + INNER, y);
    });

    ensure(8);
    setText(doc, { size: 8, style: "bold", color: GOLD_DARK });
    doc.text(`Sous-total ${dossier.level || ""}`.trim(), colX[1] + 3, y + 5.4);
    doc.text(formatFcfa(dossier.totalAmount), colX[2] + cols[2].w - 3, y + 5.4, { align: "right" });
    y += 10;
  });

  const totalH = 16;
  ensure(totalH + 4);
  doc.setFillColor(...NAVY);
  doc.roundedRect(MARGIN, y, INNER, totalH, 2, 2, "F");
  doc.setFillColor(...GOLD);
  doc.rect(MARGIN, y + 3, 1.4, totalH - 6, "F");
  setText(doc, { size: 7.5, color: [203, 213, 225] });
  doc.text("MONTANT TOTAL À RÉGLER À LA CAISSE", MARGIN + 6, y + 6.5);
  setText(doc, { size: 8, color: [255, 255, 255] });
  const count = (summary.dossiers || []).length;
  doc.text(`${count} dossier${count > 1 ? "s" : ""}  ·  aucun paiement en ligne`, MARGIN + 6, y + 11.5);
  setText(doc, { size: 17, style: "bold", color: GOLD });
  doc.text(formatFcfa(summary.totalAmount), MARGIN + INNER - 5, y + 10.4, { align: "right" });
  return y + totalH + 8;
}

/** Encadré d'information (ex. cours en ligne : se rapprocher du secrétariat). */
function drawNotice(doc, notice, y, startPage) {
  if (!notice?.text) return y;
  setText(doc, { size: 8.5 });
  const lines = doc.splitTextToSize(notice.text, INNER - 14);
  const h = 12 + lines.length * 4.2;
  if (y + h > CONTENT_BOTTOM) {
    doc.addPage();
    startPage(doc);
    y = 16;
  }
  doc.setFillColor(...GOLD_SOFT);
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.4);
  doc.roundedRect(MARGIN, y, INNER, h, 2, 2, "FD");
  doc.setFillColor(...GOLD);
  doc.rect(MARGIN, y + 3, 1.4, h - 6, "F");
  setText(doc, { size: 8, style: "bold", color: GOLD_DARK });
  doc.text(String(notice.title || "À NOTER").toUpperCase(), MARGIN + 6, y + 6.5);
  setText(doc, { size: 8.5, color: INK });
  doc.text(lines, MARGIN + 6, y + 11.5, { lineHeightFactor: 1.3 });
  return y + h + 6;
}

function drawNextSteps(doc, y, startPage, customSteps) {
  const blockH = 40;
  if (y + blockH > CONTENT_BOTTOM) {
    doc.addPage();
    startPage(doc);
    y = 16;
  }

  const gap = 6;
  const leftW = 104;
  const rightW = INNER - leftW - gap;

  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.3);
  doc.setFillColor(...PANEL);
  doc.roundedRect(MARGIN, y, leftW, blockH, 2, 2, "FD");
  setText(doc, { size: 8, style: "bold", color: NAVY });
  doc.text("PROCHAINES ÉTAPES", MARGIN + 5, y + 7);
  const steps = customSteps || [
    "Présentez ce document au secrétariat (imprimé ou sur votre téléphone).",
    "Réglez le montant total à la caisse du centre.",
    "Conservez le reçu officiel qui vous sera remis : il confirme votre inscription.",
  ];
  let sy = y + 13;
  steps.forEach((step, i) => {
    doc.setFillColor(...NAVY);
    doc.circle(MARGIN + 7.2, sy - 1.2, 2.3, "F");
    setText(doc, { size: 7, style: "bold", color: [255, 255, 255] });
    doc.text(String(i + 1), MARGIN + 7.2, sy - 0.1, { align: "center" });
    setText(doc, { size: 8, color: INK });
    const lines = doc.splitTextToSize(step, leftW - 18);
    doc.text(lines, MARGIN + 12, sy);
    sy += lines.length * 3.6 + 3.4;
  });

  const rx = MARGIN + leftW + gap;
  doc.setLineDashPattern([1.2, 1], 0);
  doc.setDrawColor(...MUTED);
  doc.roundedRect(rx, y, rightW, blockH, 2, 2, "S");
  doc.setLineDashPattern([], 0);
  setText(doc, { size: 7, style: "bold", color: MUTED });
  doc.text("RÉSERVÉ À L'ADMINISTRATION", rx + 4, y + 6);
  const fields = ["Montant versé", "Reçu n°", "Date", "Cachet et signature"];
  fields.forEach((label, i) => {
    const fy = y + 13 + i * 7.5;
    setText(doc, { size: 7, color: MUTED });
    doc.text(label, rx + 4, fy);
    doc.setDrawColor(...LINE);
    doc.line(rx + 28, fy + 0.6, rx + rightW - 4, fy + 0.6);
  });

  return y + blockH;
}

function drawFooters(doc) {
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p += 1) {
    doc.setPage(p);
    const fy = PAGE_H - 12;
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, fy - 4, PAGE_W - MARGIN, fy - 4);
    setText(doc, { size: 7, color: MUTED });
    doc.text(
      `${CENTER.name}  ·  Document généré automatiquement. Il ne vaut pas reçu de paiement.`,
      MARGIN,
      fy
    );
    doc.text(`Page ${p} / ${pages}`, PAGE_W - MARGIN, fy, { align: "right" });
  }
}

function drawSummary(doc, summary, logo) {
  const startPage = (d) => {
    d.setFillColor(...NAVY);
    d.rect(0, 0, PAGE_W, 4, "F");
    d.setFillColor(...GOLD);
    d.rect(0, 4, PAGE_W, 1, "F");
  };
  let y = drawHeader(doc, summary, logo);
  y = drawIdentity(doc, summary, y);
  y = drawLines(doc, summary, y, startPage);
  y = drawNotice(doc, summary.notice, y, startPage);
  drawNextSteps(doc, y, startPage, summary.nextSteps);
  drawFooters(doc);
}

/** Construit le document jsPDF (partagé client/serveur). */
export async function buildInscriptionSummaryDoc(summary) {
  const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
  doc.setProperties({
    title: `Récapitulatif d'inscription - ${summary.lastName || ""} ${summary.firstName || ""}`.trim(),
    author: CENTER.name,
    subject: "Récapitulatif d'inscription",
  });
  const logo = await loadLogoDataUrl();
  drawSummary(doc, summary, logo);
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
