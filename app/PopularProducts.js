"use client";

import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";

const BASE_PATH = "/opt-market";
const PLACEHOLDER = `${BASE_PATH}/img/placeholder.svg`;
// закрепляем набор в рамках захода: обновление страницы не меняет товары
const KEY = "opt-market-popular";
const COUNT = 6;

// строка пула: [id, name, price, minBatch, category, group, photo] — см. scripts/popular-pool.mjs
const toProduct = ([id, name, price, minBatch, category, group, photo]) => ({
  id,
  name,
  price,
  minBatch,
  category,
  groups: group ? [group] : [],
  photo,
});

function pickRandom(list, n) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a.slice(0, n);
}

export default function PopularProducts() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch(`${BASE_PATH}/data/popular-pool.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((pool) => {
        if (!alive || !Array.isArray(pool) || !pool.length) return;
        const byId = new Map(pool.map((row) => [row[0], row]));
        let ids = [];
        try {
          const raw = sessionStorage.getItem(KEY);
          ids = raw ? JSON.parse(raw) : [];
        } catch {
          ids = [];
        }
        let rows = (Array.isArray(ids) ? ids : []).map((id) => byId.get(id)).filter(Boolean);
        if (rows.length !== COUNT) {
          rows = pickRandom(pool, COUNT);
          try {
            sessionStorage.setItem(KEY, JSON.stringify(rows.map((r) => r[0])));
          } catch {
            // приватный режим — просто покажем случайный набор
          }
        }
        setItems(rows.map(toProduct));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!items) return <div className="cards" style={{ minHeight: 340 }} />;

  return (
    <div className="cards">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} placeholder={PLACEHOLDER} showCatalogLink />
      ))}
    </div>
  );
}
