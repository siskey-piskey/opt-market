"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

const fmt = (n) =>
  Number(n).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// на CDN Сима-Лэнд доступны только 400 и 700 px — миниатюрам хватает 400
const thumbSrc = (src) => src.replace(/\/(\d+)\.jpg(\?.*)?$/, "/400.jpg$2");

export default function ProductClient({ product, seoText }) {
  const p = product;

  const [photoIdx, setPhotoIdx] = useState(0);
  const [qty, setQty] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (p) setQty(p.minBatch);
    setAdded(false);
  }, [product]);

  if (!p) {
    return (
      <div>
        <h1>Товар не найден</h1>
        <Link className="btn-outline" href="/catalog">Вернуться в каталог</Link>
      </div>
    );
  }

  const gallery = Array.isArray(p.photos) && p.photos.length ? p.photos : (p.photo ? [p.photo] : []);

  function addToCart() {
    const raw = localStorage.getItem("opt-market-cart");
    let cart = [];
    try { cart = raw ? JSON.parse(raw) : []; } catch { cart = []; }
    const existing = cart.find((c) => c.id === p.id);
    if (existing) {
      existing.qty += Number(qty || p.minBatch);
    } else {
      cart.push({ id: p.id, name: p.name, price: p.price, qty: Number(qty || p.minBatch) });
    }
    localStorage.setItem("opt-market-cart", JSON.stringify(cart));
    setAdded(true);
  }

  const specs = [
    ["Производитель", p.trademark],
    ["Страна", p.country],
    ["Материал", p.stuff],
    ["Мин. партия", p.minBatch ? p.minBatch + " шт." : null],
    ["Остаток на складе", p.balance != null ? p.balance.toLocaleString("ru-RU") + " шт." : null],
    ["Артикул Сима-Лэнд", p.simaId],
  ].filter(([, v]) => v !== null && v !== undefined && v !== "");

  const batchTotal = Number(qty > 0 ? qty : p.minBatch) * p.price;

  return (
    <div>
      <Link className="btn-outline" href="/catalog">← Назад в каталог</Link>

      <div className="product-top">
        {/* Галерея */}
        <div className="product-gallery">
          {gallery[photoIdx] && (
            <Image
              className="product-photo"
              src={gallery[photoIdx]}
              alt={`${p.name} — ${p.category}`}
              width={700}
              height={700}
              sizes="(max-width: 480px) 100vw, 400px"
              priority
            />
          )}
          {gallery.length > 1 && (
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
              {gallery.map((src, i) => (
                <img
                  key={i}
                  src={thumbSrc(src)}
                  alt=""
                  onClick={() => setPhotoIdx(i)}
                  width={64}
                  height={64}
                  loading="lazy"
                  decoding="async"
                  style={{
                    objectFit: "cover",
                    borderRadius: 6,
                    cursor: "pointer",
                    border: i === photoIdx ? "2px solid var(--link)" : "2px solid transparent",
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Информация о товаре */}
        <div className="product-info-col">
          <div className="cat">{p.category}</div>
          <h1 style={{ marginTop: 4 }}>{p.name}</h1>
          <p>{p.description}</p>

          <div className="price" style={{ fontSize: "var(--fs-price-xl)" }}>
            {fmt(p.price)} ₽ <span style={{ fontSize: "var(--fs-caption)", color: "var(--muted)" }}>за шт.</span>
          </div>
          <div className="price-note">опт — по запросу</div>
          <div className="min product-batch">при мин. партии {p.minBatch} шт. — {fmt(batchTotal)} ₽ за весь заказ</div>

          <div className="product-qty">
            <label htmlFor="qty">Количество, шт.:</label>
            <input
              id="qty"
              type="number"
              min={p.minBatch}
              step={p.minBatch}
              value={qty ?? p.minBatch}
              onChange={(e) => setQty(Number(e.target.value))}
              style={{ width: 90, padding: "6px 8px" }}
            />
          </div>

          <div className="product-actions">
            <button className="btn" onClick={addToCart}>В корзину</button>
            {added && <span style={{ color: "var(--success)" }}>Добавлено! Партия — в корзине.</span>}
          </div>

          {specs.length > 0 && (
            <table style={{ marginTop: 24, borderCollapse: "collapse" }}>
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k}>
                    <td style={{ padding: "4px 16px 4px 0", color: "var(--muted)" }}>{k}</td>
                    <td style={{ padding: "4px 0" }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {seoText && (
        <div style={{ marginTop: "var(--space-6)" }}>
          {seoText.split("\n\n").map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      )}
    </div>
  );
}
