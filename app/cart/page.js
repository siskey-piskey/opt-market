import CartClient from "./CartClient";
import { openGraph } from "../seo";

const title = "Корзина — ОПТ-МАРКЕТ";
const description =
  "Корзина ОПТ-МАРКЕТ: выбранные позиции, количество и сумма партии. Заявка на счёт оформляется без регистрации — пришлём счёт и срок отгрузки в ответ. Заявку можно собрать из разных подкатегорий.";

export const metadata = {
  title,
  description,
  robots: { index: false, follow: true },
  openGraph: openGraph({ title, description, image: "main" }),
};

export default function CartPage() {
  return <CartClient />;
}
