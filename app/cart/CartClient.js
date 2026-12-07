"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

const CART_KEY = "opt-market-cart";

const fmt = (n) =>
  Number(n).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function CartClient() {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    let cart = [];
    try {
      const raw = localStorage.getItem(CART_KEY);
      cart = raw ? JSON.parse(raw) : [];
    } catch {
      cart = [];
    }
    const list = Array.isArray(cart) ? cart.filter((i) => i && i.id != null) : [];
    setItems(list);
    setReady(true);
  }, []);

  function persist(next) {
    setItems(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }

  function changeQty(id, delta) {
    const next = items
      .map((i) => (i.id === id ? { ...i, qty: Number(i.qty || 0) + delta } : i))
      .filter((i) => Number(i.qty) > 0);
    persist(next);
    setSent(false);
  }

  function clearCart() {
    persist([]);
    setSent(false);
  }

  const total = items.reduce((sum, i) => sum + Number(i.price) * Number(i.qty), 0);

  if (!ready) {
    return (
      <div>
        <h1>Корзина</h1>
        <p>Загрузка...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div>
        <h1>Корзина</h1>
        <div className="stub">
          <p>Корзина пуста</p>
          <Link className="btn" href="/catalog">Перейти в каталог</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>Корзина</h1>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
        {items.map((i) => {
          const qty = Number(i.qty);
          const unit = i.unit || "шт.";
          return (
            <div
              className="card"
              key={i.id}
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 16,
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ flex: 1, minWidth: 200 }}>
                <h3>{i.name}</h3>
                <div className="min">
                  {fmt(i.price)} ₽ / {unit}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  className="btn-outline"
                  style={{ marginTop: 0, padding: "4px 14px" }}
                  onClick={() => changeQty(i.id, -1)}
                  aria-label="Уменьшить количество"
                >
                  −
                </button>
                <span style={{ minWidth: 48, textAlign: "center", fontWeight: 600 }}>{qty}</span>
                <button
                  className="btn-outline"
                  style={{ marginTop: 0, padding: "4px 14px" }}
                  onClick={() => changeQty(i.id, 1)}
                  aria-label="Увеличить количество"
                >
                  +
                </button>
                <span style={{ color: "#7a8aa0" }}>{unit}</span>
              </div>

              <div className="price" style={{ minWidth: 120, textAlign: "right" }}>
                {fmt(Number(i.price) * qty)} ₽
              </div>
            </div>
          );
        })}
      </div>

      <div
        className="card"
        style={{
          marginTop: 16,
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div className="price" style={{ fontSize: 22 }}>
          Итого: {fmt(total)} ₽
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <button className="btn" style={{ marginTop: 0 }} onClick={() => setSent(true)}>
            Оформить заявку
          </button>
          <button className="btn-outline" style={{ marginTop: 0 }} onClick={clearCart}>
            Очистить корзину
          </button>
        </div>
      </div>

      {sent && (
        <div className="stub" style={{ marginTop: 16 }}>
          <p>Заявка отправлена, мы свяжемся с вами</p>
        </div>
      )}

      <Link className="btn-outline" href="/catalog">← Назад в каталог</Link>
    </div>
  );
}
