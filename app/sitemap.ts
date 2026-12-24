import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { listChangelogEntries } from "@/lib/changelog";
import { listTasks } from "@/lib/task/tasks";

// The task list needs the backend, which is not available during the build.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tasks, entries] = await Promise.all([listTasks(), listChangelogEntries()]);
  const page = (path: string) => ({ url: siteConfig.url + path });

  return [
    page("/tasks"),
    page("/about"),
    page("/changelog"),
    ...entries.map((entry) => ({ ...page(`/changelog/${entry.slug}`), lastModified: entry.date })),
    ...(tasks.data ?? []).map((task) => page(`/tasks/${encodeURIComponent(task.short_id)}`)),
  ];
}
