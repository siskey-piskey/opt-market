import { openGraph } from "../../seo";
import Banner from "../../Banner";
import banners from "@/data/banners.json";
import Link from "next/link";

const meta = {
  title: "Контакты — ОПТ-МАРКЕТ",
  description:
    "Контакты ОПТ-МАРКЕТ: телефон +7 (925) 176-63-34, почта siskey@yandex.ru, режим работы Пн–Пт 9:00–18:00 и чат в Max. Отвечаем в течение рабочего дня, поможем с заказом.",
};
export const metadata = { ...meta, alternates: { canonical: "/info/kontakty" }, openGraph: openGraph({ ...meta, image: "info" }) };

export default function Page() {
  return (
    <article className="info">
      <Banner compact tone="info" title={banners.info["kontakty"].title} subtitle={banners.info["kontakty"].subtitle} />
      <h1>Контакты</h1>

      <h2>Телефон и email</h2>
      <p>
        <a href="tel:+79251766334">+7 (925) 176-63-34</a>,{" "}
        <a href="mailto:siskey@yandex.ru">siskey@yandex.ru</a>.
      </p>

      <h2>Режим работы</h2>
      <p>Пн–Пт, 9:00–18:00.</p>

      <h2>Написать в Max</h2>
      <p>
        Удобнее в чат — кнопка «Написать в Max» в шапке и футере. На заявку
        отвечаем в течение рабочего дня.
      </p>

      <h2>Адрес</h2>
      <p>г. Москва.</p>

      <p>
        Смотрите также <Link href="/info/oplata">«Оплату»</Link> и{" "}
        <Link href="/info/dostavka">«Доставку»</Link>.
      </p>
    </article>
  );
}
