import { TextLink } from "@/components/ui/text-link";
import type { ChangelogEntry } from "@/lib/changelog";
import renderMd from "@/lib/render-md";

const proseClass =
  "[&_a]:text-blue-800 [&_a]:underline [&_a]:underline-offset-2 [&_a]:decoration-blue-800/30 [&_a:hover]:decoration-blue-800/90";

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
      <div className={proseClass} dangerouslySetInnerHTML={{ __html: renderMd(entry.body) }} />
    </article>
  );
}
