'use server'

import { DetailedSubmView } from "@/types/subm";
import { cookies } from "next/headers";
import { SERVER_API_HOST } from "./config";


/** Returns null when there is no such submission, and throws on other failures. */
export async function getSubmission(
    submId: string,
): Promise<DetailedSubmView | null> {
    const response = await fetch(`${SERVER_API_HOST}/subm/${encodeURIComponent(submId)}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Cookie": (await cookies()).toString(),
        },
        credentials: "include",
    });

    // The backend answers 400 to an address that cannot be a submission ID.
    if (response.status === 404 || response.status === 400) {
        return null;
    }

    const data = await response.json();

    if (!response.ok) {
        throw { response: { data } };
    }

    return data.data;
};