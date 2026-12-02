export const dynamic = 'force-dynamic'
import { getTaskById } from "@/lib/task/tasks";
import StatementEditForm from "./statement/statement";
import TaskEditForm from "./task";
import { isAdmin } from "@/lib/dal";
import RestrictedPleaseLogin from "@/components/restricted-please-login";
import Layout from "@/components/layout";
import TaskAdminNav from "@/components/task-admin-nav";
import { loadHighlightTags } from "@/lib/task/highlight-tags";
import { loadAppearances } from "@/lib/task/appearances";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ task_id: string }>;
}): Promise<Metadata> {
  const { task_id } = await params;
  const response = await getTaskById(task_id);
  const task = response.data;

  return {
    title: task ? `Admin: ${task.task_full_name}` : `Admin: ${task_id}`,
  };
}

export default async function TaskEditPage({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ task_id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  if (!(await isAdmin())) {
    return <RestrictedPleaseLogin />
  }

  const response = await getTaskById((await params).task_id);
  if (response.status != "success") {
    return <div>Error {response.code}: {response.message}</div>
  }
  const task = response.data;
  const [highlights, appearances] = await Promise.all([loadHighlightTags(task.short_task_id), loadAppearances(task.short_task_id)]);
  const { tab } = await searchParams;
  const currentTab = tab || "task";

  return (
    <Layout active="admin">
      <div className="flex gap-3">
        <TaskAdminNav taskId={task.short_task_id} activeTab="task" />
        <div className="flex-1 min-w-0">
          {currentTab === "statement" ? (
            <StatementEditForm task={task} />
          ) : (
            <TaskEditForm task={task} highlights={highlights} appearances={appearances} />
          )}
        </div>
      </div>
    </Layout>
  )
}