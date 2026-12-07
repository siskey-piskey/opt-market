import { Suspense } from "react";
import ProductClient from "./ProductClient";

async function Resolved({ params }) {
  const resolved = await params;
  return <ProductClient id={Number(resolved && resolved.id)} />;
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<div>Загрузка товара...</div>}>
      <Resolved params={params} />
    </Suspense>
  );
}
