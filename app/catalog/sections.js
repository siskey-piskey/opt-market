import { products, PLACEHOLDER } from "@/data/catalog";
import ProductCard from "../ProductCard";

export const byName = (a, b) => a.name.localeCompare(b.name, "ru");

export function groupItems(group) {
  return products.filter((p) => Array.isArray(p.groups) && p.groups.includes(group.slug));
}

export function subSections(group) {
  const bySub = new Map();
  for (const p of groupItems(group)) {
    const key = p.category || "";
    if (!bySub.has(key)) bySub.set(key, []);
    bySub.get(key).push(p);
  }
  const order = group.subcategories.map((sc) => sc.name);
  const names = [
    ...order.filter((n) => bySub.has(n)),
    ...[...bySub.keys()]
      .filter((n) => !order.includes(n))
      .sort((a, b) => a.localeCompare(b, "ru")),
  ];
  return names.map((name) => ({ name, items: bySub.get(name).sort(byName) }));
}

export function Sections({ sections }) {
  return (
    <>
      {sections.map((s) => (
        <div key={s.name}>
          <h3 className="cat-sub">{s.name}</h3>
          <div className="cards">
            {s.items.map((p) => (
              <ProductCard key={p.id} product={p} placeholder={PLACEHOLDER} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
