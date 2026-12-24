import "server-only";

import { cookies } from "next/headers";

import type { ApiResponse } from "@/lib/api-response";
import { SERVER_API_HOST } from "@/lib/config";
import type {
  Assignment,
  ClassDetails,
  ClassInvite,
  ClassSummary,
  Teacher,
} from "@/types/class";

async function get<T>(path: string): Promise<ApiResponse<T>> {
  const response = await fetch(`${SERVER_API_HOST}${path}`, {
    cache: "no-store",
    headers: { Cookie: (await cookies()).toString() },
  });
  return response.json();
}

export const listClasses = () => get<ClassSummary[]>("/classes");
export const getClass = (id: string) =>
  get<ClassDetails>(`/classes/${encodeURIComponent(id)}`);
export const listAssignments = () => get<Assignment[]>("/assignments");
export const getInvite = (code: string) =>
  get<ClassInvite>(`/class-invites/${encodeURIComponent(code)}`);
export const listTeachers = () => get<Teacher[]>("/teachers");
