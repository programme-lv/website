import { siteConfig } from "@/config/site";
import type { ApiResponse } from "@/lib/api-response";
import { SERVER_API_HOST } from "@/lib/config";
import { renderLlmsTxt } from "@/lib/llms-txt";
import { listTaskFilters, listTasks } from "@/lib/task/tasks";
import type { ProgrammingLanguage } from "@/types/proglv";

// The numbers and links come from the backend, which is not available during the build.
export const dynamic = "force-dynamic";

async function listLanguages(): Promise<ApiResponse<ProgrammingLanguage[]>> {
  const response = await fetch(`${SERVER_API_HOST}/programming-languages`);
  return response.json();
}

export async function GET(): Promise<Response> {
  const [tasks, filters, languages] = await Promise.all([listTasks(), listTaskFilters(), listLanguages()]);
  if (!tasks.data || !filters.data || !languages.data) {
    // An error makes a crawler come back later; a file without tasks would be stored.
    return new Response("Uzdevumu saraksts nav pieejams.\n", { status: 503 });
  }

  const text = renderLlmsTxt({
    siteUrl: siteConfig.url,
    tasks: tasks.data,
    filterTree: filters.data,
    languages: languages.data.filter((language) => language.enabled).map((language) => language.fullName),
  });
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
