export const revalidate = 120; // 2 minutes

import React from "react";
import { Metadata } from "next";

import { listTaskFilters, listTasks } from "@/lib/task/tasks";
import AssignedTasks from "@/components/assigned-tasks";
import Layout from "@/components/layout";

import { describeTaskList } from "./list-page";
import { TaskList } from "./task-list";
import { parseTaskListSearchParams } from "./origin-filter";
import whoami from "@/lib/user/whoami";
import { getMaxScorePerTaskServerSide } from "@/lib/subm/list-ss";
import { MaxScorePerTask } from "@/types/scores";
import { listAssignments } from "@/lib/class/server";
import { formatDate } from "@/lib/datetime";
import type { Assignment } from "@/types/class";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [tasks, params] = await Promise.all([listTasks(), searchParams]);
  const { filters, query } = parseTaskListSearchParams(params);
  const { path, title, description } = describeTaskList(filters, query, tasks.data ?? []);
  return { title, description, alternates: { canonical: path } };
}

export default async function TaskListServerComponent({ searchParams }: Props) {
  const [tasks, filterTree, params] = await Promise.all([
    listTasks(),
    listTaskFilters(),
    searchParams,
  ]);
  const { filters, query } = parseTaskListSearchParams(params);

  // Load current user and their per-task scores on the server
  const me = await whoami();
  let userMaxScores: MaxScorePerTask | undefined = undefined;
  let assignments: Assignment[] = [];
  const username = me?.data?.username;
  if (username) {
    // Both are extras: the task list still works if either request fails.
    const [scores, assigned] = await Promise.allSettled([
      getMaxScorePerTaskServerSide(username),
      listAssignments(),
    ]);
    if (scores.status === "fulfilled") {
      userMaxScores = scores.value;
    }
    if (assigned.status === "fulfilled" && assigned.value.status === "success") {
      assignments = assigned.value.data;
    }
  }

  return (
    <Layout active="tasks">
      <h1 className="sr-only">Programmēšanas uzdevumi</h1>
      <AssignedTasks assignments={assignments} today={formatDate(new Date())} />
      <TaskList
        tasks={tasks.data ?? []}
        filterTree={filterTree.status === "success" ? filterTree.data : undefined}
        userMaxScores={userMaxScores}
        initialFilters={filters}
        initialQuery={query}
      />
    </Layout>
  );
}
