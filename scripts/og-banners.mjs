#!/usr/bin/env node
// OG-картинки 1200×630 для главной и 6 категорий: public/img/banners/og/.
// Текст и цвета берутся из data/banners.json, рендер — headless Chrome,
// сжатие — sharp (палитровый PNG, 40–60 КБ).
//
// Запуск: node scripts/og-banners.mjs

import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TMP = path.join(process.env.TEMP, "opt-og");
const OUT = path.join(ROOT, "public", "img", "banners", "og");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";

mkdirSync(TMP, { recursive: true });
mkdirSync(OUT, { recursive: true });

const banners = JSON.parse(readFileSync(path.join(ROOT, "data", "banners.json"), "utf8"));

const ANGLES = { home: 115, women: 135, sport: 100, stationery: 125, kids: 145, gifts: 110 };

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const pages = [
  {
    name: "main",
    title: "ОПТ-МАРКЕТ — оптовый каталог товаров",
    subtitle: banners.home.subtitle,
    angle: ANGLES.home,
    colors: ["#2059c4", "#4285F4", "#8ab4f8"],
  },
  ...Object.entries(banners.categories).map(([slug, b]) => ({
    name: slug,
    title: b.title,
    subtitle: b.subtitle,
    angle: ANGLES[slug] || 115,
    colors: ["#2f6fe0", "#4285F4", "#669DF6"],
  })),
];

for (const page of pages) {
  const html = `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body {
    position: relative;
    font-family: "Segoe UI", Roboto, Arial, sans-serif;
    color: #fff;
    background: linear-gradient(${page.angle}deg, ${page.colors[0]} 0%, ${page.colors[1]} 48%, ${page.colors[2]} 100%);
    display: flex; align-items: center;
    padding: 0 90px;
  }
  .decor { position: absolute; right: -40px; top: -120px; width: 620px; height: 900px; opacity: .22; }
  .inner { position: relative; z-index: 1; max-width: 880px; }
  .brand { font-size: 22px; font-weight: 600; letter-spacing: .5px; opacity: .85; margin-bottom: 26px; }
  h1 { font-size: 54px; line-height: 1.15; font-weight: 600; margin-bottom: 22px; }
  p { font-size: 26px; line-height: 1.4; color: rgba(255,255,255,.92); }
</style></head><body>
  <svg class="decor" viewBox="0 0 400 600" aria-hidden="true">
    <g fill="none" stroke="#ffffff" stroke-width="2">
      <circle cx="90" cy="80" r="60"/><circle cx="250" cy="300" r="110"/>
      <circle cx="360" cy="120" r="34"/><path d="M-40 520 L460 260"/><path d="M-40 580 L460 320"/>
    </g>
    <g fill="#ffffff"><rect x="330" y="40" width="12" height="12" rx="3"/><rect x="380" y="90" width="12" height="12" rx="3"/><rect x="300" y="140" width="12" height="12" rx="3"/></g>
  </svg>
  <div class="inner">
    <div class="brand">ОПТ-МАРКЕТ</div>
    <h1>${esc(page.title)}</h1>
    <p>${esc(page.subtitle)}</p>
  </div>
</body></html>`;

  const htmlPath = path.join(TMP, `${page.name}.html`);
  const shotPath = path.join(TMP, `${page.name}.png`);
  writeFileSync(htmlPath, html, "utf8");

  execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--window-size=1200,630",
      `--screenshot=${shotPath}`,
      `file:///${htmlPath.replace(/\\/g, "/")}`,
    ],
    { stdio: "ignore" }
  );

  const target = path.join(OUT, `${page.name}.png`);
  let quality = 90;
  for (const q of [90, 80, 70, 60]) {
    quality = q;
    await sharp(shotPath)
      .resize(1200, 630)
      .png({ palette: true, quality: q, compressionLevel: 9 })
      .toFile(target);
    if (statSync(target).size <= 60 * 1024) break;
  }
  const meta = await sharp(target).metadata();
  console.log(`${page.name}.png`, statSync(target).size, "Б", `${meta.width}×${meta.height}`, "q" + quality);
}
