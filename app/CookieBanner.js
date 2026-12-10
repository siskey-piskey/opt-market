"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "opt-market-cookie-consent";

export default function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setShow(true);
    } catch {
      setShow(true);
    }
  }, []);

  function accept() {
    try {
      localStorage.setItem(KEY, "accepted");
    } catch {}
    setShow(false);
  }

  if (!show) return null;

  return (
    <div className="cookie-banner" role="dialog" aria-label="Использование cookie">
      <div className="container cookie-banner-inner">
        <p>
          Мы используем cookie и локальное хранилище, чтобы корзина и заявки
          работали корректно. Подробнее — в разделе{" "}
          <Link href="/info/cookies">Cookies</Link>.
        </p>
        <div className="cookie-banner-actions">
          <button className="btn" type="button" onClick={accept}>
            Принять
          </button>
          <Link className="btn-outline" href="/info/cookies">
            Настройки
          </Link>
        </div>
      </div>
    </div>
  );
}
