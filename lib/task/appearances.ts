"use server";

import { cookies } from "next/headers";
import { revalidatePath, updateTag } from "next/cache";
import { SERVER_API_HOST } from "@/lib/config";
import type { TaskAppearance } from "@/types/task";

type State = { appearances: TaskAppearance[]; revision: number };
type Result = { ok: true; data: State } | { ok: false; stale: boolean; message: string };

async function request(taskId: string, body?: State): Promise<Result> {
  try {
    const response = await fetch(`${SERVER_API_HOST}/tasks/${encodeURIComponent(taskId)}/appearances`, {
      method: body ? "PATCH" : "GET",
      cache: "no-store",
      headers: { "Content-Type": "application/json", Cookie: (await cookies()).toString() },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await response.json();
    if (!response.ok || json.status !== "success") {
      return {
        ok: false,
        stale: response.status === 409,
        message: json.message || `Kļūda (${response.status})`,
      };
    }
    return { ok: true, data: json.data };
  } catch {
    return { ok: false, stale: false, message: "Neizdevās sazināties ar serveri." };
  }
}

export async function loadAppearances(taskId: string) {
  return request(taskId);
}

export async function saveAppearances(taskId: string, appearances: TaskAppearance[], revision: number) {
  const result = await request(taskId, { appearances, revision });
  if (result.ok) {
    updateTag(`task-${taskId}`);
    revalidatePath("/tasks");
    revalidatePath(`/tasks/${taskId}`);
  }
  return result;
}
