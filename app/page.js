import Link from "next/link";
import { products, photoSrc } from "@/data/catalog";

export default function HomePage() {
  return (
    <div>
      <div className="hero">
        <h1>ОПТ-МАРКЕТ</h1>
        <p>Оптовые поставки хозтоваров. Минимальные партии, честные цены, отгрузка по заявке.</p>
        <Link className="btn" href="/catalog">Перейти в каталог</Link>
      </div>
      <h2>Популярные позиции</h2>
      <div className="cards">
        {products.slice(0, 4).map((p) => (
          <div className="card" key={p.id}>
            <img src={photoSrc(p)} alt={p.name} />
            <div className="cat">{p.category}</div>
            <h3>{p.name}</h3>
            <div className="price">{p.price} ₽</div>
            <div className="min">мин. партия: {p.minBatch}</div>
            <Link className="btn-outline" href={`/product/${p.id}`}>Подробнее</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
