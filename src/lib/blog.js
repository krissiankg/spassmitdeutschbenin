import fs from "fs";
import path from "path";

// Articles du blog.
// 1. Les articles enregistrés dans src/content/blog/*.json (import WordPress ou
//    nouveaux articles) sont prioritaires.
// 2. Tant que l'ancien site est en ligne, les articles manquants sont lus depuis
//    son API WordPress (mise en cache 1 h).

const WP_ORIGIN = process.env.WP_ORIGIN || "https://www.spassmitdeutschbenin.com";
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

function localImage(url) {
  if (!url) return null;
  return url.replace(/^https?:\/\/(www\.)?spassmitdeutschbenin\.com\/wp-content\/uploads\//, "/site-images/");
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

function fromWordPress(p) {
  const media = p._embedded?.["wp:featuredmedia"]?.[0];
  return {
    slug: p.slug,
    title: stripTags(p.title?.rendered),
    date: p.date,
    excerpt: stripTags(p.excerpt?.rendered).replace(/\s*\[…\]\s*$/, "…"),
    image: localImage(media?.source_url),
    category: p._embedded?.["wp:term"]?.[0]?.[0]?.name || "Éducation",
    html: p.content?.rendered || "",
  };
}

async function readWordPressPosts() {
  try {
    const res = await fetch(`${WP_ORIGIN}/wp-json/wp/v2/posts?per_page=50&_embed=1`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data.map(fromWordPress) : [];
  } catch {
    return [];
  }
}

export async function getPosts() {
  const local = readLocalPosts();
  const known = new Set(local.map((p) => p.slug));
  const remote = (await readWordPressPosts()).filter((p) => !known.has(p.slug));
  return [...local, ...remote]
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
