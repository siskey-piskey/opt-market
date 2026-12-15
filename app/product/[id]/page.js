import { Suspense } from "react";
import ProductClient from "./ProductClient";
import { products, getProduct } from "@/data/catalog";
import seoProducts from "@/data/seo-products.json";
import { openGraph } from "../../seo";

const SITE_URL = "https://siskey-piskey.github.io/opt-market";

export function generateStaticParams() {
  return products.map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({ params }) {
  const resolved = await params;
  const product = getProduct(resolved && resolved.id);
  if (!product) {
    return { title: "Товар не найден — ОПТ-МАРКЕТ" };
  }
  const seo = seoProducts[product.id] || {};
  const title = seo.title || `${product.name} оптом`;
  const description = seo.description;
  return {
    title,
    description,
    alternates: { canonical: `/product/${product.id}` },
    openGraph: openGraph({
      title,
      description,
      image: product.groups && product.groups[0],
    }),
  };
}

function productJsonLd(product) {
  const seo = seoProducts[product.id] || {};
  const photos = Array.isArray(product.photos) && product.photos.length
    ? product.photos
    : product.photo
      ? [product.photo]
      : [];

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: photos,
    description: seo.description || product.description || product.name,
    sku: String(product.simaId ?? product.id),
    url: `${SITE_URL}/product/${product.id}`,
    category: product.category,
  };
  if (product.trademark) ld.brand = { "@type": "Brand", name: product.trademark };
  return ld;
}

async function Resolved({ params }) {
  const resolved = await params;
  const product = getProduct(resolved && resolved.id);
  if (!product) return <ProductClient product={null} />;
  const seo = seoProducts[product.id] || {};
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product)) }}
      />
      <ProductClient product={product} seoText={seo.text} />
    </>
  );
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<div>Загрузка товара...</div>}>
      <Resolved params={params} />
    </Suspense>
  );
}
