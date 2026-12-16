import { openGraph } from "../../seo";
import Banner from "../../Banner";
import banners from "@/data/banners.json";
import Link from "next/link";

const meta = {
  title: "Политика конфиденциальности — ОПТ-МАРКЕТ",
  description:
    "Как ОПТ-МАРКЕТ обрабатывает персональные данные по 152-ФЗ: что берём из формы заявки, зачем это нужно, сколько храним и как отозвать согласие на обработку.",
};
export const metadata = { ...meta, alternates: { canonical: "/info/politika-konfidencialnosti" }, openGraph: openGraph({ ...meta, image: "info" }) };

export default function Page() {
  return (
    <article className="info">
      <Banner compact tone="info" title={banners.info["politika-konfidencialnosti"].title} subtitle={banners.info["politika-konfidencialnosti"].subtitle} />
      <h1>Политика конфиденциальности</h1>
      <p>
        Политика объясняет, какие данные о вас мы собираем на сайте и что с ними
        делаем.
      </p>

      <h2>Какие данные мы собираем</h2>
      <p>
        Из формы заявки: имя, телефон, email, город доставки и комментарий.
        Больше ничего не запрашиваем.
      </p>

      <h2>Цели обработки</h2>
      <p>
        Оформить и подтвердить заявку, связаться с вами, отгрузить и доставить
        заказ.
      </p>

      <h2>Правовые основания</h2>
      <p>
        Ваше согласие (чекбокс в форме) и исполнение договора.
      </p>

      <h2>Сроки хранения</h2>
      <p>
        Храним не дольше, чем нужно для заказа и требований закона.
      </p>

      <h2>Права субъекта персональных данных</h2>
      <p>
        Вы вправе запросить доступ к своим данным, уточнить, заблокировать или
        удалить их.
      </p>

      <h2>Как отозвать согласие</h2>
      <p>
        Напишите на siskey@yandex.ru — обработку прекратим, если нет других
        законных оснований. На этот же адрес приходят заявки с сайта и письма по
        возвратам.
      </p>

      <h2>Контакты оператора</h2>
      <p>
        Оператор — ИП Артамонов Игорь Владимирович, ИНН 110380889978,
        siskey@yandex.ru.
      </p>

      <p>
        Смотрите также <Link href="/info/sbor-dannyh">«Сбор данных»</Link> и{" "}
        <Link href="/info/cookies">«Cookies»</Link>.
      </p>
    </article>
  );
}
