import { notFound } from "next/navigation";
import { groups, PLACEHOLDER } from "@/data/catalog";
import seo from "@/data/seo.json";
import categoryTexts from "@/data/seo-category-texts.json";
import banners from "@/data/banners.json";
import { openGraph } from "../../../seo";
import Banner from "../../../Banner";
import ProductCard from "../../../ProductCard";
import { byName, groupItems, subSections } from "../../sections";
import { subSlug } from "../../slugs";

// «Бизнес-сувениры» есть в двух группах — такому названию нужен различитель в title
const NAME_COUNT = {};
for (const g of groups) {
  for (const sc of g.subcategories) NAME_COUNT[sc.name] = (NAME_COUNT[sc.name] || 0) + 1;
}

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
  const { group: found, subcategory } = findSub(group, sub);
  if (!subcategory) return { title: "Каталог оптом — каталог ОПТ-МАРКЕТ" };

  const name =
    NAME_COUNT[subcategory.name] > 1
      ? `${subcategory.name} (${found.name})`
      : subcategory.name;

  const full = `${name} оптом — каталог ОПТ-МАРКЕТ`;
  const short = `${name} оптом — ОПТ-МАРКЕТ`;
  const title = full.length <= 60 ? full : short;
  const description = seo.subcategories[`${group}/${sub}`];

  return {
    title,
    description,
    alternates: { canonical: `/catalog/${group}/${sub}` },
    openGraph: openGraph({ title, description, image: group }),
  };
}

function TextBlock({ text }) {
  if (!text) return null;
  return (
    <div style={{ marginTop: "var(--space-3)" }}>
      {text.split("\n\n").map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}
    </div>
  );
}

export default async function SubcategoryPage({ params }) {
  const { group, sub } = await params;
  const { group: found, subcategory } = findSub(group, sub);
  if (!found || !subcategory) notFound();

  const items = groupItems(found)
    .filter((p) => p.category === subcategory.name)
    .sort(byName);

  const banner = banners.subcategories[`${group}/${sub}`];

  return (
    <div>
      {banner && (
        <Banner title={banner.title} subtitle={banner.subtitle} tone={group} />
      )}
      <h1>{subcategory.name}</h1>
      <TextBlock text={categoryTexts.subcategories[`${group}/${sub}`]} />
      <div className="cards">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} placeholder={PLACEHOLDER} />
        ))}
      </div>
    </div>
  );
}
