import "./globals.css";
import Header from "./Header";
import { groups, products, BASE_PATH } from "@/data/catalog";

export const metadata = {
  title: "ОПТ-МАРКЕТ — оптовые поставки",
  description: "Оптовый магазин хозтоваров",
};

const PHONE = "+7 (925) 176-63-34";
const PHONE_HREF = "tel:+79251766334";
const MAX_LINK = "https://max.ru/u/f9LHodD0cOLaFFR7cGYvM0K2dA0pvaYF_7VTjhOlcws_hKCcPMqlh02MMuA";
const HOURS = "Пн–Пт, 9:00–18:00";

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
          <div className="container footer-inner">
            <div>
              <div>ОПТ-МАРКЕТ © 2026. Оптовые поставки хозтоваров.</div>
              <div>{HOURS}</div>
            </div>
            <div className="footer-contacts">
              <a href={PHONE_HREF}>{PHONE}</a>
              <a className="chat-link" href={MAX_LINK}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" />
                </svg>
                Написать в Max
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
