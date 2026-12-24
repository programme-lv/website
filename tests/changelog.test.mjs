import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

import { listChangelogEntries, parseChangelogEntry } from "../lib/changelog.ts";

test("reads the date and slug from the file name and the title from the heading", () => {
  const entry = parseChangelogEntry(
    "2026-12-02-lio-2027.md",
    "# Jauni uzdevumi\n\nPirmā **rindkopa** ar [saiti](/tasks?origin=LIO).\n\nOtrā rindkopa.\n",
  );
  assert.deepEqual(entry, {
    slug: "lio-2027",
    date: "2026-12-02",
    title: "Jauni uzdevumi",
    summary: "Pirmā rindkopa ar saiti.",
    body: "Pirmā **rindkopa** ar [saiti](/tasks?origin=LIO).\n\nOtrā rindkopa.",
  });
});

test("rejects bad file names, impossible dates and missing titles or text", () => {
  const valid = "# Virsraksts\n\nTeksts.";
  for (const name of ["jaunumi.md", "2026-12-02.md", "2026-12-02-Jaunumi.md", "2026-02-30-jaunumi.md"]) {
    assert.throws(() => parseChangelogEntry(name, valid), /must be named/, name);
  }
  for (const source of ["Teksts bez virsraksta.", "# Tikai virsraksts\n", "## Virsraksts\n\nTeksts."]) {
    assert.throws(() => parseChangelogEntry("2026-12-02-jaunumi.md", source), /must start with/, source);
  }
});

test("sorts newest first and rejects a reused slug", async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), "changelog-"));
  t.after(() => rm(directory, { recursive: true }));
  await writeFile(path.join(directory, "2026-01-01-vecs.md"), "# Vecs\n\nTeksts.");
  await writeFile(path.join(directory, "2026-02-01-jauns.md"), "# Jauns\n\nTeksts.");
  assert.deepEqual((await listChangelogEntries(directory)).map((entry) => entry.slug), ["jauns", "vecs"]);

  await writeFile(path.join(directory, "2026-03-01-vecs.md"), "# Vēlreiz\n\nTeksts.");
  await assert.rejects(listChangelogEntries(directory), /used twice/);
});

test("every published entry is valid", async () => {
  assert.ok((await listChangelogEntries()).length > 0);
});
