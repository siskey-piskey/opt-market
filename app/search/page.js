import { Suspense } from "react";
import SearchClient from "./SearchClient";

export const metadata = {
  title: "Поиск — ОПТ-МАРКЕТ",
  description:
    "Поиск по каталогу ОПТ-МАРКЕТ: хозтовары, посуда, канцелярия, товары для женщин, детские товары и подарки оптом.",
};

export default function Page() {
  return (
    <Suspense fallback={<p>Поиск…</p>}>
      <SearchClient />
    </Suspense>
  );
}
