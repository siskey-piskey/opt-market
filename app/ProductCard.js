"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { subSlug } from "./catalog/slugs";

const CART_KEY = "opt-market-cart";

const fmt = (n) =>
  Number(n).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ProductCard({ product, placeholder, showCatalogLink = false }) {
  const p = product;
  const [added, setAdded] = useState(false);
  const src = p.photo || placeholder;

  function addToCart() {
    const raw = localStorage.getItem(CART_KEY);
    let cart = [];
    try {
      cart = raw ? JSON.parse(raw) : [];
    } catch {
      cart = [];
    }
    const qty = Number(p.minBatch) || 1;
    const existing = cart.find((c) => c.id === p.id);
    if (existing) {
      existing.qty = Number(existing.qty || 0) + qty;
    } else {
      cart.push({ id: p.id, name: p.name, price: p.price, qty });
    }
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    setAdded(true);
  }

  return (
    <div className="card">
      <Link href={`/product/${p.id}`} className="card-img">
        <Image
          src={src}
          alt={`${p.name} — ${p.category}`}
          width={700}
          height={700}
          sizes="(max-width: 479px) 100vw, (max-width: 768px) 50vw, 230px"
        />
      </Link>
      <div className="cat">{p.category}</div>
      <h3>
        <Link href={`/product/${p.id}`}>{p.name}</Link>
      </h3>
      <div className="price">{fmt(p.price)} ₽</div>
      <div className="min">
        мин. партия: {p.minBatch} · за партию: {fmt(p.price * p.minBatch)} ₽
      </div>
      <div className="card-actions">
        <button className="btn" type="button" onClick={addToCart}>
          В корзину
        </button>
        <Link className="btn-outline" href={`/product/${p.id}`}>
          Подробнее
        </Link>
        {showCatalogLink && (
          <Link
            className="btn-outline"
            href={`/catalog/${p.groups?.[0]}/${subSlug(p.category)}`}
          >
            Найти в каталоге
          </Link>
        )}
      </div>
      {added && (
        <div className="card-added">
          <span>Добавлено</span>
          <Link className="btn" href="/cart">
            Перейти в корзину
          </Link>
        </div>
      )}
    </div>
  );
}
