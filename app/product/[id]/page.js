import { Suspense } from "react";
import ProductClient from "./ProductClient";
import { products, getProduct } from "@/data/catalog";

export function generateStaticParams() {
  return products.map((p) => ({ id: String(p.id) }));
}

async function Resolved({ params }) {
  const resolved = await params;
  const product = getProduct(resolved && resolved.id);
  return <ProductClient product={product} />;
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<div>Загрузка товара...</div>}>
      <Resolved params={params} />
    </Suspense>
  );
}
