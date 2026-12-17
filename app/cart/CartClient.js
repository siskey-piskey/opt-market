"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { EMAIL as ORDER_EMAIL, MAX_LINK, WEB3FORMS_KEY } from "../siteConfig";

const CART_KEY = "opt-market-cart";
const ORDERS_KEY = "opt-orders";
const BASE_PATH = "/opt-market";
const PLACEHOLDER = `${BASE_PATH}/img/placeholder.svg`;
// на CDN Сима-Лэнд доступны только 400 и 700 px — миниатюре хватает 400
const thumbSrc = (src) => src.replace(/\/(\d+)\.jpg(\?.*)?$/, "/400.jpg$2");

const fmt = (n) =>
  Number(n).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function nextOrderNumber(orders) {
  const max = orders.reduce((m, o) => {
    const num = parseInt(String((o && o.number) || "").replace(/\D/g, ""), 10);
    return Number.isFinite(num) && num > m ? num : m;
  }, 0);
  return "ZV-" + String(max + 1).padStart(4, "0");
}

export default function CartClient() {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", city: "", comment: "", agree: false });
  const [errors, setErrors] = useState({});
  const [orderNumber, setOrderNumber] = useState(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [mailtoHref, setMailtoHref] = useState("");
  const [photos, setPhotos] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch(`${BASE_PATH}/data/cart-photos.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((map) => {
        if (alive && map && typeof map === "object") setPhotos(map);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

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
  }

  function setQty(id, value) {
    const digits = String(value).replace(/\D/g, "").slice(0, 6);
    const next = items.map((i) =>
      i.id === id ? { ...i, qty: digits === "" ? "" : Math.max(1, Number(digits)) } : i
    );
    setItems(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }

  function normalizeQty(id) {
    const item = items.find((i) => i.id === id);
    if (item && !Number(item.qty)) {
      persist(items.map((i) => (i.id === id ? { ...i, qty: 1 } : i)));
    }
  }

  function clearCart() {
    persist([]);
    setShowForm(false);
  }

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  }

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = "Укажите имя";
    const digits = form.phone.replace(/\D/g, "");
    if (!form.phone.trim()) errs.phone = "Укажите телефон";
    else if (digits.length < 10) errs.phone = "Телефон — не менее 10 цифр";
    if (!form.agree) errs.agree = "Отметьте согласие на обработку данных";
    return errs;
  }

  async function submit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    let orders = [];
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      orders = Array.isArray(parsed) ? parsed : [];
    } catch {
      orders = [];
    }

    const number = nextOrderNumber(orders);
    const contact = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      comment: form.comment.trim(),
    };
    const order = { number, date: new Date().toISOString(), items, total, contact };
    localStorage.setItem(ORDERS_KEY, JSON.stringify([...orders, order]));

    const lines = items.map((i) => `${i.name} — ${i.qty} шт. × ${fmt(i.price)} ₽`).join("\n");
    const subject = `Заявка с сайта, корзина №${number}`;
    const bodyText =
      `Заявка ${number}\n\n${lines}\n\nИтого: ${fmt(total)} ₽\n\n` +
      `Имя: ${contact.name}\nТелефон: ${contact.phone}\nГород: ${contact.city}\nКомментарий: ${contact.comment}`;
    setMailtoHref(
      `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`
    );

    setSending(true);
    setSendError("");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject,
          from_name: "ОПТ-МАРКЕТ",
          "Имя": contact.name,
          "Телефон": contact.phone,
          "Город": contact.city,
          "Комментарий": contact.comment,
          "Заявка": lines,
          "Итого": `${fmt(total)} ₽`,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!(res.ok && data && data.success)) {
        throw new Error((data && data.message) || `HTTP ${res.status}`);
      }
    } catch (err) {
      setSendError(err && err.message ? err.message : "сеть недоступна");
    }
    setSending(false);

    persist([]);
    setForm({ name: "", phone: "", city: "", comment: "", agree: false });
    setErrors({});
    setShowForm(false);
    setOrderNumber(number);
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

  if (orderNumber) {
    return (
      <div>
        <h1>Заявка</h1>
        <div className="stub">
          <p>Заявка №{orderNumber} принята.</p>
          {sendError ? (
            <p style={{ color: "var(--danger)" }}>
              Не удалось отправить автоматически ({sendError}). Заявка сохранена —
              отправьте её вручную, чтобы мы точно её получили.
            </p>
          ) : (
            <p>Мы свяжемся с вами в течение рабочего дня.</p>
          )}
          <div className="card-actions" style={{ justifyContent: "center", marginTop: 12 }}>
            <a className="btn" href={MAX_LINK} target="_blank" rel="noopener noreferrer">
              Отправить в Max
            </a>
            <a className="btn-outline" href={mailtoHref}>
              Дублировать на почту
            </a>
          </div>
          <p style={{ marginTop: 12 }}>
            <Link href="/catalog">Вернуться в каталог</Link>
          </p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div>
        <h1>Корзина</h1>
        <div className="stub stub-left">
          <p>Корзина пуста</p>
          <Link className="btn" href="/catalog">
            Перейти в каталог
          </Link>
        </div>
      </div>
    );
  }

  const fieldStyle = { display: "block", width: "100%", padding: "6px 8px", marginTop: 4 };
  const errStyle = { color: "var(--danger)", fontSize: "var(--fs-caption)" };

  return (
    <div>
      <h1>Корзина</h1>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
        {items.map((i) => {
          const qty = Number(i.qty) || 0;
          const unit = i.unit || "шт.";
          return (
            <div
              className="card"
              key={i.id}
              style={{
                display: "flex",
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 16,
                alignItems: "center",
              }}
            >
              <div
                style={{
                  flex: 1,
                  minWidth: 200,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <img
                  src={photos && photos[i.id] ? thumbSrc(photos[i.id]) : PLACEHOLDER}
                  alt={i.name}
                  width={72}
                  height={72}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith("placeholder.svg")) {
                      e.currentTarget.src = PLACEHOLDER;
                    }
                  }}
                  style={{
                    flex: "0 0 auto",
                    width: 72,
                    height: 72,
                    marginBottom: 0,
                    objectFit: "contain",
                    borderRadius: 6,
                    background: "#fff",
                    border: "1px solid var(--border)",
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <h3>{i.name}</h3>
                  <div className="min">
                    {fmt(i.price)} ₽ / {unit}
                  </div>
                </div>
              </div>

              <div
                className="cart-row-controls"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    className="btn-outline qty-btn"
                    onClick={() => changeQty(i.id, -1)}
                    aria-label="Уменьшить количество"
                  >
                    −
                  </button>
                  <input
                    className="qty-input"
                    type="text"
                    inputMode="numeric"
                    value={i.qty ?? ""}
                    onChange={(e) => setQty(i.id, e.target.value)}
                    onBlur={() => normalizeQty(i.id)}
                    aria-label="Количество, шт."
                  />
                  <button
                    className="btn-outline qty-btn"
                    onClick={() => changeQty(i.id, 1)}
                    aria-label="Увеличить количество"
                  >
                    +
                  </button>
                  <span style={{ color: "var(--muted)" }}>{unit}</span>
                </div>

                <div className="price" style={{ minWidth: 120, textAlign: "right" }}>
                  {fmt(Number(i.price) * qty)} ₽
                </div>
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
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 16,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div className="price" style={{ fontSize: "var(--fs-price)" }}>
          Итого: {fmt(total)} ₽
        </div>
        {!showForm && (
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <button className="btn" style={{ marginTop: 0 }} onClick={() => setShowForm(true)}>
              Запросить счёт
            </button>
            <button className="btn-outline" style={{ marginTop: 0 }} onClick={clearCart}>
              Очистить корзину
            </button>
          </div>
        )}
      </div>

      {showForm && (
        <form className="card order-form" style={{ marginTop: 16 }} onSubmit={submit}>
          <h3>Запрос счёта</h3>

          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
            <label>
              Имя *
              <input
                style={fieldStyle}
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
              />
              {errors.name && <span style={errStyle}>{errors.name}</span>}
            </label>

            <label>
              Телефон *
              <input
                style={fieldStyle}
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="+7 900 000-00-00"
              />
              {errors.phone && <span style={errStyle}>{errors.phone}</span>}
            </label>

            <label>
              Город доставки
              <input
                style={fieldStyle}
                value={form.city}
                onChange={(e) => setField("city", e.target.value)}
              />
            </label>

            <label>
              Комментарий и ваш e-mail (по желанию)
              <textarea
                style={{ ...fieldStyle, minHeight: 80 }}
                value={form.comment}
                onChange={(e) => setField("comment", e.target.value)}
              />
            </label>
          </div>

          <label className="consent" style={{ display: "block", marginTop: 12 }}>
            <input
              type="checkbox"
              checked={!!form.agree}
              onChange={(e) => setField("agree", e.target.checked)}
            />{" "}
            Согласен на обработку персональных данных —{" "}
            <Link href="/info/politika-konfidencialnosti">Политика конфиденциальности</Link>
          </label>
          {errors.agree && <span style={errStyle}>{errors.agree}</span>}

          <div className="order-form-actions">
            <button type="submit" className="btn btn-block" style={{ marginTop: 16 }} disabled={sending}>
              {sending ? "Отправка…" : "Запросить счёт"}
            </button>
            <button
              type="button"
              className="btn-outline"
              style={{ marginTop: 16 }}
              onClick={() => {
                setShowForm(false);
                setErrors({});
              }}
            >
              Отмена
            </button>
          </div>
        </form>
      )}

      <Link className="btn-outline" href="/catalog" style={{ marginTop: "var(--space-5)" }}>
        ← Назад в каталог
      </Link>
    </div>
  );
}
