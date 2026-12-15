import { CatalogListing, catalogPages } from "./listing";

export const metadata = {
  title: "Каталог — ОПТ-МАРКЕТ",
  description:
    "Каталог ОПТ-МАРКЕТ: хозтовары и товары для дома, товары для женщин, спорт и туризм, канцелярия, детские товары и подарки оптом.",
  alternates: { canonical: "/catalog" },
};

export default function CatalogPage() {
  const pages = catalogPages();
  return <CatalogListing pageNumber={1} pageCount={pages.length} />;
}
