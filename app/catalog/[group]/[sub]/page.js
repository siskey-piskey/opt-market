import { notFound } from "next/navigation";
import Link from "next/link";
import { groups, PLACEHOLDER } from "@/data/catalog";
import seo from "@/data/seo.json";
import categoryTexts from "@/data/seo-category-texts.json";
import banners from "@/data/banners.json";
import { openGraph, breadcrumbLd, itemListLd, fitTitle, countWord } from "../../../seo";
import Banner from "../../../Banner";
import ProductCard from "../../../ProductCard";
import { byName, groupItems, subSections } from "../../sections";
import { subSlug } from "../../slugs";

// перелинковка новых разделов на смежные (ТЗ SEO, п.4.2)
const RELATED = {
  "home/odnorazovaya-posuda-i-upakovka": ["home/hoztovary"],
  "stationery/kalendari": ["gifts/magnity-i-znachki"],
  "kids/tvorchestvo": ["kids/igrushki"],
};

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

  const count = groupItems(found).filter((p) => p.category === subcategory.name).length;
  const title = fitTitle([
    `${name} оптом — каталог ОПТ-МАРКЕТ: ${count} ${countWord(count)} с доставкой по России`,
    `${name} оптом от 1 партии — каталог ОПТ-МАРКЕТ: ${count} ${countWord(count)} с доставкой по России`,
    `${name} оптом — каталог ОПТ-МАРКЕТ: ${count} ${countWord(count)} в наличии`,
    `${name} оптом — каталог ОПТ-МАРКЕТ: ${count} ${countWord(count)}`,
    `${name} оптом — каталог ОПТ-МАРКЕТ`,
  ]);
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

  const siblings = found.subcategories
    .filter((sc) => sc.name !== subcategory.name)
    .map((sc) => ({
      name: sc.name,
      href: `/catalog/${group}/${subSlug(sc.name)}`,
      count: groupItems(found).filter((p) => p.category === sc.name).length,
    }))
    .filter((r) => r.count > 0);

  const related = [];
  for (const extra of RELATED[`${group}/${sub}`] || []) {
    const [g2, s2] = extra.split("/");
    const g2obj = groups.find((x) => x.slug === g2);
    const sc2 = g2obj && g2obj.subcategories.find((sc) => subSlug(sc.name) === s2);
    if (sc2) related.push({ name: sc2.name, href: `/catalog/${g2}/${s2}` });
  }
  for (const s of siblings) {
    if (related.length >= 2) break;
    if (!related.some((r) => r.href === s.href)) related.push({ name: s.name, href: s.href });
  }

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbLd([
              { name: "Главная", path: "/" },
              { name: "Каталог", path: "/catalog" },
              { name: found.name, path: `/catalog/${group}` },
              { name: subcategory.name, path: `/catalog/${group}/${sub}` },
            ])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd(items)) }}
      />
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
      {related.length > 0 && (
        <p style={{ marginTop: "var(--space-4)" }}>
          Смотрите также:{" "}
          {related.map((r, i) => (
            <span key={r.href}>
              {i > 0 ? ", " : ""}
              <Link href={r.href}>{r.name}</Link>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
