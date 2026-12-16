// Компактный пул товаров для блока «Популярные позиции» на главной.
// Клиент выбирает 6 случайных при каждом заходе, поэтому данные нужны на клиенте,
// а полный data/catalog.json (≈1.1 МБ) в бандл тянуть нельзя — пишем облегчённый файл.
// Запуск: node scripts/popular-pool.mjs (вызывается автоматически перед сборкой — prebuild).
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(readFileSync(path.join(ROOT, "data", "catalog.json"), "utf8"));

// поля карточки: id, name, price, minBatch, category, group, photo
const pool = catalog.products.map((p) => [
  p.id,
  p.name,
  p.price,
  p.minBatch,
  p.category,
  (p.groups || [])[0] || "",
  p.photo || "",
]);

const outPath = path.join(ROOT, "public", "data", "popular-pool.json");
const json = JSON.stringify(pool);
writeFileSync(outPath, json, "utf8");
console.log(`popular-pool: ${pool.length} позиций, ${Math.round(json.length / 1024)} КБ`);
