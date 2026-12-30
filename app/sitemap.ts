import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { listChangelogEntries } from "@/lib/changelog";
import { listTaskFilters, listTasks } from "@/lib/task/tasks";

import { taskListPaths } from "./(platform)/tasks/list-page";

// The task list needs the backend, which is not available during the build.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tasks, filters, entries] = await Promise.all([listTasks(), listTaskFilters(), listChangelogEntries()]);
  // Next.js copies the address into the XML as it is, and a bare "&" makes the whole file invalid.
  const page = (path: string) => ({ url: siteConfig.url + path.replaceAll("&", "&amp;") });

  return [
    page("/tasks"),
    page("/about"),
    page("/changelog"),
    page("/help/interactive"),
    ...(filters.data ? taskListPaths(filters.data, tasks.data ?? []) : []).map(page),
    ...entries.map((entry) => ({ ...page(`/changelog/${entry.slug}`), lastModified: entry.date })),
    ...(tasks.data ?? []).map((task) => page(`/tasks/${encodeURIComponent(task.short_id)}`)),
  ];
}
