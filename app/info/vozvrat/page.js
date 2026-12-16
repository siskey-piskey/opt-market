import { openGraph } from "../../seo";
import Banner from "../../Banner";
import banners from "@/data/banners.json";
import Link from "next/link";

const meta = {
  title: "Возврат и обмен — ОПТ-МАРКЕТ",
  description:
    "Возврат и обмен оптового заказа в ОПТ-МАРКЕТ — по законодательству РФ и условиям оферты. Как оформить возврат, какие сроки и куда обратиться за помощью.",
};
export const metadata = { ...meta, alternates: { canonical: "/info/vozvrat" }, openGraph: openGraph({ ...meta, image: "info" }) };

export default function Page() {
  return (
    <article className="info">
      <Banner compact tone="info" title={banners.info["vozvrat"].title} subtitle={banners.info["vozvrat"].subtitle} />
      <h1>Возврат и обмен</h1>
      <p>Возврат и обмен — по закону РФ и по договору (оферте).</p>

      <h2>Условия по оферте</h2>
      <p>
        Работаем с юрлицами и ИП, поэтому возврат и обмен идут по договору, а не
        по правилам розничной торговли. Порядок действий — в оферте. Конкретные
        условия — в счёте и подтверждении заявки.
      </p>

      <h2>Что можно вернуть</h2>
      <p>Возврат и обмен — по закону РФ и условиям договора; порядок согласуем в переписке по вашей заявке.</p>

      <h2>Как оформить возврат</h2>
      <p>
        Напишите в Max или на siskey@yandex.ru: номер заявки, позиции и причину.
        Менеджер свяжется и согласует порядок.
      </p>

      <p>
        Смотрите также <Link href="/info/oferta">«Оферту»</Link> и{" "}
        <Link href="/info/oplata">«Оплату»</Link>.
      </p>
    </article>
  );
}
