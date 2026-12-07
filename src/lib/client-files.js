"use client";

/**
 * Vercel refuse toute requête de plus de 4,5 Mo (erreur 413, page non JSON).
 * Les fichiers partent en base64 (+33 %), donc on garde une marge nette.
 */
export const MAX_REQUEST_BYTES = 4 * 1024 * 1024;
export const MAX_PDF_BYTES = 2.5 * 1024 * 1024;

const MAX_IMAGE_SIDE = 1800;
const COMPRESSIBLE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const JPEG_QUALITY = 0.8;

export function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error("Lecture du fichier impossible"));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image illisible"));
    img.src = src;
  });
}

/**
 * Photo de téléphone (souvent 3 à 8 Mo) → JPEG redimensionné de quelques centaines de Ko.
 * Un PDF ou un fichier non image est renvoyé tel quel (en data URL).
 */
export async function fileToCompactDataUrl(file) {
  const raw = await readAsDataUrl(file);
  // Seules les photos classiques sont recompressées ; SVG, GIF animé, etc. restent intacts.
  if (!COMPRESSIBLE_TYPES.has(file.type)) return raw;

  try {
    const img = await loadImage(raw);
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const compact = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    return compact.length < raw.length ? compact : raw;
  } catch {
    return raw;
  }
}

/** Taille approximative du corps multipart (valeurs texte + marge par champ). */
export function formDataSize(data) {
  let size = 0;
  for (const [key, value] of data.entries()) {
    const text = typeof value === "string" ? value : "";
    size += new Blob([text]).size + (typeof value === "string" ? 0 : value.size || 0);
    size += key.length + 128;
  }
  return size;
}

/** Message d'erreur lisible, même quand le serveur ne renvoie pas de JSON. */
export async function readApiError(res) {
  try {
    const data = await res.clone().json();
    if (data?.error) return data.error;
  } catch {
    // Réponse HTML ou texte (413, 504 de Vercel…)
  }
  if (res.status === 413) {
    return "Vos fichiers sont trop lourds. Envoyez une photo plus légère ou un PDF de moins de 2,5 Mo.";
  }
  if (res.status === 504) {
    return "Le serveur a mis trop de temps à répondre. Vérifiez votre boîte mail avant de réessayer : votre inscription a peut-être été enregistrée.";
  }
  if (res.status >= 500) {
    return "Erreur du serveur. Réessayez dans quelques minutes ou contactez le secrétariat.";
  }
  return `Erreur (${res.status}). Réessayez ou contactez le secrétariat.`;
}
