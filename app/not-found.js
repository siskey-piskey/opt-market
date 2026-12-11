import Link from "next/link";

export const metadata = {
  title: "Страница не найдена — ОПТ-МАРКЕТ",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div>
      <h1>Страница не найдена</h1>
      <div className="stub">
        <p>Такой страницы нет или она переехала — возможно, ссылка устарела.</p>
        <p>Каталог, цены и условия работы на месте:</p>
        <div className="card-actions" style={{ justifyContent: "center" }}>
          <Link className="btn" href="/catalog">
            Перейти в каталог
          </Link>
          <Link className="btn-outline" href="/">
            На главную
          </Link>
        </div>
      </div>
    </div>
  );
}
