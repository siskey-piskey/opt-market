import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "ОПТ-МАРКЕТ — оптовые поставки",
  description: "Оптовый магазин строительных материалов и хозтоваров",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="logo">ОПТ-МАРКЕТ</Link>
            <nav className="nav">
              <Link href="/">Главная</Link>
              <Link href="/catalog">Каталог</Link>
              <Link href="/cart">Корзина</Link>
              <Link href="/order">Заявка</Link>
              <Link href="/develop">В разработке</Link>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <div className="container">
            ОПТ-МАРКЕТ © 2026. Оптовые поставки строительных материалов и хозтоваров.
          </div>
        </footer>
      </body>
    </html>
  );
}
