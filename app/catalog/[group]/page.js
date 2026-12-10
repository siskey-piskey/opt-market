import { notFound } from "next/navigation";
import { groups } from "@/data/catalog";
import seo from "@/data/seo.json";
import { Sections, subSections } from "../sections";

export function generateStaticParams() {
  return groups.map((g) => ({ group: g.slug }));
}

export async function generateMetadata({ params }) {
  const { group } = await params;
  const found = groups.find((g) => g.slug === group);
  return {
    title: `${found ? found.name : "Каталог"} — ОПТ-МАРКЕТ`,
    description: seo.categories[group],
  };
}

export default async function GroupPage({ params }) {
  const { group } = await params;
  const found = groups.find((g) => g.slug === group);
  if (!found) notFound();

  return (
    <div>
      <h1>{found.name}</h1>
      <Sections sections={subSections(found)} />
    </div>
  );
}
