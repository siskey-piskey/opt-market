import { CatalogListing, catalogPages } from "./listing";
import { openGraph } from "../seo";

const title = "Каталог — ОПТ-МАРКЕТ";
const description =
  "Каталог ОПТ-МАРКЕТ: хозтовары и товары для дома, товары для женщин, спорт и туризм, канцелярия, детские товары и подарки оптом.";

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
