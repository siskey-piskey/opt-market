import CartClient from "./CartClient";

export const metadata = {
  title: "Корзина — ОПТ-МАРКЕТ",
  description:
    "Корзина ОПТ-МАРКЕТ: выбранные позиции, количество и сумма партии. Заявка на счёт оформляется без регистрации.",
};

export default function CartPage() {
  return <CartClient />;
}
