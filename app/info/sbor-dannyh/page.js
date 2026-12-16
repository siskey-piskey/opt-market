import { openGraph } from "../../seo";
import Banner from "../../Banner";
import banners from "@/data/banners.json";
import Link from "next/link";

const meta = {
  title: "Сбор данных — ОПТ-МАРКЕТ",
  description:
    "Что собирает сайт ОПТ-МАРКЕТ: данные форм заявки и корзины, локальное хранилище браузера. Кому и для чего передаются данные при оформлении заказа и как их удалить.",
};
export const metadata = { ...meta, alternates: { canonical: "/info/sbor-dannyh" }, openGraph: openGraph({ ...meta, image: "info" }) };

export default function Page() {
  return (
    <article className="info">
      <Banner compact tone="info" title={banners.info["sbor-dannyh"].title} subtitle={banners.info["sbor-dannyh"].subtitle} />
      <h1>Сбор данных</h1>
      <p>Что сайт собирает, зачем и с кем делится — коротко и по делу.</p>

      <h2>Что собирается на сайте</h2>
      <p>
        Данные, которые вы оставляете в формах: имя, телефон, email, город
        доставки и комментарий. Дополнительно браузер сохраняет корзину и
        отправленные заявки.
      </p>

      <h2>Формы заявки и корзины</h2>
      <p>
        Форма заявки открывается в корзине при оформлении запроса счёта. Данные
        из формы используем только для обработки заявки.
      </p>

      <h2>Cookie и данные сессии</h2>
      <p>
        Аналитических cookie нет. Для корзины и заявок используется локальное
        хранилище браузера (localStorage); данные хранятся на устройстве.
      </p>

      <h2>Кому передаём данные</h2>
      <p>
        Для доставки данные заявки передаём транспортной компании (Деловые Линии,
        СДЭК, Почта России, Яндекс.Доставка). Платёжные данные при оплате
        обрабатывает банк или платёжный сервис — данные карт мы не храним.
      </p>

      <p>
        Смотрите также{" "}
        <Link href="/info/politika-konfidencialnosti">
          «Политику конфиденциальности»
        </Link>{" "}
        и <Link href="/info/cookies">«Cookies»</Link>.
      </p>
    </article>
  );
}
