import { openGraph } from "../../seo";
import Banner from "../../Banner";
import banners from "@/data/banners.json";
import Link from "next/link";

const meta = {
  title: "Права на контент — ОПТ-МАРКЕТ",
  description:
    "Права на контент сайта ОПТ-МАРКЕТ: тексты и оформление принадлежат магазину, фото товаров предоставлены поставщиками. Условия использования материалов сайта.",
};
export const metadata = { ...meta, alternates: { canonical: "/info/prava-na-kontent" }, openGraph: openGraph({ ...meta, image: "info" }) };

export default function Page() {
  return (
    <article className="info">
      <Banner compact tone="info" title={banners.info["prava-na-kontent"].title} subtitle={banners.info["prava-na-kontent"].subtitle} />
      <h1>Права на контент</h1>

      <h2>Тексты и фото сайта</h2>
      <p>Тексты и оформление сайта — собственность ОПТ-МАРКЕТ.</p>

      <h2>Фото товаров</h2>
      <p>
        Фотографии товаров предоставлены поставщиками и используются на сайте для
        описания товаров.
      </p>

      <h2>Использование материалов</h2>
      <p>
        Материалы сайта можно использовать только со ссылкой на источник и с
        разрешения правообладателя.
      </p>

      <p>
        Смотрите также <Link href="/info/oferta">«Оферту»</Link> и{" "}
        <Link href="/info/politika-konfidencialnosti">
          «Политику конфиденциальности»
        </Link>
        .
      </p>
    </article>
  );
}
