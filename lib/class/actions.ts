import type { ApiResponse } from "@/lib/api-response";
import { API_HOST } from "@/lib/config";
import type { ClassInvite, ClassSummary } from "@/types/class";

async function send<T = unknown>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_HOST}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return response.json();
}

export const listOwnClasses = () => send<ClassSummary[]>("GET", "/classes");
export const createClass = (name: string) =>
  send<ClassSummary>("POST", "/classes", { name });
export const renameClass = (id: number, name: string) =>
  send("PATCH", `/classes/${id}`, { name });
export const deleteClass = (id: number) => send("DELETE", `/classes/${id}`);

/** Assigning a task again only changes its due date. */
export const assignTasks = (id: number, taskIds: string[], dueOn: string) =>
  send("POST", `/classes/${id}/tasks`, { task_ids: taskIds, due_on: dueOn });
export const unassignTask = (id: number, taskId: string) =>
  send("DELETE", `/classes/${id}/tasks/${encodeURIComponent(taskId)}`);
export const removeMember = (id: number, userUuid: string) =>
  send("DELETE", `/classes/${id}/members/${userUuid}`);

export const joinClass = (code: string) =>
  send<ClassInvite>("POST", `/class-invites/${encodeURIComponent(code)}/join`);
export const leaveClass = (id: number) =>
  send("DELETE", `/classes/${id}/members/me`);

export const setTeacher = (username: string, isTeacher: boolean) =>
  send("POST", "/teachers", { username, is_teacher: isTeacher });
