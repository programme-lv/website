import { notFound } from "next/navigation";

import { siteConfig } from "@/config/site";
import { renderTaskMarkdown } from "@/lib/task/markdown";
import { getTaskById } from "@/lib/task/tasks";

/** `/tasks/<id>.md`; `next.config.js` sends that address here. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ task_id: string }> },
): Promise<Response> {
  const { task_id } = await params;
  const task = (await getTaskById(task_id)).data;
  if (!task) notFound();

  return new Response(renderTaskMarkdown(task, siteConfig.url), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // Search results should show the page, not this copy of it.
      Link: `<${siteConfig.url}/tasks/${encodeURIComponent(task.short_task_id)}>; rel="canonical"`,
      Vary: "Accept",
    },
  });
}
