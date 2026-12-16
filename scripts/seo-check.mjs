#!/usr/bin/env node
// Проверка собранного статического экспорта: уникальность и длины title/description,
// канонические ссылки. Запуск после `npm run build`:
//
//   node scripts/seo-check.mjs
//
// Дубли title или description — ошибка сборки: выход с кодом 1.

import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");

if (!existsSync(OUT)) {
  console.error("нет папки out/ — сначала npm run build");
  process.exit(1);
}

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (entry.endsWith(".html")) acc.push(full);
  }
  return acc;
}

const decode = (html) =>
  html
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");

// 404.html и внутренний _not-found.html — служебные копии одной страницы, поисковики их не индексируют
const pages = walk(OUT)
  .filter((file) => !["404.html", "_not-found.html"].includes(path.basename(file)))
  .map((file) => {
  const html = readFileSync(file, "utf8");
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "";
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || "";
  return {
    url: "/" + path.relative(OUT, file).replace(/\\/g, "/"),
    title: decode(title).trim(),
    description: decode(desc).trim(),
    canonical,
  };
});

function duplicates(list, field) {
  const seen = new Map();
  for (const page of list) {
    const key = page[field];
    if (!key) continue;
    if (!seen.has(key)) seen.set(key, []);
    seen.get(key).push(page.url);
  }
  return [...seen.entries()].filter(([, urls]) => urls.length > 1);
}

const titleDup = duplicates(pages, "title");
const descDup = duplicates(pages, "description");

const TITLE_MIN = 60;
const TITLE_MAX = 80;
const DESC_MIN = 150;
const DESC_MAX = 250;

function pageType(url) {
  if (url === "/index.html" || url === "/") return "главная";
  if (url.startsWith("/catalog/page/")) return "пагинация каталога";
  if (url.startsWith("/catalog/") && url.split("/").filter(Boolean).length >= 3) return "подкатегория";
  if (url.startsWith("/catalog/")) return "категория";
  if (url.startsWith("/product/")) return "карточка товара";
  if (url.startsWith("/info/")) return "инфостраница";
  return "прочее";
}

function groupByType(list) {
  const m = new Map();
  for (const p of list) {
    const t = pageType(p.url);
    if (!m.has(t)) m.set(t, []);
    m.get(t).push(p);
  }
  return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
}

const titleOut = pages.filter((p) => p.title.length < TITLE_MIN || p.title.length > TITLE_MAX);
const descOut = pages.filter(
  (p) => p.description && (p.description.length < DESC_MIN || p.description.length > DESC_MAX)
);
const noDesc = pages.filter((p) => !p.description);
const noCanonical = pages.filter((p) => !p.canonical);

console.log(`страниц: ${pages.length}`);
console.log(`title уникальных: ${new Set(pages.map((p) => p.title)).size}`);
console.log(`description уникальных: ${new Set(pages.map((p) => p.description)).size}`);
console.log(`title вне ${TITLE_MIN}–${TITLE_MAX}: ${titleOut.length}`);
for (const [t, list] of groupByType(titleOut)) {
  const lens = list.map((p) => p.title.length).sort((a, b) => a - b);
  console.log(`  ${t}: ${list.length} (длины ${lens[0]}–${lens[lens.length - 1]})`);
}
console.log(`description вне ${DESC_MIN}–${DESC_MAX}: ${descOut.length}`);
for (const [t, list] of groupByType(descOut)) {
  const lens = list.map((p) => p.description.length).sort((a, b) => a - b);
  console.log(`  ${t}: ${list.length} (длины ${lens[0]}–${lens[lens.length - 1]})`);
}
console.log(`без description: ${noDesc.length}`);
console.log(`без canonical: ${noCanonical.length}`);
console.log(`дублей title: ${titleDup.length}`);
console.log(`дублей description: ${descDup.length}`);

for (const [value, urls] of titleDup.slice(0, 5)) {
  console.log(`  TITLE «${value}» → ${urls.join(", ")}`);
}
for (const [value, urls] of descDup.slice(0, 5)) {
  console.log(`  DESC «${value.slice(0, 60)}…» → ${urls.join(", ")}`);
}

if (titleDup.length || descDup.length) {
  console.error("ЕСТЬ ДУБЛИ — коммит не делаем");
  process.exit(1);
}
