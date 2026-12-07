import Link from "next/link";
import { products } from "@/data/products";

const fmt = (n) =>
  Number(n).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function CatalogPage() {
  return (
    <div>
      <h1>Каталог</h1>
      <p>Все позиции в наличии. Цены указаны за единицу товара.</p>
      <div className="cards">
        {products.map((p) => (
          <div className="card" key={p.id}>
            {p.photo && (
              <img
                src={p.photo}
                alt={p.name}
                width={200}
                height={200}
                loading="lazy"
                style={{ objectFit: "cover", borderRadius: 8, width: "100%", maxWidth: 220 }}
              />
            )}
            <div className="cat">{p.category}</div>
            <h3>{p.name}</h3>
            <div className="price">{fmt(p.price)} ₽</div>
            <div className="min">
              мин. партия: {p.minBatch} · за партию: {fmt(p.price * p.minBatch)} ₽
            </div>
            <Link className="btn-outline" href={`/product/${p.id}`}>Подробнее</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
