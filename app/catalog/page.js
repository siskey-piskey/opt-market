import { groups } from "@/data/catalog";
import { Sections, subSections } from "./sections";

export default function CatalogPage() {
  return (
    <div>
      <h1>Каталог</h1>
      <p>Все позиции в наличии. Цены указаны за единицу товара.</p>
      {groups.map((g) => {
        const sections = subSections(g);
        if (!sections.length) return null;
        return (
          <section key={g.slug}>
            <h2>{g.name}</h2>
            <Sections sections={sections} />
          </section>
        );
      })}
    </div>
  );
}
