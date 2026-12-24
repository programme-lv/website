"use client";

import { startTransition, useEffect } from "react";
import { useRouter } from "next/navigation";

import Layout from "@/components/layout";
import Button from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Layout>
      <div className="flex flex-col items-start gap-3 py-8">
        <h1 className="text-2xl font-medium">Neizdevās ielādēt lapu</h1>
        <p className="text-default-700">Pamēģiniet vēlreiz pēc brīža.</p>
        <Button
          size="sm"
          onClick={() =>
            // reset() alone would render the same failed server response again.
            startTransition(() => {
              router.refresh();
              reset();
            })
          }
        >
          Mēģināt vēlreiz
        </Button>
      </div>
    </Layout>
  );
}
