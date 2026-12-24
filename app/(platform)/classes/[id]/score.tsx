import Link from "next/link";
import { IconClock } from "@tabler/icons-react";

import { cn } from "@/components/cn";
import { scorePercent } from "@/lib/class/format";
import { formatScore } from "@/lib/format-score";
import type { ClassScore } from "@/types/class";

/** Best result as a link to the submission, or a dash without one. */
export default function Score({ score }: { score?: ClassScore }) {
  if (!score) {
    return (
      <span className="text-default-400" title="Nav iesūtījumu">
        -<span className="sr-only"> nav iesūtījumu</span>
      </span>
    );
  }

  const points = formatScore(0, 0, score.received_tenths, score.possible_tenths);
  return (
    <Link
      href={`/submissions/${score.subm_id}`}
      title={score.late ? `${points}, pēc termiņa` : points}
      className={cn(
        "inline-flex min-h-8 items-center gap-1 rounded-sm px-2 text-sm underline-offset-2 hover:underline",
        score.solved
          ? "bg-green-100 text-green-900"
          : score.received_tenths > 0
            ? "bg-yellow-100 text-yellow-900"
            : "bg-red-100 text-red-900",
      )}
    >
      {scorePercent(score)}%
      {score.late && (
        <>
          <IconClock size={14} aria-hidden />
          <span className="sr-only">pēc termiņa</span>
        </>
      )}
    </Link>
  );
}
