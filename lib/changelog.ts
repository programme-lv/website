import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export type ChangelogEntry = {
  slug: string;
  /** `yyyy-mm-dd` */
  date: string;
  title: string;
  /** First paragraph as plain text, for link previews. */
  summary: string;
  /** Markdown without the title line. */
  body: string;
};

const FILE_NAME = /^(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;

function toPlainText(markdown: string): string {
  return markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseChangelogEntry(fileName: string, source: string): ChangelogEntry {
  const name = FILE_NAME.exec(fileName);
  const date = name?.[1] ?? "";
  // Round-tripping rejects dates such as 2026-02-30, which Date would shift.
  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (!name || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    throw new Error(`Changelog file "${fileName}" must be named yyyy-mm-dd-slug.md`);
  }

  const content = /^# +(.+)\n([\s\S]*)$/.exec(source.replace(/\r\n/g, "\n").trim());
  const title = content?.[1].trim();
  const body = content?.[2].trim();
  if (!title || !body) {
    throw new Error(`Changelog file "${fileName}" must start with "# Title" followed by text`);
  }

  return { slug: name[2], date, title, summary: toPlainText(body.split(/\n\s*\n/)[0]), body };
}

/** All entries, newest first. Throws on an invalid file or a reused slug. */
export async function listChangelogEntries(
  directory = path.join(process.cwd(), "content/changelog"),
): Promise<ChangelogEntry[]> {
  const fileNames = (await readdir(directory)).filter((name) => name.endsWith(".md"));
  const entries = await Promise.all(
    fileNames.map(async (name) => parseChangelogEntry(name, await readFile(path.join(directory, name), "utf8"))),
  );

  const slugs = new Set<string>();
  for (const { slug } of entries) {
    if (slugs.has(slug)) throw new Error(`Changelog slug "${slug}" is used twice`);
    slugs.add(slug);
  }

  return entries.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
