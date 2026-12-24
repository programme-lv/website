import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Layout from "@/components/layout";
import { TextLink } from "@/components/ui/text-link";
import { siteConfig } from "@/config/site";
import { listChangelogEntries } from "@/lib/changelog";

import ChangelogArticle from "../changelog-article";

type Props = { params: Promise<{ slug: string }> };

async function getEntry(params: Props["params"]) {
  const { slug } = await params;
  return (await listChangelogEntries()).find((entry) => entry.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await getEntry(params);

  return {
    title: entry.title,
    description: entry.summary,
    openGraph: {
      type: "article",
      siteName: siteConfig.name,
      locale: "lv_LV",
      url: `/changelog/${entry.slug}`,
      title: entry.title,
      description: entry.summary,
      publishedTime: entry.date,
      images: [{ url: "/og-logo.png", width: 600, height: 600 }],
    },
  };
}

export default async function ChangelogEntryPage({ params }: Props) {
  const entry = await getEntry(params);

  return (
    <Layout active="changelog" background="white" readingWidth>
      <div className="mx-auto flex w-full max-w-[75ch] flex-col gap-6 py-4" lang="lv">
        <ChangelogArticle entry={entry} />
        <p className="text-sm">
          <TextLink href="/changelog">Visi jaunumi</TextLink>
        </p>
      </div>
    </Layout>
  );
}
