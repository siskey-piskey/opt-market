import { products } from "@/data/catalog";
import { CatalogListing, catalogPages } from "./listing";
import { openGraph } from "../seo";

const title = "Каталог товаров оптом — ОПТ-МАРКЕТ";
const description = `Каталог ОПТ-МАРКЕТ: хозтовары и товары для дома, товары для женщин, канцелярия, детские товары и подарки оптом. ${products.length} позиций, партии от 1 шт., доставка по России.`;

export const metadata = {
  title,
  description,
  alternates: { canonical: "/catalog" },
  openGraph: openGraph({ title, description, image: "main" }),
};

export default function CatalogPage() {
  const pages = catalogPages();
  return <CatalogListing pageNumber={1} pageCount={pages.length} />;
}
