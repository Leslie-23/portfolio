import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteViewer from "@/components/SiteViewer";
import { EMBEDDABLE, credit } from "@/lib/embed";

export function generateStaticParams() { return EMBEDDABLE.map((w) => ({ slug: w.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const w = EMBEDDABLE.find((x) => x.slug === slug);
  // a frame around someone else's page is not content to index
  return { title: w ? `${w.name}, live` : "Live site", robots: { index: false, follow: false } };
}

export default async function View({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = EMBEDDABLE.find((x) => x.slug === slug);
  if (!w || !w.live) notFound();
  return <SiteViewer name={w.name} url={w.live} credit={credit(w)} />;
}
