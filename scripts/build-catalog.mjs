#!/usr/bin/env node
// Сборка data/catalog.json из API Сима-Лэнд по data/groups.json.
// Ключ: process.env.SIMALAND_API_KEY -> process.env.SIMA_API_KEY -> .env.local.
// Ключ не хардкодится и не печатается.
//
// Запуск: node scripts/build-catalog.mjs

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV = path.join(ROOT, ".env.local");
const GROUPS_PATH = path.join(ROOT, "data", "groups.json");
const OUT_PATH = path.join(ROOT, "data", "catalog.json");
// лёгкий справочник id -> фото для корзины (тянуть весь catalog.json в браузер нельзя)
const CART_PHOTOS_PATH = path.join(ROOT, "public", "data", "cart-photos.json");
const API = "https://www.sima-land.ru/api/v3";

const SUPPLIER = "sup-1";
const PER_SUBCAT = 50;
const PAUSE_MS = 700;

// приоритет отбора внутри подкатегории (первый список важнее второго)
const PRIMARY = [
  "хозтовары", "одноразовая посуда", "пакеты", "упаковка", "бытовая химия",
  "термос", "фонарь", "блокнот", "ручка", "маркер", "калькулятор",
  "резинки для волос", "заколки", "бижутерия", "игрушки", "игры",
  "магнит", "сувенир", "рюкзак", "спорт",
];
const SECONDARY = ["набор", "детский", "для дома", "праздник"];

function readKey() {
  const fromEnv = process.env.SIMALAND_API_KEY || process.env.SIMA_API_KEY;
  if (fromEnv) return String(fromEnv).trim();
  if (!existsSync(ENV)) return "";
  for (const line of readFileSync(ENV, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(SIMALAND_API_KEY|SIMA_API_KEY)\s*=\s*(.+)\s*$/);
    if (m) return m[2].trim().replace(/^["']|["']$/g, "");
  }
  return "";
}

const key = readKey();
if (!key) {
  console.error("нужен API-ключ Сималэнд");
  process.exit(1);
}

const headers = { Accept: "application/json", "x-api-key": key };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchSubcategory(catId) {
  const res = await fetch(`${API}/item/?category_id=${catId}&page=1`, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : data.items || data.data || [];
}

function inStock(it) {
  return (
    it.balance != null &&
    Number(it.balance) > 0 &&
    it.is_disabled !== true &&
    it.is_deleted !== true
  );
}

function priority(name) {
  const n = String(name || "").toLowerCase();
  let s = 0;
  for (const k of PRIMARY) if (n.includes(k)) s += 2;
  for (const k of SECONDARY) if (n.includes(k)) s += 1;
  return s;
}

function mapItem(it, subName) {
  const price = Number(it.price) || 0;
  const wholesale = Number(it.wholesale_price);
  const minQty = Number(it.minQty != null ? it.minQty : it.minimum_order_quantity);
  const photo = it.photoUrl || it.img || null;

  const rec = {
    id: it.id,
    simaId: it.id,
    name: it.name,
    category: subName,
    price,
    wholesalePrice: Number.isFinite(wholesale) && wholesale > 0 ? wholesale : null,
    minBatch: Number.isFinite(minQty) && minQty > 0 ? minQty : null,
    minOrderQtyText: it.minimum_order_quantity != null ? String(it.minimum_order_quantity) : null,
    description: it.short_name
      ? String(it.short_name).slice(0, 200)
      : `Позиция Сима-Лэнд, артикул ${it.sid != null ? it.sid : ""}.`,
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
    balance: it.balance != null ? it.balance : null,
    supplier: SUPPLIER,
    groups: [],
  };

  if (rec.minBatch == null) delete rec.minBatch;
  if (rec.minOrderQtyText == null) delete rec.minOrderQtyText;
  return rec;
}

const groups = JSON.parse(readFileSync(GROUPS_PATH, "utf8")).groups;
const byId = new Map();
const cache = new Map(); // catId -> items (подкатегория 3 встречается дважды)
const emptySubs = [];
let requests = 0;

for (const g of groups) {
  for (const sc of g.subcategories) {
    let items;
    if (cache.has(sc.id)) {
      items = cache.get(sc.id);
    } else {
      try {
        items = await fetchSubcategory(sc.id);
        cache.set(sc.id, items);
        requests++;
      } catch (e) {
        console.log(`подкатегория ${sc.name} (${sc.id}): нет данных (${e.message})`);
        emptySubs.push(`${sc.name} (${sc.id})`);
        await sleep(PAUSE_MS);
        continue;
      }
      await sleep(PAUSE_MS);
    }

    const stock = items.filter(inStock);
    if (!stock.length) {
      console.log(`подкатегория ${sc.name} (${sc.id}): нет данных (нет в наличии)`);
      emptySubs.push(`${sc.name} (${sc.id})`);
      continue;
    }

    stock.sort((a, b) => priority(b.name) - priority(a.name));
    const take = stock.slice(0, PER_SUBCAT);
    for (const it of take) {
      const existing = byId.get(it.id);
      if (existing) {
        if (!existing.groups.includes(g.slug)) existing.groups.push(g.slug);
      } else {
        const rec = mapItem(it, sc.name);
        rec.groups.push(g.slug);
        byId.set(it.id, rec);
      }
    }
    console.log(
      `подкатегория ${sc.name} (${sc.id}): в наличии ${stock.length}, взято ${take.length}`
    );
  }
}

const products = [...byId.values()];
const out = { groups, products };
writeFileSync(OUT_PATH, JSON.stringify(out, null, 2) + "\n", "utf8");

const photos = {};
for (const p of products) if (p.photo) photos[p.id] = p.photo;
mkdirSync(path.dirname(CART_PHOTOS_PATH), { recursive: true });
writeFileSync(CART_PHOTOS_PATH, JSON.stringify(photos) + "\n", "utf8");

const counts = {};
for (const g of groups) counts[g.slug] = 0;
for (const p of products) for (const s of p.groups) counts[s] = (counts[s] || 0) + 1;

console.log(`\nЗапросов к API: ${requests}`);
console.log(`Всего товаров (уникальных): ${products.length}`);
for (const g of groups) console.log(`${g.name}: ${counts[g.slug]}`);
console.log(`Пустых подкатегорий: ${emptySubs.length}`);
if (emptySubs.length) console.log("Пустые: " + emptySubs.join(", "));
console.log(`Записано: ${path.relative(ROOT, OUT_PATH)}`);

// тексты и метатеги пересобираются вместе с каталогом: цены и остатки в текстах не протухают
await import(new URL("./seo-generate.mjs", import.meta.url));
