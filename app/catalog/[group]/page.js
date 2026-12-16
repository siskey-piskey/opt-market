import { notFound } from "next/navigation";
import { groups } from "@/data/catalog";
import seo from "@/data/seo.json";
import categoryTexts from "@/data/seo-category-texts.json";
import banners from "@/data/banners.json";
import { openGraph, breadcrumbLd, itemListLd, fitTitle, countWord } from "../../seo";
import Banner from "../../Banner";
import { Sections, subSections } from "../sections";

export function generateStaticParams() {
  return groups.map((g) => ({ group: g.slug }));
}

export async function generateMetadata({ params }) {
  const { group } = await params;
  const found = groups.find((g) => g.slug === group);
  const name = found ? found.name : "Каталог";
  const count = found ? subSections(found).reduce((n, s) => n + s.items.length, 0) : 0;
  const title = fitTitle([
    `${name} оптом — каталог ОПТ-МАРКЕТ: ${count} ${countWord(count)} с доставкой по России`,
    `${name} оптом от 1 партии — каталог ОПТ-МАРКЕТ: ${count} ${countWord(count)} с доставкой по России`,
    `${name} оптом — каталог ОПТ-МАРКЕТ: ${count} ${countWord(count)} в наличии`,
    `${name} оптом — каталог ОПТ-МАРКЕТ: ${count} ${countWord(count)}`,
    `${name} оптом — каталог ОПТ-МАРКЕТ`,
  ]);
  return {
    title,
    description: seo.categories[group],
    alternates: { canonical: `/catalog/${group}` },
    openGraph: openGraph({
      title,
      description: seo.categories[group],
      image: group,
    }),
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

export default async function GroupPage({ params }) {
  const { group } = await params;
  const found = groups.find((g) => g.slug === group);
  if (!found) notFound();

  const banner = banners.categories[group];
  const sections = subSections(found);
  const items = sections.flatMap((s) => s.items);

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
            ])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd(items)) }}
      />
      {banner && <Banner title={banner.title} subtitle={banner.subtitle} tone={group} />}
      <h1>{found.name}</h1>
      <TextBlock text={categoryTexts.categories[group]} />
      <Sections sections={sections} />
    </div>
  );
}
