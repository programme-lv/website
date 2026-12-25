import type { ApiResponse } from "@/lib/api-response";
import { API_HOST } from "@/lib/config";

type Score = { received_tenths: number; possible_tenths: number };

/** A rejudge changed the score of the user's submission. */
export type Notification = {
  id: number;
  kind: "score_changed";
  created_at: string;
  unread: boolean;
  subm_id: string;
  task_id: string;
  task_name: string;
  old_score: Score;
  new_score: Score;
};

/** Unread notifications and recently read ones, newest first. */
export async function listNotifications(): Promise<Notification[]> {
  const response = await fetch(`${API_HOST}/notifications`, { credentials: "include" });
  const body: ApiResponse<Notification[]> = await response.json();
  if (body.status !== "success") throw new Error(body.message);
  return body.data;
}

/** Marks everything up to and including lastId as read. */
export async function markNotificationsRead(lastId: number): Promise<void> {
  const response = await fetch(`${API_HOST}/notifications/read`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ last_id: lastId }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
}
