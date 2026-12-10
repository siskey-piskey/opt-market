#!/usr/bin/env node
// Импорт каталога хозтоваров из API Сима-Лэнд v3 -> data/products.js
// Ключ читается из окружения: process.env.SIMALAND_API_KEY (запасной вариант — SIMA_API_KEY),
// при отсутствии переменных — из .env.local. Ключ НЕ хардкодится и не печатается.
//
// Использование:
//   node scripts/fetch-sima.mjs --cats                  — список категорий
//   node scripts/fetch-sima.mjs                         — собрать хозтовары по категориям-ключевикам
//   node scripts/fetch-sima.mjs --cat=ID --name="..."   — одна категория (например --cat=12 --name="Посуда")
//   Параметры: --limit=20 --markup=1.3

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_PATH = path.join(ROOT, ".env.local");
const OUT_PATH = path.join(ROOT, "data", "products.js");
const API = "https://www.sima-land.ru/api/v3";

// ключевые слова категорий хозтоваров (упаковка, одноразовая посуда, бытовая химия)
const CATEGORY_KEYWORDS = ["упаков", "посуд", "химия", "хозтов", "бытов", "однораз"];

function readEnvKey() {
  const fromEnv = process.env.SIMALAND_API_KEY || process.env.SIMA_API_KEY;
  if (fromEnv) return String(fromEnv).trim();
  if (!existsSync(ENV_PATH)) return "";
  for (const line of readFileSync(ENV_PATH, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(SIMALAND_API_KEY|SIMA_API_KEY)\s*=\s*(.+)\s*$/);
    if (m) return m[2].trim().replace(/^["']|["']$/g, "");
  }
  return "";
}

const apiKey = readEnvKey();
if (!apiKey) {
  console.error("нужен API-ключ Сималэнд");
  console.error("Добавьте в .env.local строку:  SIMALAND_API_KEY=ваш_ключ");
  process.exit(1);
}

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
      console.error(`Сервер ответил ${res.status}. Проверьте ключ Сималэнд.`);
      process.exit(1);
    }
    if (res.status === 429) {
      console.error("Превышен лимит запросов (429). Повторите позже.");
      process.exit(1);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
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

const categoryName = (c) => String(pick(c, ["name", "title"]) || "");

// --- режим --cats ---
if (args.cats) {
  const page = Number(args.page || 1);
  const data = await api(`${API}/category/?page=${page}&per-page=50`);
  for (const c of itemsOf(data)) console.log(`id=${pick(c, ["id"])} — ${categoryName(c)}`);
  console.log("\nСледующая страница: node scripts/fetch-sima.mjs --cats --page=" + (page + 1));
  process.exit(0);
}

// --- выбор категорий ---
let targets = [];
if (args.cat) {
  targets = [{ id: args.cat, name: args.name || "Каталог" }];
} else {
  const data = await api(`${API}/category/?page=1&per-page=50`);
  targets = itemsOf(data)
    .filter((c) => CATEGORY_KEYWORDS.some((k) => categoryName(c).toLowerCase().includes(k)))
    .map((c) => ({ id: pick(c, ["id"]), name: categoryName(c) }));
  if (!targets.length) {
    console.error("Категории хозтоваров не найдены. Список: node scripts/fetch-sima.mjs --cats");
    process.exit(1);
  }
}

const limit = Math.min(Number(args.limit || 20), 100);
const markup = Number(args.markup || 1.3);

console.log("Категории: " + targets.map((t) => `${t.name} (${t.id})`).join(", "));

const products = [];
let n = 0;
for (const t of targets) {
  const raw = [];
  let page = 1;
  while (raw.length < limit) {
    const data = await api(`${API}/item/?category_id=${t.id}&page=${page}&per-page=20`);
    const items = itemsOf(data);
    if (!items.length) break;
    raw.push(...items);
    page++;
    await sleep(200);
  }
  for (const it of raw.slice(0, limit)) {
    const wholesale = Number(pick(it, ["wholesale_price"]));
    const retail = Number(pick(it, ["price", "retail_price"]));
    const base =
      Number.isFinite(wholesale) && wholesale > 0
        ? wholesale
        : Number.isFinite(retail) && retail > 0
          ? retail
          : 0;
    const photo = pick(it, ["img", "photoUrl"]) || null;
    products.push({
      id: ++n,
      simaId: it.id,
      name: pick(it, ["name", "title"]) || `Товар №${n}`,
      category: t.name,
      price: base ? Math.round(base * markup * 100) / 100 : 0,
      minBatch: Number(pick(it, ["minimum_order_quantity", "min_qty"])) || 1,
      description: String(
        pick(it, ["short_name", "description"]) ||
          `Позиция Сима-Лэнд, артикул ${pick(it, ["sid", "article", "uid"]) || ""}.`
      ).slice(0, 200),
      photo,
      photos: Array.isArray(it.photos)
        ? it.photos
            .map((ph) => (ph && ph.url_part ? `${ph.url_part}700.jpg?v=${ph.version}` : null))
            .filter(Boolean)
        : photo
          ? [photo]
          : [],
      country: it.country && it.country.name ? it.country.name : null,
      trademark: it.trademark && it.trademark.name ? it.trademark.name : null,
      stuff: it.stuff || null,
      balance: it.balance ?? null,
    });
  }
}

if (!products.length) {
  console.error("API не вернул товары. Проверьте категории: node scripts/fetch-sima.mjs --cats");
  process.exit(1);
}

const body =
  `// Автосгенерировано scripts/fetch-sima.mjs ${new Date().toISOString()}\n` +
  `// Источник: API Сима-Лэнд, категории: ${targets.map((t) => t.name).join(", ")}\n` +
  `export const products = ${JSON.stringify(products, null, 2)};\n`;
writeFileSync(OUT_PATH, body, "utf8");
console.log(`Готово: ${products.length} товаров записано в data/products.js`);
