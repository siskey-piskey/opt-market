import { Suspense } from "react";
import ProductClient from "./ProductClient";
import { products } from "@/data/products";

export function generateStaticParams() {
  return products.map((p) => ({ id: String(p.id) }));
}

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
