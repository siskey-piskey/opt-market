"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { subSlug } from "./catalog/slugs";

const BASE_PATH = "/opt-market";

const MENU = [
  { href: "/", label: "Главная" },
  { href: "/catalog", label: "Каталог" },
  { href: "/cart", label: "Корзина", highlight: true },
];

function relativePath(path) {
  const p = path || "/";
  return p.startsWith(BASE_PATH) ? p.slice(BASE_PATH.length) || "/" : p;
}

function CategoryNav({ nav, current }) {
  return (
    <nav className="cat-nav">
      {nav.map((g) => {
        const groupHref = `/catalog/${g.slug}`;
        return (
          <details
            className="cat-group"
            key={g.slug}
            open={current.startsWith(`${groupHref}/`) || undefined}
          >
            <summary>
              <Link
                href={groupHref}
                className={current === groupHref ? "is-active" : undefined}
              >
                {g.name}
              </Link>
              <span className="count">{g.count}</span>
            </summary>
            <ul>
              {g.subcategories.map((sc) => {
                const href = `${groupHref}/${subSlug(sc.name)}`;
                return (
                  <li key={sc.id}>
                    <Link href={href} className={current === href ? "is-active" : undefined}>
                      {sc.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
    </nav>
  );
}

export default function Header({ nav, phone, phoneHref, maxLink, logoSrc, logoSrcSet, children }) {
  const path = usePathname() || "";
  const current = relativePath(path);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!e.target?.closest?.(".site-header")) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [current]);

  function onSearch(e) {
    e.preventDefault();
    const v = q.trim();
    if (v) router.push(`/search?q=${encodeURIComponent(v)}`);
  }

  const isActive = (href) =>
    href === "/" ? current === "/" : current === href || current.startsWith(href + "/");
  const showSidebar = current === "/" || current.startsWith("/catalog");

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="logo" aria-label="ОПТ-МАРКЕТ">
            <img src={logoSrc} srcSet={logoSrcSet} width={40} height={40} alt="ОПТ-МАРКЕТ" />
          </Link>
          <Link href="/" className="logo-tagline">
            Оптовые поставки<span className="logo-tagline-tail"> товаров для дилеров</span>
          </Link>

          <nav className="nav">
            {MENU.map((m, i) => (
              <Link
                key={i}
                href={m.href}
                className={m.highlight ? "nav-cart" : undefined}
                aria-current={isActive(m.href) ? "page" : undefined}
              >
                {m.label}
              </Link>
            ))}
          </nav>

          <form className="header-search" role="search" onSubmit={onSearch}>
            <input
              type="search"
              name="q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Поиск по каталогу"
              aria-label="Поиск по каталогу"
            />
            <button type="submit" aria-label="Найти">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <line x1="16.5" y1="16.5" x2="21" y2="21" />
              </svg>
            </button>
          </form>

          <div className="header-contacts">
            <a className="header-phone" href={phoneHref}>
              {phone}
            </a>
            <a
              className="btn"
              href={maxLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Написать в Max"
            >
              Написать в Max
            </a>
          </div>

          <button
            className="hamburger"
            type="button"
            aria-label="Меню"
            aria-expanded={open}
            aria-controls="mobile-panel"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "✕" : "Меню"}
          </button>
        </div>

        {open && (
          <div className="mobile-panel" id="mobile-panel">
            <div className="container">
              <div className="mobile-links">
                {MENU.map((m, i) => (
                  <Link
                    key={i}
                    href={m.href}
                    className={m.highlight ? "nav-cart" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {m.label}
                  </Link>
                ))}
              </div>
              <CategoryNav nav={nav} current={current} />
              <div className="mobile-links" style={{ borderBottom: "none", marginTop: "var(--space-2)" }}>
                <a href={phoneHref}>{phone}</a>
                <a href={maxLink} target="_blank" rel="noopener noreferrer">Написать в Max</a>
              </div>
            </div>
          </div>
        )}
      </header>

      <div className="container page">
        {showSidebar && (
          <details className="mobile-cats">
            <summary>Категории</summary>
            <CategoryNav nav={nav} current={current} />
          </details>
        )}
        {showSidebar && (
          <aside className="sidebar">
            <div className="sidebar-title">Категории</div>
            <CategoryNav nav={nav} current={current} />
          </aside>
        )}
        <main className="main">{children}</main>
      </div>
    </>
  );
}
