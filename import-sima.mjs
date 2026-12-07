#!/usr/bin/env node
// Импорт каталога из API Сима-Лэнд v3 -> data/products.js
// Версия 4. Отличия от v3:
//   - цена округляется до КОПЕЕК (было Math.ceil до рубля — из-за этого все цены были 1 ₽);
//   - фото берётся из поля img (подтверждено реальным ответом API);
//   - если наценка даёт цену с копейками — они сохраняются.
//
// Использование:
//   node import-sima.mjs --cats                        — список категорий
//   node import-sima.mjs --cat=ID --name="Посуда" [--limit=20] [--markup=1.3]

import { readFileSync, writeFileSync, existsSync, copyFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, ".env.local");
const OUT_PATH = path.join(ROOT, "data", "products.js");
const RAW_PATH = path.join(ROOT, "data", "sima_raw.json");
const API = "https://www.sima-land.ru/api/v3";

// --- ключ ---
let apiKey = "";
if (existsSync(ENV_PATH)) {
  for (const line of readFileSync(ENV_PATH, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*SIMA_API_KEY\s*=\s*(.+)\s*$/);
    if (m) apiKey = m[1].trim().replace(/^["']|["']$/g, "");
  }
}
if (!apiKey) {
  console.error("Ключ не найден. Создайте .env.local со строкой:");
  console.error("  SIMA_API_KEY=ваш_ключ");
  process.exit(1);
}

// --- аргументы ---
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const i = a.indexOf("=");
    return i === -1 ? [a.replace(/^--/, ""), true] : [a.slice(2, i), a.slice(i + 1)];
  })
);

const headers = { Accept: "application/json", "x-api-key": apiKey };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(url, attempt = 1) {
  try {
    const res = await fetch(url, { headers });
    if (res.status === 401 || res.status === 403) {
      console.error(`Сервер ответил ${res.status} на запрос: ${url}`);
      try {
        const text = await res.text();
        console.error(`Ответ сервера (первые 300 символов): ${text.slice(0, 300)}`);
      } catch {}
      console.error("Ключ передан верно (x-api-key), но эндпоинт ответил отказом.");
      process.exit(1);
    }
    if (res.status === 429) {
      console.error("Превышен лимит запросов (429). Подождите минуту и повторите.");
      process.exit(1);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    if (e.cause && /ENOTFOUND|ECONNREFUSED|EAI_AGAIN/.test(String(e.cause.code || e.cause))) {
      console.error("Сеть недоступна. Проверьте интернет и повторите.");
      process.exit(1);
    }
    if (attempt < 3) {
      await sleep(1500 * attempt);
      return api(url, attempt + 1);
    }
    console.error(`Не удалось получить ответ: ${e.message}`);
    process.exit(1);
  }
}

function pick(obj, keys) {
  for (const k of keys) {
    if (obj && obj[k] !== undefined && obj[k] !== null && obj[k] !== "") return obj[k];
  }
  return null;
}

function itemsOf(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.items)) return data.items;
  if (data && Array.isArray(data.data)) return data.data;
  return [];
}

// --- режим --cats ---
if (args.cats) {
  const page = Number(args.page || 1);
  const data = await api(`${API}/category/?page=${page}&per-page=50`);
  for (const c of itemsOf(data)) {
    console.log(`id=${pick(c, ["id"])} — ${pick(c, ["name", "title"])}`);
  }
  console.log("\nСледующая страница: node import-sima.mjs --cats --page=" + (page + 1));
  process.exit(0);
}

// --- режим --cat ---
const catId = args.cat;
if (!catId) {
  console.error("Укажите режим: --cats или --cat=ID --name=\"Название\"");
  process.exit(1);
}
const catName = args.name || "Каталог";
const limit = Math.min(Number(args.limit || 20), 100);
const markup = Number(args.markup || 1.3);

console.log(`Загружаю товары категории ${catId} (${catName})...`);

const raw = [];
let page = 1;
while (raw.length < limit) {
  const data = await api(`${API}/item/?category_id=${catId}&page=${page}&per-page=20`);
  const items = itemsOf(data);
  if (!items.length) break;
  raw.push(...items);
  page++;
  await sleep(200);
}
if (!raw.length) {
  console.error("API не вернул товары по этой категории. Проверьте id категории (команда --cats).");
  process.exit(1);
}
writeFileSync(RAW_PATH, JSON.stringify(raw[0], null, 2), "utf8");

let noPrice = 0;
let noPhoto = 0;
const products = raw.slice(0, limit).map((it, i) => {
  // у мелких позиций оптовая цена заметно ниже розничной — берём её (механизм «дешевле, чем в других магазинах»)
  const wholesale = Number(pick(it, ["wholesale_price"]));
  const retail = Number(pick(it, ["price", "retail_price"]));
  const base = Number.isFinite(wholesale) && wholesale > 0 ? wholesale
    : Number.isFinite(retail) && retail > 0 ? retail : 0;

  const name = pick(it, ["name", "title"]) || `Товар №${i + 1}`;
  const article = pick(it, ["sid", "article", "uid"]) || "";
  const desc = pick(it, ["short_name", "description"]);
  const photo = pick(it, ["img", "photoUrl"]) || null;
  const minBatch = Number(pick(it, ["minimum_order_quantity", "min_qty"])) || 1;

  if (!base || Number.isNaN(base) || base === 0) noPrice++;
  if (!photo) noPhoto++;

  // НАЦЕНКА: до копеек, а не до рубля (0.11 * 1.3 = 0.14, а не 1)
  const finalPrice = base ? Math.round(base * markup * 100) / 100 : 0;

  return {
    id: i + 1,
    simaId: it.id,
    name,
    category: catName,
    price: finalPrice,
    minBatch,
    description: desc ? String(desc).slice(0, 200) : `Позиция Сима-Лэнд, артикул ${article}.`,
    photo,
    // галерея для шага П4: все фото товара
    photos: Array.isArray(it.photos)
      ? it.photos.map((ph) => (ph && ph.url_part ? `${ph.url_part}700.jpg?v=${ph.version}` : null)).filter(Boolean)
      : photo ? [photo] : [],
    country: it.country && it.country.name ? it.country.name : null,
    trademark: it.trademark && it.trademark.name ? it.trademark.name : null,
    stuff: it.stuff || null,
    balance: it.balance ?? null,
  };
});

if (existsSync(OUT_PATH)) copyFileSync(OUT_PATH, OUT_PATH.replace(".js", ".js.bak"));
const body = `// Автосгенерировано import-sima.mjs ${new Date().toISOString()}\n// Источник: API Сима-Лэнд, категория ${catName} (${catId})\nexport const products = ${JSON.stringify(products, null, 2)};\n`;
writeFileSync(OUT_PATH, body, "utf8");

console.log(`Готово: ${products.length} товаров записано в data/products.js`);
if (noPrice) console.log(`Внимание: у ${noPrice} позиций цена равна нулю.`);
if (noPhoto) console.log(`Замечание: у ${noPhoto} позиций API не отдал фото.`);
console.log("Запуск: npm run dev (перезапустите сервер, если он уже работает)");
