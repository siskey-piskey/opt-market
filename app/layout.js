import Link from "next/link";
import "./globals.css";
import Header from "./Header";
import CookieBanner from "./CookieBanner";
import { groups, products, BASE_PATH } from "@/data/catalog";
import { PHONE, PHONE_HREF, EMAIL, MAX_LINK, HOURS, INN, ADDRESS } from "./siteConfig";
import { openGraph } from "./seo";

const SITE_TITLE = "ОПТ-МАРКЕТ — оптовые поставки";
const SITE_DESCRIPTION =
  "Оптовые поставки товаров от 1 партии: товары для дома, женщины, канцелярия, детские товары и подарки. 947 позиций в наличии, партии от 1 шт., счёт и отгрузка по заявке, доставка по России.";

export const metadata = {
  metadataBase: new URL("https://siskey-piskey.github.io/opt-market"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  verification: { yandex: "6bc4f50d8ebfdcfb" },
  openGraph: openGraph({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    image: "main",
  }),
  manifest: "/opt-market/site.webmanifest",
  icons: {
    icon: [
      {
        url: "/opt-market/favicon.ico",
        sizes: "16x16 32x32 48x48",
        type: "image/x-icon",
      },
      { url: "/opt-market/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/opt-market/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      {
        url: "/opt-market/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

function buildNav() {
  const groupCount = {};
  const catCount = {};
  for (const g of groups) groupCount[g.slug] = 0;
  for (const p of products) {
    if (Array.isArray(p.groups)) {
      for (const s of p.groups) groupCount[s] = (groupCount[s] || 0) + 1;
    }
    if (p.category) catCount[p.category] = (catCount[p.category] || 0) + 1;
  }
  return groups.map((g) => ({
    slug: g.slug,
    name: g.name,
    featured: !!g.featured,
    count: groupCount[g.slug] || 0,
    subcategories: g.subcategories
      .map((sc) => ({ id: sc.id, name: sc.name, count: catCount[sc.name] || 0 }))
      .filter((sc) => sc.count > 0),
  }));
}

export default function RootLayout({ children }) {
  const nav = buildNav();
  return (
    <html lang="ru">
      <body>
        <Header
          nav={nav}
          phone={PHONE}
          phoneHref={PHONE_HREF}
          maxLink={MAX_LINK}
          logoSrc={`${BASE_PATH}/img/logo-96.jpg`}
          logoSrcSet={`${BASE_PATH}/img/logo-96.jpg 1x, ${BASE_PATH}/img/logo-192.jpg 2x`}
        >
          {children}
        </Header>
        <footer className="site-footer">
          <div className="container footer-cols">
            <div className="footer-col">
              <div className="footer-col-title">Каталог</div>
              <ul>
                {groups.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/catalog/${g.slug}`}>{g.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Покупателям</div>
              <ul>
                <li><Link href="/info/oplata">Оплата</Link></li>
                <li><Link href="/info/dostavka">Доставка</Link></li>
                <li><Link href="/info/vozvrat">Возврат и обмен</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Информация</div>
              <ul>
                <li><Link href="/info/oferta">Оферта</Link></li>
                <li><Link href="/info/politika-konfidencialnosti">Политика конфиденциальности</Link></li>
                <li><Link href="/info/cookies">Cookies</Link></li>
                <li><Link href="/info/sbor-dannyh">Сбор данных</Link></li>
                <li><Link href="/info/prava-na-kontent">Права на контент</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <div className="footer-col-title">Контакты</div>
              <ul>
                <li><a href={PHONE_HREF}>{PHONE}</a></li>
                <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
                <li>{ADDRESS}</li>
                <li>{HOURS}</li>
              </ul>
              <a className="btn" href={MAX_LINK} target="_blank" rel="noopener noreferrer">
                Написать в Max
              </a>
            </div>
          </div>
          <div className="container footer-bottom">
            <img className="footer-logo" src={`${BASE_PATH}/img/logo-96.jpg`} alt="ОПТ-МАРКЕТ" />
            <span className="footer-copy">© 2020–2027 ОПТ-МАРКЕТ. Оптовые поставки товаров. Все права защищены.</span>
            <span className="footer-inn">ИНН {INN}</span>
            <span className="footer-bottom-links">
              <Link href="/info/oferta">Оферта</Link>
              <Link href="/info/politika-konfidencialnosti">Политика</Link>
              <Link href="/info/kontakty">Контакты</Link>
            </span>
            <div className="footer-disclaimer">
              Информация на сайте носит справочный характер и не является офертой.
              Условия поставок фиксируются в подтверждении заявки и счёте.
            </div>
          </div>
        </footer>
        <CookieBanner />
      </body>
    </html>
  );
}
