import { Chip } from "@heroui/react";

import { DIFFICULTIES } from "@/lib/task/difficulty";

type TaskDifficultyChipProps = {
  descriptionId?: string;
  difficulty_rating: 1 | 2 | 3 | 4 | 5;
  size?: "sm" | "md" | "lg";
};

export default function TaskDifficultyChip({
  descriptionId,
  difficulty_rating,
  size = "sm",
}: TaskDifficultyChipProps) {
  const config = DIFFICULTIES[difficulty_rating];
  if (!config) return null;

  const description = `${config.label} (${difficulty_rating}/5)`;
  return (
    <Chip className={config.className} size={size} variant="soft" title={description}>
      <span id={descriptionId} className="sr-only">{description}</span>
      <span className="font-normal sm:px-0.5" aria-hidden>{config.label}</span>
    </Chip>
  );
}
