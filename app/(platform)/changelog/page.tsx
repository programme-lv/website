import type { Metadata } from "next";

import Layout from "@/components/layout";
import { listChangelogEntries } from "@/lib/changelog";

import ChangelogArticle from "./changelog-article";

export const metadata: Metadata = {
  title: "Jaunumi",
  description: "Kas jauns programme.lv.",
};

export default async function ChangelogPage() {
  const entries = await listChangelogEntries();

  return (
    <Layout active="changelog" background="white" readingWidth>
      <div className="mx-auto w-full max-w-[75ch] py-4" lang="lv">
        <h1 className="mb-6 text-2xl font-medium">Jaunumi</h1>
        <div className="flex flex-col gap-8">
          {entries.map((entry) => <ChangelogArticle key={entry.slug} entry={entry} linkTitle />)}
        </div>
      </div>
    </Layout>
  );
}
