import { TextLink } from "@/components/ui/text-link";
import type { ChangelogEntry } from "@/lib/changelog";
import renderMd, { MARKDOWN_LINK_CLASS } from "@/lib/render-md";

export default function ChangelogArticle({
  entry,
  linkTitle = false,
}: {
  entry: ChangelogEntry;
  /** In the list, the title links to the entry's own page. */
  linkTitle?: boolean;
}) {
  const Heading = linkTitle ? "h2" : "h1";

  return (
    <article>
      <time className="text-sm tabular-nums text-default-600" dateTime={entry.date}>
        {entry.date}
      </time>
      <Heading className="mb-2 text-xl font-medium leading-tight">
        {linkTitle ? <TextLink href={`/changelog/${entry.slug}`} weight="medium">{entry.title}</TextLink> : entry.title}
      </Heading>
      <div className={MARKDOWN_LINK_CLASS} dangerouslySetInnerHTML={{ __html: renderMd(entry.body) }} />
    </article>
  );
}
