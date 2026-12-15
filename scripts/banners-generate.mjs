#!/usr/bin/env node
// Конфиг баннеров страниц: data/banners.json.
// Категории и инфо-страницы заданы здесь вручную, подкатегории собираются
// из data/catalog.json (названия, число позиций, минимальная партия).
//
// Запуск: node scripts/banners-generate.mjs

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(readFileSync(path.join(ROOT, "data", "catalog.json"), "utf8"));

const home = {
  subtitle:
    "Оптовый каталог ОПТ-МАРКЕТ: более 900 позиций для магазина, кафе и офиса. Партии от нескольких штук, отгрузка по заявке, доставка по всей России.",
  action: { href: "/catalog", label: "Перейти в каталог" },
};

const categories = {
  home: {
    title: "Хозтовары и товары для дома — оптом",
    subtitle:
      "Посуда, термопосуда, фонари, электротовары и всё для мелкого ремонта: партии от нескольких штук, отгрузка по заявке.",
  },
  women: {
    title: "Товары для женщин — оптом",
    subtitle:
      "Аксессуары для волос, бижутерия, маникюр и косметички: небольшие партии для витрины и салона.",
  },
  sport: {
    title: "Спорт и туризм — оптом",
    subtitle:
      "Товары для выезда, пикника и праздника: партии от нескольких штук, отгрузка по заявке, доставка по России.",
  },
  stationery: {
    title: "Канцелярские товары — оптом",
    subtitle:
      "Ручки, блокноты, папки, наклейки и календари: закупка для офиса и школы небольшими партиями.",
  },
  kids: {
    title: "Детские товары — оптом",
    subtitle:
      "Игры, игрушки и наборы для творчества: партии от одной штуки, отгрузка по заявке.",
  },
  gifts: {
    title: "Подарки к празднику и корпоративу — оптом",
    subtitle:
      "Сувениры, подарочные наборы и упаковка: партии от нескольких штук, отгрузка по заявке.",
  },
};

const info = {
  oplata: {
    title: "Оплата заказа",
    subtitle: "Наличные, карта, СБП или счёт для юрлиц и ИП — выбираете удобный способ.",
  },
  dostavka: {
    title: "Доставка по России",
    subtitle: "Транспортные компании, страхование груза и сроки сборки — по вашей заявке.",
  },
  vozvrat: {
    title: "Возврат и обмен",
    subtitle: "Порядок возврата по законодательству РФ и условиям договора.",
  },
  oferta: {
    title: "Публичная оферта",
    subtitle: "Условия поставки, оплаты и ответственности сторон.",
  },
  "politika-konfidencialnosti": {
    title: "Политика конфиденциальности",
    subtitle: "Какие данные сайт собирает и как их обрабатывает.",
  },
  cookies: {
    title: "Cookies",
    subtitle: "Какие cookie нужны сайту для работы и как ими управлять.",
  },
  "sbor-dannyh": {
    title: "Сбор данных",
    subtitle: "Что попадает в аналитику и как отказаться от сбора.",
  },
  kontakty: {
    title: "Контакты",
    subtitle: "Телефон, почта и мессенджер Max — отвечаем в рабочие часы.",
  },
  "prava-na-kontent": {
    title: "Права на контент",
    subtitle: "Как можно использовать фото и тексты сайта.",
  },
};

function countTitle(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "позиция";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "позиции";
  return "позиций";
}

const subcategories = {};
const byGroup = new Map(catalog.groups.map((g) => [g.slug, []]));
for (const p of catalog.products) {
  for (const g of p.groups || []) if (byGroup.has(g)) byGroup.get(g).push(p);
}

const { subSlug } = await import("../app/catalog/slugs.js");

for (const g of catalog.groups) {
  for (const sc of g.subcategories) {
    const items = (byGroup.get(g.slug) || []).filter((p) => p.category === sc.name);
    if (!items.length) continue;
    const minBatch = Math.min(...items.map((p) => Number(p.minBatch) || 1));
    subcategories[`${g.slug}/${subSlug(sc.name)}`] = {
      title: `${sc.name} — оптом`,
      subtitle:
        `${items.length} ${countTitle(items.length)} в разделе; партия от ${minBatch.toLocaleString("ru-RU")} шт., ` +
        "отгрузка по заявке, доставка по России.",
    };
  }
}

const out = { home, categories, subcategories, info };
writeFileSync(path.join(ROOT, "data", "banners.json"), JSON.stringify(out, null, 2) + "\n", "utf8");

console.log(
  `категорий: ${Object.keys(categories).length}, подкатегорий: ${Object.keys(subcategories).length}, инфо: ${Object.keys(info).length}`
);
