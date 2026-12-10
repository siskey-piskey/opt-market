import { Suspense } from "react";
import SearchClient from "./SearchClient";

export const metadata = { title: "Поиск — ОПТ-МАРКЕТ" };

export default function Page() {
  return (
    <Suspense fallback={<p>Поиск…</p>}>
      <SearchClient />
    </Suspense>
  );
}
