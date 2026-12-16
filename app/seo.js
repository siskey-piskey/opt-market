export const SITE_URL = "https://siskey-piskey.github.io/opt-market";

// 7 картинок 1200×630: главная (main) + 6 категорий; остальные страницы берут
// PNG своей категории, уникальность og:image не требуется
const OG_NAMES = ["home", "women", "sport", "stationery", "kids", "gifts"];

export function ogImageName(groupSlug) {
  return OG_NAMES.includes(groupSlug) ? groupSlug : "main";
}

export function openGraph({ title, description, image = "main" }) {
  return {
    type: "website",
    title,
    description,
    images: [
      {
        url: `/img/banners/og/${ogImageName(image)}.png`,
        width: 1200,
        height: 630,
      },
    ],
  };
}

// Хлебные крошки: [{ name, path }] — path без basePath, SITE_URL уже включает /opt-market
export function breadcrumbLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path}`,
    })),
  };
}

// Список товаров страницы раздела
export function itemListLd(products) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: `${SITE_URL}/product/${p.id}`,
    })),
  };
}

export function countWord(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "позиция";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "позиции";
  return "позиций";
}

// подбирает title из вариантов, попадающий в 60–80; иначе — ближайший к середине
export function fitTitle(variants, min = 60, max = 80) {
  for (const v of variants) if (v.length >= min && v.length <= max) return v;
  const mid = (min + max) / 2;
  return variants.reduce((best, v) =>
    Math.abs(v.length - mid) < Math.abs(best.length - mid) ? v : best
  );
}
