import { notFound } from "next/navigation";
import { groups } from "@/data/catalog";
import seo from "@/data/seo.json";
import categoryTexts from "@/data/seo-category-texts.json";
import banners from "@/data/banners.json";
import { openGraph } from "../../seo";
import Banner from "../../Banner";
import { Sections, subSections } from "../sections";

export function generateStaticParams() {
  return groups.map((g) => ({ group: g.slug }));
}

export async function generateMetadata({ params }) {
  const { group } = await params;
  const found = groups.find((g) => g.slug === group);
  const name = found ? found.name : "Каталог";
  const full = `${name} оптом — каталог ОПТ-МАРКЕТ`;
  const title = full.length <= 60 ? full : `${name} оптом — ОПТ-МАРКЕТ`;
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

  return (
    <div>
      {banner && <Banner title={banner.title} subtitle={banner.subtitle} tone={group} />}
      <h1>{found.name}</h1>
      <TextBlock text={categoryTexts.categories[group]} />
      <Sections sections={subSections(found)} />
    </div>
  );
}
