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
