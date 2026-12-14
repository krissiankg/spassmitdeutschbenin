// Importe les articles de l'ancien site WordPress dans src/content/blog.
//
// Usage : node scripts/import-wp-blog.mjs chemin/vers/articles.json
// (articles.json = réponse de /wp-json/wp/v2/posts?per_page=50&_embed=1)
//
// Affiche aussi la liste des images à copier dans public/site-images.

import fs from "fs";
import path from "path";

const file = process.argv[2];
if (!file) {
  console.error("Usage : node scripts/import-wp-blog.mjs articles.json");
  process.exit(1);
}

const UPLOADS = /https?:\\?\/\\?\/(www\.)?spassmitdeutschbenin\.com\\?\/wp-content\\?\/uploads\\?\//g;
const outDir = path.join(process.cwd(), "src", "content", "blog");
fs.mkdirSync(outDir, { recursive: true });

function decode(str = "") {
  return String(str)
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&rsquo;|&lsquo;/g, "’")
    .replace(/&laquo;/g, "«")
    .replace(/&raquo;/g, "»")
    .replace(/&hellip;/g, "…")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}

const text = (html = "") => decode(String(html).replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();

function local(url = "") {
  return url.replace(UPLOADS, "/site-images/");
}

/** Garde le contenu, retire la mise en page Elementor et les attributs inutiles. */
function simplify(html = "") {
  return local(html)
    .replace(/<\/?div[^>]*>/gi, "")
    .replace(/\s(srcset|sizes|class|data-[\w-]+|fetchpriority|decoding|loading|style)="[^"]*"/gi, "")
    .replace(/<p>(\s|&nbsp;| )*<\/p>/gi, "")
    .replace(/[\t\r]+/g, "")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

const posts = JSON.parse(fs.readFileSync(file, "utf8"));
const images = new Set();

for (const p of posts) {
  const media = p._embedded?.["wp:featuredmedia"]?.[0];
  const post = {
    slug: p.slug,
    title: text(p.title?.rendered),
    date: p.date,
    excerpt: text(p.excerpt?.rendered).replace(/\s*\[?…\]?\s*$/, "…"),
    image: media?.source_url ? local(media.source_url) : null,
    category: p._embedded?.["wp:term"]?.[0]?.[0]?.name || "Éducation",
    html: simplify(p.content?.rendered),
  };
  if (post.image) images.add(post.image);
  for (const m of post.html.matchAll(/\/site-images\/[^"'\s)]+/g)) images.add(m[0]);
  fs.writeFileSync(path.join(outDir, `${post.slug}.json`), JSON.stringify(post, null, 2) + "\n");
  console.log("Article :", post.slug);
}

console.log("\nImages utilisées :");
for (const i of [...images].sort()) console.log(i);
