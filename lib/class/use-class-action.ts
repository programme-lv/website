"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

import type { ApiResponse } from "@/lib/api-response";

const NETWORK_ERROR = "Neizdevās sazināties ar serveri. Mēģiniet vēlreiz.";

function formatError(message: string) {
  return message.charAt(0).toUpperCase() + message.slice(1) + ".";
}

/**
 * Runs one change at a time and reloads the server data afterwards, so class
 * pages have a single source of data: the server component.
 */
export function useClassAction() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async <T>(action: () => Promise<ApiResponse<T>>): Promise<T | null> => {
      setPending(true);
      setError(null);
      try {
        const response = await action();
        if (response.status !== "success") {
          setError(formatError(response.message));
          return null;
        }
        router.refresh();
        return response.data;
      } catch {
        setError(NETWORK_ERROR);
        return null;
      } finally {
        setPending(false);
      }
    },
    [router],
  );

  return { run, pending, error, clearError: () => setError(null) };
}
