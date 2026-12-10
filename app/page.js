import Link from "next/link";
import { products, PLACEHOLDER } from "@/data/catalog";
import ProductCard from "./ProductCard";

export default function HomePage() {
  return (
    <div>
      <section className="hero">
        <h1>ОПТ-МАРКЕТ</h1>
        <p>Минимальные партии и честные оптовые цены. Доставка по всей России — от Москвы до Дальнего Востока.</p>
        <Link className="btn" href="/catalog">Перейти в каталог</Link>
      </section>

      <p className="trust">Работаем с юрлицами и ИП. Оплата по счёту. Отправка по России.</p>

      <h2>Популярные позиции</h2>
      <div className="cards">
        {products.slice(0, 4).map((p) => (
          <ProductCard key={p.id} product={p} placeholder={PLACEHOLDER} />
        ))}
      </div>
    </div>
  );
}
