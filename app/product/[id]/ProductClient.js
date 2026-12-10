"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

const fmt = (n) =>
  Number(n).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ProductClient({ product }) {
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

      <div style={{ display: "flex", gap: 32, flexWrap: "wrap", marginTop: 24 }}>
        {/* Галерея */}
        <div>
          {gallery[photoIdx] && (
            <img
              src={gallery[photoIdx]}
              alt={p.name}
              width={400}
              height={400}
              style={{ objectFit: "cover", borderRadius: 12, width: 400, maxWidth: "100%" }}
            />
          )}
          {gallery.length > 1 && (
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
              {gallery.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  onClick={() => setPhotoIdx(i)}
                  width={64}
                  height={64}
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
        <div style={{ flex: 1, minWidth: 280 }}>
          <div className="cat">{p.category}</div>
          <h1 style={{ marginTop: 4 }}>{p.name}</h1>
          <p>{p.description}</p>

          <div className="price" style={{ fontSize: "var(--fs-price-xl)" }}>
            {fmt(p.price)} ₽ <span style={{ fontSize: "var(--fs-caption)", color: "var(--muted)" }}>за шт.</span>
          </div>
          <div className="price-note">опт — по запросу</div>
          <div className="min">при мин. партии {p.minBatch} шт. — {fmt(batchTotal)} ₽ за весь заказ</div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 16 }}>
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

          <div style={{ display: "flex", gap: 12, marginTop: 16, alignItems: "center" }}>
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
    </div>
  );
}
