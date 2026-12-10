"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { products, PLACEHOLDER } from "@/data/catalog";
import ProductCard from "../ProductCard";

export default function SearchClient() {
  const sp = useSearchParams();
  const q = (sp.get("q") || "").trim();
  const needle = q.toLowerCase();
  const items = needle ? products.filter((p) => p.name.toLowerCase().includes(needle)) : [];

  useEffect(() => {
    document.title = q ? `Поиск: «${q}» — ОПТ-МАРКЕТ` : "Поиск — ОПТ-МАРКЕТ";
  }, [q]);

  return (
    <div>
      <h1>Поиск</h1>
      {!q ? (
        <p>Введите запрос в поле поиска в шапке.</p>
      ) : items.length === 0 ? (
        <div className="stub">
          <p>Ничего не нашлось по запросу «{q}»</p>
          <Link className="btn" href="/catalog">
            Перейти в каталог
          </Link>
        </div>
      ) : (
        <>
          <p style={{ color: "var(--muted)", fontSize: "var(--fs-caption)" }}>
            Найдено: {items.length}
          </p>
          <div className="cards">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} placeholder={PLACEHOLDER} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
