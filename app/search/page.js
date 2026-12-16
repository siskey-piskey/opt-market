import { Suspense } from "react";
import SearchClient from "./SearchClient";
import { openGraph } from "../seo";

const title = "Поиск — ОПТ-МАРКЕТ";
const description =
  "Поиск по каталогу ОПТ-МАРКЕТ: хозтовары, посуда, канцелярия, товары для женщин, детские товары и подарки оптом. Находите позиции по названию и артикулу.";

export const metadata = {
  title,
  description,
  robots: { index: false, follow: true },
  openGraph: openGraph({ title, description, image: "main" }),
};

export default function Page() {
  return (
    <Suspense fallback={<p>Поиск…</p>}>
      <SearchClient />
    </Suspense>
  );
}
