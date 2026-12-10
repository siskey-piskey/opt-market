"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const BASE_PATH = "/opt-market";

const MENU = [
  { href: "/", label: "Главная" },
  { href: "/catalog", label: "Каталог" },
  { href: "/catalog", label: "Спорт и туризм" },
  { href: "/cart", label: "Корзина" },
  { href: "/cart", label: "Заявка" },
  { href: "/develop", label: "В разработке" },
];

function relativePath(path) {
  const p = path || "/";
  return p.startsWith(BASE_PATH) ? p.slice(BASE_PATH.length) || "/" : p;
}

function CategoryNav({ nav }) {
  return (
    <nav className="cat-nav">
      {nav.map((g) => (
        <details className="cat-group" key={g.slug}>
          <summary>
            <span>{g.name}</span>
            <span className="count">{g.count}</span>
          </summary>
          <ul>
            {g.subcategories.map((sc) => (
              <li key={sc.id}>
                <Link href="/catalog">{sc.name}</Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </nav>
  );
}

export default function Header({ nav, phone, phoneHref, maxLink, logoSrc, children }) {
  const path = usePathname() || "";
  const current = relativePath(path);
  const [open, setOpen] = useState(false);

  const isActive = (href) =>
    href === "/" ? current === "/" : current === href || current.startsWith(href + "/");
  const showSidebar = current === "/" || current === "/catalog";

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="logo" aria-label="ОПТ-МАРКЕТ">
            <img src={logoSrc} alt="ОПТ-МАРКЕТ" />
          </Link>

          <nav className="nav">
            {MENU.map((m, i) => (
              <Link
                key={i}
                href={m.href}
                aria-current={isActive(m.href) ? "page" : undefined}
              >
                {m.label}
              </Link>
            ))}
          </nav>

          <div className="header-contacts">
            <a className="header-phone" href={phoneHref}>
              {phone}
            </a>
            <a className="btn" href={maxLink} target="_blank" rel="noopener noreferrer">
              Написать в Max
            </a>
          </div>

          <button
            className="hamburger"
            type="button"
            aria-label="Меню"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>

        {open && (
          <div className="mobile-panel">
            <div className="container">
              <div className="mobile-links">
                {MENU.map((m, i) => (
                  <Link key={i} href={m.href} onClick={() => setOpen(false)}>
                    {m.label}
                  </Link>
                ))}
              </div>
              <CategoryNav nav={nav} />
              <div className="mobile-links" style={{ borderBottom: "none", marginTop: 8 }}>
                <a href={phoneHref}>{phone}</a>
                <a href={maxLink} target="_blank" rel="noopener noreferrer">Написать в Max</a>
              </div>
            </div>
          </div>
        )}
      </header>

      <div className="container page">
        {showSidebar && (
          <aside className="sidebar">
            <div className="sidebar-title">Категории</div>
            <CategoryNav nav={nav} />
          </aside>
        )}
        <main className="main">{children}</main>
      </div>
    </>
  );
}
