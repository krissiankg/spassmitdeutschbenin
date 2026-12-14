import fs from "fs";
import path from "path";

// Articles du blog : un fichier JSON par article dans src/content/blog
// (les 7 articles de l'ancien WordPress y ont été importés avec
// scripts/import-wp-blog.mjs ; les nouveaux articles s'ajoutent de la même façon).
const CONTENT_DIR = path.join(process.cwd(), "src", "content", "blog");

function decodeEntities(str = "") {
  return String(str)
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&rsquo;|&lsquo;/g, "'")
    .replace(/&laquo;/g, "«")
    .replace(/&raquo;/g, "»")
    .replace(/&hellip;/g, "…")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export function stripTags(html = "") {
  return decodeEntities(String(html).replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

/** Retire scripts, styles, iframes et attributs d'événements du HTML WordPress. */
export function cleanHtml(html = "") {
  return String(html)
    .replace(/<(script|style|iframe|object|embed|form)[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|iframe|object|embed)[^>]*\/?>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
    .replace(/https?:\/\/(www\.)?spassmitdeutschbenin\.com\/wp-content\/uploads\//g, "/site-images/");
}

function readLocalPosts() {
  try {
    return fs
      .readdirSync(CONTENT_DIR)
      .filter((f) => f.endsWith(".json"))
      .map((f) => JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, f), "utf8")));
  } catch {
    return [];
  }
}

export async function getPosts() {
  return readLocalPosts()
    .map((p) => ({ ...p, html: cleanHtml(p.html) }))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

export async function getPost(slug) {
  const posts = await getPosts();
  return posts.find((p) => p.slug === slug) || null;
}

export function readingTime(html) {
  const words = stripTags(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
