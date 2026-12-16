import { openGraph } from "../../seo";
import Banner from "../../Banner";
import banners from "@/data/banners.json";
import Link from "next/link";

const meta = {
  title: "Cookies — ОПТ-МАРКЕТ",
  description:
    "Какие cookie и localStorage использует ОПТ-МАРКЕТ: аналитики и рекламы нет, корзина и заявки хранятся только в браузере. Как очистить данные и отключить cookie.",
};
export const metadata = { ...meta, alternates: { canonical: "/info/cookies" }, openGraph: openGraph({ ...meta, image: "info" }) };

export default function Page() {
  return (
    <article className="info">
      <Banner compact tone="info" title={banners.info["cookies"].title} subtitle={banners.info["cookies"].subtitle} />
      <h1>Cookies</h1>
      <p>Коротко: какие данные сайт хранит в вашем браузере, зачем и как их убрать.</p>

      <h2>Какие cookie использует сайт</h2>
      <p>
        Рекламных и аналитических cookie нет — сторонние сервисы аналитики и
        трекинга мы не подключали. Корзина и отправленные заявки живут в
        локальном хранилище браузера (localStorage).
      </p>

      <h2>Зачем они нужны</h2>
      <p>
        Чтобы корзина не пропадала при переходах между страницами, а заявка
        сохранялась до отправки. Всё остаётся на вашем устройстве.
      </p>

      <h2>Что уходит на сервер</h2>
      <p>
        Только отправленная вами заявка: её получаем через сервис Web3Forms на
        siskey@yandex.ru. На этот же адрес пишите по возвратам и общим вопросам.
      </p>

      <h2>Как отключить в браузере</h2>
      <p>
        Очистить локальное хранилище и cookie можно в настройках браузера —
        раздел «Конфиденциальность» или «Данные сайтов». После очистки корзина
        обнулится, а сохранённые заявки удалятся.
      </p>

      <p>
        Смотрите также{" "}
        <Link href="/info/politika-konfidencialnosti">
          «Политику конфиденциальности»
        </Link>{" "}
        и <Link href="/info/sbor-dannyh">«Сбор данных»</Link>.
      </p>
    </article>
  );
}
