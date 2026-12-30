export const revalidate = 120; // 2 minutes

import Layout from "@/components/layout";
import { siteConfig } from "@/config/site";
import { statementSummary } from "@/lib/task/summary";
import { getTaskById } from "@/lib/task/tasks";

import TaskDetailsPage from "./task-page";
import { Toaster } from 'react-hot-toast';
import { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ task_id: string }>;
}): Promise<Metadata> {
  const { task_id } = await params;
  const response = await getTaskById(task_id);
  const task = response.data;

  if (!task) notFound();

  const title = task.task_full_name;
  const description =
    statementSummary(task.default_md_statement?.story ?? "") || siteConfig.description;
  return {
    title,
    description,
    alternates: {
      canonical: `/tasks/${task.short_task_id}`,
      types: { "text/markdown": `/tasks/${task.short_task_id}.md` },
    },
    openGraph: {
      type: "article",
      siteName: siteConfig.name,
      locale: "lv_LV",
      url: `/tasks/${task.short_task_id}`,
      title,
      description,
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function TaskPageServerComponent({
  params,
}: {
  params: Promise<{ task_id: string }>;
}) {
  const {task_id} = await params;
  const response = await getTaskById(task_id);
  const task = response.data;

  if (!task) notFound();

  if (task.short_task_id !== task_id) {
    permanentRedirect(`/tasks/${task.short_task_id}`);
  }

  return (
    <Layout active="tasks" background="white" readingWidth>
      <Toaster/>
      <TaskDetailsPage task={task} />
    </Layout>
  );
}
