import Link from "next/link";
import "./globals.css";
import Header from "./Header";
import CookieBanner from "./CookieBanner";
import { groups, products, BASE_PATH } from "@/data/catalog";

export const metadata = {
  title: "ОПТ-МАРКЕТ — оптовые поставки",
  description:
    "Оптовые поставки более 900 позиций: дом, женщины, спорт, канцелярия, детские и подарки. Партии от нескольких штук, доставка по России.",
};

const PHONE = "+7 (925) 176-63-34";
const PHONE_HREF = "tel:+79251766334";
const MAX_LINK = "https://max.ru/u/f9LHodD0cOLaFFR7cGYvM0K2dA0pvaYF_7VTjhOlcws_hKCcPMqlh02MMuA";
const HOURS = "Пн–Пт, 9:00–18:00";
const EMAIL = "finarte@yandex.ru";
const INN = "110380889978";
const ADDRESS = "г. Москва";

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
          logoSrc={`${BASE_PATH}/img/logo.jpg`}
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
            <img className="footer-logo" src={`${BASE_PATH}/img/logo.jpg`} alt="ОПТ-МАРКЕТ" />
            <span>© 2020–2027 ОПТ-МАРКЕТ. Оптовые поставки товаров. Все права защищены.</span>
            <span>ИНН {INN}</span>
            <span className="footer-bottom-links">
              <Link href="/info/oferta">Оферта</Link>
              <Link href="/info/politika-konfidencialnosti">Политика</Link>
              <Link href="/info/kontakty">Контакты</Link>
            </span>
          </div>
        </footer>
        <CookieBanner />
      </body>
    </html>
  );
}
