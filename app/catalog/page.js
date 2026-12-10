import { products, PLACEHOLDER } from "@/data/catalog";
import ProductCard from "../ProductCard";

export default function CatalogPage() {
  return (
    <div>
      <h1>Каталог</h1>
      <p>Все позиции в наличии. Цены указаны за единицу товара.</p>
      <div className="cards">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} placeholder={PLACEHOLDER} />
        ))}
      </div>
    </div>
  );
}
