import CartClient from "./CartClient";
import { openGraph } from "../seo";

const title = "Корзина — ОПТ-МАРКЕТ";
const description =
  "Корзина ОПТ-МАРКЕТ: выбранные позиции, количество и сумма партии. Заявка на счёт оформляется без регистрации.";

export const metadata = {
  title,
  description,
  openGraph: openGraph({ title, description, image: "main" }),
};

export default function CartPage() {
  return <CartClient />;
}
