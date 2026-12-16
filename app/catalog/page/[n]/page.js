import { notFound } from "next/navigation";
import { CatalogListing, catalogPages } from "../../listing";
import { openGraph, fitTitle } from "../../../seo";

export function generateStaticParams() {
  return catalogPages()
    .slice(1)
    .map((_, i) => ({ n: String(i + 2) }));
}

export async function generateMetadata({ params }) {
  const { n } = await params;
  const title = fitTitle([
    `Каталог товаров оптом — страница ${n} — доставка по России — ОПТ-МАРКЕТ`,
    `Каталог товаров оптом — страница ${n} — партии от 1 шт. — ОПТ-МАРКЕТ`,
    `Каталог товаров оптом — страница ${n} — ОПТ-МАРКЕТ`,
  ]);
  const description = `Все товары ОПТ-МАРКЕТ по порядку, с ${n}-й страницы каталога: хозтовары, товары для женщин, канцелярия, детские товары и подарки. Цены за штуку, партии от 1 шт., доставка по России.`;
  return {
    title,
    description,
    alternates: { canonical: `/catalog/page/${n}` },
    openGraph: openGraph({ title, description, image: "main" }),
  };
}

export default async function CatalogPageN({ params }) {
  const { n } = await params;
  const pageNumber = Number(n);
  const pages = catalogPages();
  if (!Number.isInteger(pageNumber) || pageNumber < 2 || pageNumber > pages.length) notFound();
  return <CatalogListing pageNumber={pageNumber} pageCount={pages.length} />;
}
