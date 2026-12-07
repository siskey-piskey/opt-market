import Link from "next/link";

export default function OrderPage() {
  return (
    <div>
      <h1>Заявка</h1>
      <div className="stub">
        <p>Раздел в разработке. Здесь появится форма оформления заявки на отгрузку.</p>
        <Link className="btn-outline" href="/catalog">В каталог</Link>
      </div>
    </div>
  );
}
