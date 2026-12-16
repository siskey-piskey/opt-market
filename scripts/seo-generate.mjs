#!/usr/bin/env node
// Генерация SEO-полей ОПТ-МАРКЕТ из data/catalog.json.
//
//   data/seo-products.json          — title / description / текст карточки (947 товаров)
//   data/seo-category-texts.json    — текст 500–800 знаков для категорий и подкатегорий
//
// Принятые ранее description в data/seo.json не перезаписываются: те поля
// по-прежнему берутся из него, а здесь лежат только новые тексты.
//
// Запуск: node scripts/seo-generate.mjs

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), "utf8"));

const catalog = read("data/catalog.json");
const { groups, products } = catalog;

const TITLE_MAX = 60;
const DESC_MIN = 150;
const DESC_MAX = 200;
const TEXT_MIN = 400;
const TEXT_MAX = 700;
const CAT_TEXT_MIN = 600;
const CAT_TEXT_MAX = 900;

const rub = (n) =>
  Number(n).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// внешние кавычки — русские ёлочки, вложенные — лапки „…“
const quoted = (text) => {
  let inner = String(text)
    .replace(/«/g, "„")
    .replace(/»/g, "“")
    .replace(/\s+/g, " ")
    .trim();
  const open = (inner.match(/„/g) || []).length;
  const close = (inner.match(/“/g) || []).length;
  // название могло быть обрезано внутри кавычек — снимаем незакрытую
  if (open > close) inner = inner.replace(/„/g, "");
  if (close > open) inner = inner.replace(/“/g, "");
  return `«${inner}»`;
};

const num = (n) => Number(n).toLocaleString("ru-RU");

function hash(value) {
  let h = 2166136261;
  for (const ch of String(value)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

const pick = (list, seed, shift = 0) => list[(seed + shift * 2654435761) % list.length];

// «См. на упаковке» — не материал, такое поле не выводим
function realStuff(value) {
  if (!value) return null;
  if (/см\.?\s*на\s*упаковке|на упаковке/i.test(value)) return null;
  return String(value).trim();
}

// узнаваемое ядро названия: до первой запятой / скобки / тире, но НЕ внутри кавычек
function coreName(name) {
  const full = String(name).trim();
  let depth = 0;
  let cut = full.length;
  for (let i = 0; i < full.length; i++) {
    const ch = full[i];
    if (ch === "«" || ch === "„") depth++;
    else if (ch === "»" || ch === "“") depth = Math.max(0, depth - 1);
    else if (depth === 0 && (ch === "," || ch === "(" || ch === "\u2014")) {
      cut = i;
      break;
    }
  }
  const out = full.slice(0, cut).replace(/\s+/g, " ").trim();
  return out.length >= 6 ? out : full;
}

// обрезка по границе слова без «висящих» кавычек и скобок
function closeQuotes(text) {
  let out = String(text).trim().replace(/[«»,;:.\u2014-]+$/, "");
  if ((out.match(/«/g) || []).length > (out.match(/»/g) || []).length) {
    const cut = out.lastIndexOf("«");
    out = cut > 0 ? out.slice(0, cut) : out.replace(/«/g, "");
  }
  if ((out.match(/»/g) || []).length > (out.match(/«/g) || []).length) out = out.replace(/»/g, "");
  const parenOpen = (out.match(/\(/g) || []).length;
  const parenClose = (out.match(/\)/g) || []).length;
  if (parenOpen > parenClose) {
    const cut = out.lastIndexOf("(");
    out = cut > 0 ? out.slice(0, cut) : out.replace(/\(/g, "");
  } else if (parenClose > parenOpen) {
    const cut = out.indexOf(")");
    if (cut >= 0) out = out.slice(0, cut);
  }
  return out.trim().replace(/[«»,;:.\u2014-]+$/, "");
}

function trimTo(text, limit) {
  const source = String(text).trim();
  if (source.length <= limit) return closeQuotes(source);
  const words = source.split(" ");
  let out = words.shift() || "";
  for (const w of words) {
    if (`${out} ${w}`.length > limit) break;
    out += ` ${w}`;
  }
  return closeQuotes(out);
}

const groupName = (slug) => (groups.find((g) => g.slug === slug) || {}).name || "Каталог";

// ---------- карточка товара ----------

const OPENERS = [
  (q, c) => `${q} — позиция из подкатегории ${c} в каталоге ОПТ-МАРКЕТ.`,
  (q, c) => `В разделе ${c} — ${q}.`,
  (q, c) => `${q} — из подкатегории ${c}.`,
  (q, c) => `Раздел ${c}: ${q}.`,
];

const BATCH = [
  (m) => `Минимальная партия — ${m} шт.`,
  (m) => `Заказ берём от ${m} шт.`,
  (m) => `Партия начинается с ${m} шт.`,
  (m) => `Отгружаем от ${m} шт.`,
];

const STOCK = [
  (b) => `На складе ${b} шт.`,
  (b) => `Сейчас на складе ${b} шт.`,
  (b) => `Держим на складе ${b} шт.`,
  (b) => `Со склада доступно ${b} шт.`,
];

const PRICE = [
  (p) => `Цена за единицу — ${p} ₽, итог по партии считаем в счёте.`,
  (p) => `Единица стоит ${p} ₽; сумму партии посчитаем в счёте.`,
  (p) => `В каталоге ${p} ₽ за единицу, счёт выставим на вашу партию.`,
  (p) => `Одна штука — ${p} ₽, партию пересчитаем в счёте.`,
];

const REQUEST = [
  "Заявку оформляете на сайте без регистрации — пришлём счёт и сроки отгрузки.",
  "Соберите корзину и отправьте заявку: ответим со счётом и сроком отправки.",
  "Заявка без регистрации: пришлём счёт, подтвердим наличие и дату отгрузки.",
  "Добавьте позицию в корзину и оформите заявку — счёт и сроки придут в ответ.",
];

const BENEFIT = [
  "Небольшие партии тоже собираем: можно взять пробную закупку и пополнить витрину.",
  "Мелкий опт у нас в работе: одна позиция и смешанный заказ отгружаем одинаково.",
  "Заказ можно собрать из разных подкатегорий — партии не обязательно крупные.",
  "Опт не требует большой партии: начните с одного наименования и расширяйте заказ.",
];

const DELIVERY = [
  "Отправляем по России со склада, отгрузка идёт по заявке.",
  "Доставляем по России; отгрузка со склада — по вашей заявке.",
  "Отгрузка со склада, дальше везём по России.",
];

const TAIL = [
  (sima) => `Артикул поставщика — ${sima}.`,
  (sima) => `Карточка собрана по данным поставщика, артикул ${sima}.`,
  (sima) => `Артикул у поставщика ${sima}.`,
];

const EXTRA = [
  "Оплата по счёту, работаем с юрлицами и ИП.",
  "Количество и сумму по позиции видно в корзине до отправки заявки.",
  "Фото и характеристики собраны в карточке товара — там же кнопка «В корзину».",
  "Если нужна другая партия, укажите количество в заявке — пересчитаем счёт.",
  "Смешанный заказ из нескольких подкатегорий отправляем одной отгрузкой.",
  "Документы для бухгалтерии готовим вместе со счётом.",
];

function facts(p) {
  const list = [];
  if (p.trademark) list.push(`Марка — ${p.trademark}.`);
  if (p.country) list.push(`Страна — ${p.country}.`);
  const stuff = realStuff(p.stuff);
  if (stuff) list.push(`Материал — ${stuff}.`);
  return list;
}

function cardText(p) {
  const seed = hash(p.id);
  const open = pick(OPENERS, seed, 1);
  const batch = pick(BATCH, seed, 2);
  const stock = pick(STOCK, seed, 3);
  const price = pick(PRICE, seed, 4);
  const request = pick(REQUEST, seed, 5);
  const benefit = pick(BENEFIT, seed, 6);
  const delivery = pick(DELIVERY, seed, 7);
  const tail = pick(TAIL, seed, 8);

  const unit = `1 ${p.unit || "шт."}`;
  const f = facts(p).slice(0, seed % 3);
  const nm = quoted(p.name);
  const cat = quoted(p.category);

  const variants = [
    [open(nm, cat) + (f[0] ? " " + f[0] : ""), `${batch(num(p.minBatch))} ${stock(num(p.balance))} ${price(rub(p.price), unit)}`, `${request} ${benefit}`],
    [open(nm, cat), `${batch(num(p.minBatch))} ${stock(num(p.balance))} ${delivery}`, `${benefit} ${request}`],
    [open(nm, cat) + (f[1] ? " " + f[1] : ""), `${price(rub(p.price), unit)} ${batch(num(p.minBatch))} ${stock(num(p.balance))}`, `${request} ${delivery}`],
    [open(nm, cat), `${stock(num(p.balance))} ${batch(num(p.minBatch))}`, `${benefit} ${request} ${tail(p.simaId ?? p.id)}`],
  ];

  const paragraphs = variants[seed % variants.length].filter(Boolean);
  let text = paragraphs.join("\n\n");

  // добираем до нижней границы длины, добавляя фразы в последний абзац
  for (let i = 0; i < EXTRA.length && text.length < TEXT_MIN; i++) {
    const sentence = EXTRA[(seed + i * 7) % EXTRA.length];
    if (!text.includes(sentence)) paragraphs[paragraphs.length - 1] += ` ${sentence}`;
    text = paragraphs.join("\n\n");
  }
  return { text, paragraphs };
}

function cardDescription(p, withArticle = false) {
  const seed = hash(p.id);
  const full = String(p.name);
  const name = full.length <= 90 ? full : coreName(full);
  const head = `${quoted(name)} из подкатегории ${quoted(p.category)}.`;
  const f = facts(p);
  const batch = pick(BATCH, seed, 2)(num(p.minBatch));
  const stock = pick(STOCK, seed, 3)(num(p.balance));
  const delivery = pick(DELIVERY, seed, 7);
  const cta = pick(
    [
      "Оформите заявку на ОПТ-МАРКЕТ — пришлём счёт.",
      "Заявка на сайте без регистрации, счёт в ответ.",
      "Отправьте заявку — посчитаем партию и сроки.",
    ],
    seed,
    9
  );
  const article = withArticle ? `Артикул ${p.simaId ?? p.id}.` : null;

  const blocks = [head];
  for (const block of [batch, stock, ...f, delivery, article]) {
    if (!block) continue;
    if (`${blocks.join(" ")} ${block} ${cta}`.length <= DESC_MAX) blocks.push(block);
  }

  let out = `${blocks.join(" ")} ${cta}`;
  if (out.length < DESC_MIN) {
    const pad = pick(
      [
        "Цена указана за единицу товара, а не за партию.",
        "Отгрузка со склада по заявке.",
        "Количество и сумму по позиции считаем в счёте.",
      ],
      seed,
      11
    );
    if (`${blocks.join(" ")} ${pad} ${cta}`.length <= DESC_MAX) {
      out = `${blocks.join(" ")} ${pad} ${cta}`;
    }
  }
  return out;
}

function cardTitle(p) {
  const core = coreName(p.name);
  let base = `${trimTo(core, TITLE_MAX - " оптом".length)} оптом`;
  // слишком короткое ядро («Пакет оптом») уточняем подкатегорией, если влезает в лимит
  const withCategory = `${base} — ${p.category}`;
  if (base.length < 25 && withCategory.length <= TITLE_MAX) base = withCategory;
  return base;
}

// ---------- категории ----------

function categoryText(name, items, groupTitle) {
  const seed = hash(name);
  const count = items.length;
  const minBatch = Math.min(...items.map((p) => Number(p.minBatch) || 1));
  const stock = items.reduce((sum, p) => sum + (Number(p.balance) || 0), 0);
  const withBrand = items.filter((p) => p.trademark).length;

  const picks = [];
  const step = Math.max(1, Math.floor(count / 3));
  for (let i = 0; i < items.length && picks.length < 3; i += step) {
    const core = coreName(items[i].name);
    if (!picks.some((x) => x.toLowerCase() === core.toLowerCase())) picks.push(core);
  }

  const what = `${groupTitle ? "Категория" : "Подкатегория"} ${quoted(name)} в каталоге ОПТ-МАРКЕТ`;
  const examples = picks.length ? ` Например, ${picks.map(quoted).join(", ")}.` : "";
  const stockText = stockFloorPhrase(stock, !!groupTitle);

  const p1 =
    pick(
      [
        `${what}: ${count} ${countTitle(count)} с ценой за единицу и минимальной партией.${examples}`,
        `${what} — ${count} ${countTitle(count)}; у каждой позиции указаны цена за штуку и партия.${examples}`,
        `${what}: ${count} ${countTitle(count)} с фото и ценой за штуку.${examples}`,
      ],
      seed,
      0
    ) +
    " " +
    pick(
      [
        "Ассортимент подобран для оптовой закупки — витрины, отдела или склада.",
        "Раздел рассчитан на оптовика: магазин, отдел или собственный склад.",
        "Подборка собрана под оптовую закупку — небольшую и повторную.",
        "Набор позиций сделан для тех, кто берёт товар партиями на продажу.",
      ],
      seed,
      3
    );

  const p2 = pick(
    [
      `Партии небольшие: минимальный заказ начинается от ${num(minBatch)} шт., а по складу доступно ${stockText}. Смешанный заказ собирается из разных подкатегорий, поэтому не обязательно брать один товар крупной партией.`,
      `Заказ можно начать с ${num(minBatch)} шт. — это нижняя граница по разделу; всего на складе ${stockText}. Позиции из разных разделов складываются в одну заявку.`,
      `Минимальная партия по разделу — ${num(minBatch)} шт., на складе числится ${stockText}. Собирайте заявку из нескольких подкатегорий сразу, дробить её не нужно.`,
      `Нижняя граница заказа — ${num(minBatch)} шт., складской запас — ${stockText}. Отдельные позиции можно смешивать в одной заявке без ограничений.`,
      `Отгружаем от ${num(minBatch)} шт.; на складе держим ${stockText}. Смешанная заявка из разных позиций собирается так же, как одиночная.`,
    ],
    seed,
    1
  );

  const p3 = pick(
    [
      "Как заказать: добавьте нужные позиции в корзину, укажите количество и отправьте заявку — регистрация не нужна. В ответ пришлём счёт с итоговой суммой партии и сроком отгрузки со склада; доставку считаем по вашему городу.",
      "Оформление простое: соберите позиции в корзину, проверьте количество и отправьте заявку без регистрации. Ответ придёт со счётом, суммой партии и датой отгрузки со склада.",
      "Заявка оформляется в корзине: выберите позиции, укажите количество и отправьте её нам. В ответ — счёт на партию и срок отгрузки со склада; доставку в ваш город рассчитаем отдельно.",
      "Собирать заказ можно сразу из этого раздела: отметьте нужное в корзине, поставьте количество, отправьте заявку — аккаунт не потребуется. Счёт и дату отгрузки пришлём в ответ.",
      "Отправить заявку можно без регистрации: корзина, количество, отправка. Дальше мы выставляем счёт на партию, подтверждаем срок отгрузки со склада и считаем доставку.",
    ],
    seed,
    4
  );

  const p4 = pick(
    [
      `Что учитывать при выборе: цена в каталоге указана за единицу товара, а не за партию, поэтому итог зависит от количества. Марка производителя указана ${withBrand > 0 ? `у ${withBrand} ${afterPreposition(withBrand)}` : "не у всех позиций"}, полные характеристики — в карточке товара.`,
      `При выборе смотрите на цену за штуку и минимальную партию: итог по заявке складывается из количества. У ${withBrand > 0 ? `${withBrand} ${afterPreposition(withBrand)}` : "части позиций"} указан производитель, остальные характеристики — в карточке.`,
      `Цена в разделе — за единицу, а не за партию, так что сумму определяет количество. Марка производителя указана ${withBrand > 0 ? `у ${withBrand} ${afterPreposition(withBrand)}` : "не у всех позиций"}, детали — на карточке товара.`,
      `Сравнивать позиции проще по цене за штуку: сумма заявки растёт от количества, а не от размера раздела. Марка указана ${withBrand > 0 ? `у ${withBrand} ${afterPreposition(withBrand)}` : "не везде"}, остальное — в карточке.`,
      `Итог по разделу зависит от количества, поэтому цену смотрите за единицу. Данные о производителе есть ${withBrand > 0 ? `у ${withBrand} ${afterPreposition(withBrand)}` : "не везде"}, полный набор характеристик — на странице товара.`,
    ],
    seed,
    6
  );

  const paragraphs = [p1, p2, p3, p4];
  while (paragraphs.length > 2 && paragraphs.join("\n\n").length > CAT_TEXT_MAX) paragraphs.pop();
  let text = paragraphs.join("\n\n");
  if (text.length > CAT_TEXT_MAX) text = text.slice(0, CAT_TEXT_MAX).replace(/\s+\S*$/, "") + ".";
  return text;
}

function countTitle(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "позиция";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "позиции";
  return "позиций";
}

// после предлога «у»: 1/21/31 → «позиции», иначе «позиций» (не «1 позиций»)
function afterPreposition(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "позиции";
  return "позиций";
}

// остатки в текстах разделов не показываем точно — округляем вниз:
// категории до сотен тысяч, подкатегории до десятков тысяч (с запасом на малые разделы)
function stockFloorPhrase(stock, isCategory) {
  const sum = Number(stock) || 0;
  if (sum <= 0) return `${num(sum)} шт`;
  let precision = isCategory ? 100000 : 10000;
  let value = 0;
  while (precision >= 1) {
    value = Math.floor((sum - 1) / precision) * precision;
    if (value > 0) break;
    precision = Math.floor(precision / 10);
  }
  if (value <= 0) return `${num(sum)} шт`;
  return `более ${num(value)} шт`;
}

// частые бренды раздела — для уникализации мета-описаний фактами
function topBrands(items, n) {
  const counts = new Map();
  for (const p of items) {
    if (!p.trademark) continue;
    counts.set(p.trademark, (counts.get(p.trademark) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([name]) => name);
}

// meta description раздела: 150–250 знаков, числа и один призыв (ТЗ SEO, п.1.2)
function metaDescription(name, items, isCategory) {
  const count = items.length;
  const minBatch = Math.min(...items.map((p) => Number(p.minBatch) || 1));
  const prices = items.map((p) => Number(p.price) || 0).filter((v) => v > 0);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const brands = topBrands(items, 2);

  let s = `${isCategory ? "Категория" : "Подкатегория"} ${quoted(name)}: ${count} ${countTitle(
    count
  )} оптом, партия от ${num(minBatch)} шт.`;
  if (minPrice) s += ` Цена от ${rub(minPrice)} ₽ за штуку.`;
  if (brands.length) s += ` Среди брендов — ${brands.map(quoted).join(" и ")}.`;
  s += " Счёт и отгрузка по заявке, доставка по России. Соберите заявку в корзине.";
  if (s.length < 150) s += " Мелкий опт и повторные закупки без больших партий.";
  if (s.length > 250) s = s.slice(0, 246).replace(/\s+\S*$/, "") + ".";
  return s;
}

// ---------- сборка ----------

const itemsBySub = new Map();
const itemsByGroup = new Map();
for (const g of groups) itemsByGroup.set(g.slug, []);
for (const p of products) {
  for (const g of p.groups || []) {
    if (itemsByGroup.has(g)) itemsByGroup.get(g).push(p);
  }
  const key = `${p.groups?.[0]}/${p.category}`;
  if (!itemsBySub.has(key)) itemsBySub.set(key, []);
  itemsBySub.get(key).push(p);
}

const byId = new Map(products.map((p) => [p.id, p]));

const seoProducts = {};
const titleOwner = new Map();
const descOwner = new Map();

for (const p of products) {
  seoProducts[p.id] = {
    title: cardTitle(p),
    description: cardDescription(p),
    text: cardText(p).text,
  };
}

// дубли description (совпали названия товаров): различаем артикулом
for (const p of products) {
  const entry = seoProducts[p.id];
  if (!descOwner.has(entry.description)) {
    descOwner.set(entry.description, p.id);
    continue;
  }
  const variant = cardDescription(p, true);
  entry.description = variant.length <= DESC_MAX ? variant : entry.description;
  if (variant.length <= DESC_MAX && !descOwner.has(variant)) descOwner.set(variant, p.id);
}

// дубли title: добавляем различающую часть из данных каталога
for (const p of products) {
  const entry = seoProducts[p.id];
  const owner = titleOwner.get(entry.title);
  if (!owner) {
    titleOwner.set(entry.title, p.id);
    continue;
  }
  const core = coreName(p.name);
  const rawTail = String(p.name).slice(core.length).replace(/^[\s,(\u2014]+/, "").replace(/[\s)]+$/, "");
  const tailFirst = rawTail.split(",")[0].trim();
  const candidates = [
    tailFirst ? trimTo(tailFirst, 26) : null,
    p.trademark,
    `арт. ${p.simaId ?? p.id}`,
  ].filter(Boolean);
  let fixed = null;
  for (const candidate of candidates) {
    const variant = `${trimTo(core, TITLE_MAX - ` оптом, ${candidate}`.length)} оптом, ${candidate}`;
    if (variant.length <= TITLE_MAX + 10 && !titleOwner.has(variant)) {
      fixed = variant;
      break;
    }
  }
  if (!fixed) fixed = `${trimTo(core, TITLE_MAX - 20)} оптом, арт. ${p.simaId ?? p.id}`;
  entry.title = fixed;
  titleOwner.set(fixed, p.id);
}

const categoryTexts = { categories: {}, subcategories: {} };

for (const g of groups) {
  categoryTexts.categories[g.slug] = categoryText(g.name, itemsByGroup.get(g.slug) || [], true);
}

// подкатегории адресуются по слагу, тому же, что в маршруте
const { subSlug } = await import("../app/catalog/slugs.js");
for (const g of groups) {
  for (const sc of g.subcategories) {
    const key = `${g.slug}/${subSlug(sc.name)}`;
    const items = (itemsByGroup.get(g.slug) || []).filter((p) => p.category === sc.name);
    if (!items.length) continue;
    categoryTexts.subcategories[key] = categoryText(sc.name, items, false);
  }
}

writeFileSync(
  path.join(ROOT, "data", "seo-products.json"),
  JSON.stringify(seoProducts, null, 2) + "\n",
  "utf8"
);
writeFileSync(
  path.join(ROOT, "data", "seo-category-texts.json"),
  JSON.stringify(categoryTexts, null, 2) + "\n",
  "utf8"
);

// meta description категорий и подкатегорий — data/seo.json (п.1.2 ТЗ)
const seoMeta = { categories: {}, subcategories: {} };
for (const g of groups) {
  seoMeta.categories[g.slug] = metaDescription(g.name, itemsByGroup.get(g.slug) || [], true);
}
for (const g of groups) {
  for (const sc of g.subcategories) {
    const key = `${g.slug}/${subSlug(sc.name)}`;
    const items = (itemsByGroup.get(g.slug) || []).filter((p) => p.category === sc.name);
    if (!items.length) continue;
    seoMeta.subcategories[key] = metaDescription(sc.name, items, false);
  }
}
writeFileSync(
  path.join(ROOT, "data", "seo.json"),
  JSON.stringify(seoMeta, null, 2) + "\n",
  "utf8"
);

// ---------- сводка ----------

const entries = Object.values(seoProducts);
const lens = (arr) => {
  const values = arr.map((s) => s.length).sort((a, b) => a - b);
  return `min ${values[0]}, средняя ${Math.round(values.reduce((a, b) => a + b, 0) / values.length)}, max ${values[values.length - 1]}`;
};
const uniqTitles = new Set(entries.map((e) => e.title));
const uniqDesc = new Set(entries.map((e) => e.description));

console.log(`товаров: ${entries.length}`);
console.log(`title уникальных: ${uniqTitles.size}, длина: ${lens(entries.map((e) => e.title))}`);
console.log(`title > ${TITLE_MAX}: ${entries.filter((e) => e.title.length > TITLE_MAX).length}`);
console.log(`description уникальных: ${uniqDesc.size}, длина: ${lens(entries.map((e) => e.description))}`);
console.log(`description вне ${DESC_MIN}–${DESC_MAX}: ${entries.filter((e) => e.description.length < DESC_MIN || e.description.length > DESC_MAX).length}`);
console.log(`текст вне ${TEXT_MIN}–${TEXT_MAX}: ${entries.filter((e) => e.text.length < TEXT_MIN || e.text.length > TEXT_MAX).length}, длина: ${lens(entries.map((e) => e.text))}`);
const catTexts = [...Object.values(categoryTexts.categories), ...Object.values(categoryTexts.subcategories)].filter(Boolean);
console.log(`тексты категорий: ${catTexts.length}, длина: ${lens(catTexts)}, вне ${CAT_TEXT_MIN}–${CAT_TEXT_MAX}: ${catTexts.filter((t) => t.length < CAT_TEXT_MIN || t.length > CAT_TEXT_MAX).length}`);
