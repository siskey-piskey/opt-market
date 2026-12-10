import { notFound } from "next/navigation";
import { groups, PLACEHOLDER } from "@/data/catalog";
import seo from "@/data/seo.json";
import ProductCard from "../../../ProductCard";
import { byName, groupItems, subSections } from "../../sections";
import { subSlug } from "../../slugs";

export function generateStaticParams() {
  return groups.flatMap((g) =>
    subSections(g)
      .filter((s) => g.subcategories.some((sc) => sc.name === s.name))
      .map((s) => ({ group: g.slug, sub: subSlug(s.name) }))
  );
}

function findSub(groupSlug, sub) {
  const group = groups.find((g) => g.slug === groupSlug);
  if (!group) return {};
  return { group, subcategory: group.subcategories.find((sc) => subSlug(sc.name) === sub) };
}

export async function generateMetadata({ params }) {
  const { group, sub } = await params;
  const { subcategory } = findSub(group, sub);
  return {
    title: `${subcategory ? subcategory.name : "Каталог"} — ОПТ-МАРКЕТ`,
    description: seo.subcategories[`${group}/${sub}`],
  };
}

export default async function SubcategoryPage({ params }) {
  const { group, sub } = await params;
  const { group: found, subcategory } = findSub(group, sub);
  if (!found || !subcategory) notFound();

  const items = groupItems(found)
    .filter((p) => p.category === subcategory.name)
    .sort(byName);

  return (
    <div>
      <h1>{subcategory.name}</h1>
      <div className="cards">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} placeholder={PLACEHOLDER} />
        ))}
      </div>
    </div>
  );
}
