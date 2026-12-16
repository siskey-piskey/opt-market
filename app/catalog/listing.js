import { Fragment } from "react";
import Link from "next/link";
import { groups, products, PLACEHOLDER } from "@/data/catalog";
import ProductCard from "../ProductCard";
import Banner from "../Banner";
import { subSections } from "./sections";

export const PER_PAGE = 60;

function positionsWord(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "позиция";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "позиции";
  return "позиций";
}

let pagesCache = null;

function buildPages() {
  const seen = new Set();
  const sections = groups.flatMap((g) =>
    subSections(g)
      .map((s) => ({
        group: g,
        name: s.name,
        items: s.items.filter((p) => {
          if (seen.has(p.id)) return false;
          seen.add(p.id);
          return true;
        }),
      }))
      .filter((s) => s.items.length)
  );
  const pages = [];
  let current = [];
  let used = 0;
  for (const s of sections) {
    let rest = s.items;
    while (rest.length) {
      const take = rest.slice(0, PER_PAGE - used);
      current.push({ group: s.group, name: s.name, items: take });
      used += take.length;
      rest = rest.slice(take.length);
      if (used === PER_PAGE) {
        pages.push(current);
        current = [];
        used = 0;
      }
    }
  }
  if (current.length) pages.push(current);
  return pages;
}

export function catalogPages() {
  if (!pagesCache) pagesCache = buildPages();
  return pagesCache;
}

function pageHref(n) {
  return n === 1 ? "/catalog" : `/catalog/page/${n}`;
}

function Pager({ pageNumber, pageCount }) {
  const numbers = Array.from({ length: pageCount }, (_, i) => i + 1);
  return (
    <nav className="pager" aria-label="Страницы каталога">
      {pageNumber > 1 && (
        <Link className="pager-step" href={pageHref(pageNumber - 1)} rel="prev">
          ← Назад
        </Link>
      )}
      <span className="pager-pages">
        {numbers.map((n) =>
          n === pageNumber ? (
            <span key={n} className="pager-current" aria-current="page">
              {n}
            </span>
          ) : (
            <Link key={n} href={pageHref(n)}>
              {n}
            </Link>
          )
        )}
      </span>
      {pageNumber < pageCount && (
        <Link className="pager-step" href={pageHref(pageNumber + 1)} rel="next">
          Вперёд →
        </Link>
      )}
      <span className="pager-info">
        Страница {pageNumber} из {pageCount}
      </span>
    </nav>
  );
}

export function CatalogListing({ pageNumber, pageCount }) {
  const sections = catalogPages()[pageNumber - 1] || [];
  return (
    <div>
      <Banner
        title="Каталог товаров — оптом"
        subtitle={`${products.length} позиций в наличии: партии от нескольких штук, заявка без регистрации, доставка по России.`}
      />
      <h1>Каталог товаров оптом — {products.length} {positionsWord(products.length)} с доставкой по России</h1>

      {sections.map((s, i) => {
        const prev = sections[i - 1];
        const newGroup = !prev || prev.group.slug !== s.group.slug;
        return (
          <Fragment key={`${s.group.slug}-${s.name}-${i}`}>
            {newGroup && <h2>{s.group.name}</h2>}
            <h3 className="cat-sub">{s.name}</h3>
            <div className="cards">
              {s.items.map((p) => (
                <ProductCard key={p.id} product={p} placeholder={PLACEHOLDER} />
              ))}
            </div>
          </Fragment>
        );
      })}

      {pageCount > 1 && <Pager pageNumber={pageNumber} pageCount={pageCount} />}
    </div>
  );
}
