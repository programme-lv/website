"use client";

import { useEffect, useState } from "react";

import { TextLink } from "@/components/ui/text-link";
import { cn } from "@/components/cn";
import { formatDate } from "@/lib/datetime";

export default function Footer({ readingWidth = false }: { readingWidth?: boolean }) {
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setEmail(["krisjanispetrucena", "gmail.com"].join("@"));
    }, 2000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <footer className="border-t border-divider bg-white print:hidden">
      <div className={cn("mx-auto w-full max-w-(--page-max) px-4", readingWidth && "max-w-[calc(75ch+2rem)]")}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 text-sm text-default-600">
        <p>© {formatDate(new Date()).slice(0, 4)} programme.lv</p>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <TextLink href="/changelog">
            Jaunumi
          </TextLink>
          <TextLink href="/about">
            Par mums
          </TextLink>
          <span>Epasts: {email ?? "..."}</span>
        </p>
      </div>
      </div>
    </footer>
  );
}
