"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { ListBox, Select } from "@heroui/react";
import { IconSearch } from "@tabler/icons-react";

import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import lioLogo from "@/public/lio-logo-transparent.png";
import { cn } from "@/components/cn";

import {
  decorateOriginTree,
  emptyTaskFilters,
  taskFiltersAreActive,
  type TaskFilterSelection,
  type TopicOption,
} from "./origin-filter";
import { DIFFICULTIES, DIFFICULTY_LEVELS } from "@/lib/task/difficulty";
import { TaskFilterSource } from "@/types/task";

export { emptyTaskFilters, taskFiltersAreActive };
export type { TaskFilterSelection };

const ALL_KEY = "all";

function uzdevumiLabel(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod10 === 1 && mod100 !== 11) {
    return `${count} uzdevums`;
  }
  return `${count} uzdevumi`;
}

type TaskFiltersProps = {
  visibleCount: number;
  value: TaskFilterSelection;
  onChange: (next: TaskFilterSelection) => void;
  sources: TaskFilterSource[];
  /** Empty when the user has chosen not to see topics. */
  topics: TopicOption[];
  searchResetKey: number;
  initialQuery: string;
  queryActive: boolean;
  onQueryChange: (query: string) => void;
  onClear: () => void;
  showTitle?: boolean;
};

export function TaskFilters({
  visibleCount,
  value,
  onChange,
  sources,
  topics,
  searchResetKey,
  initialQuery,
  queryActive,
  onQueryChange,
  onClear,
  showTitle = true,
}: TaskFiltersProps) {
  const origins = decorateOriginTree(sources);
  const [searchActive, setSearchActive] = useState(() => initialQuery.trim() !== "");
  const selectedOrigin = origins.find((item) => item.id === value.originId);
  const selectedYear = selectedOrigin?.years.find((item) => item.id === value.yearId);
  const selectedStage = selectedYear?.stages.find((item) => item.id === value.stageId);
  const canClear = searchActive || queryActive || taskFiltersAreActive(value);

  const selectOrigin = (originId: string) => {
    onChange({
      ...value,
      originId: value.originId === originId ? null : originId,
      yearId: null,
      stageId: null,
      ageGroupId: null,
    });
  };

  const selectYear = (yearId: string | null) => {
    onChange({
      ...value,
      yearId,
      stageId: null,
      ageGroupId: null,
    });
  };

  const selectStage = (stageId: string) => {
    onChange({
      ...value,
      stageId: value.stageId === stageId ? null : stageId,
      ageGroupId: null,
    });
  };

  const selectAgeGroup = (ageGroupId: string) => {
    onChange({
      ...value,
      ageGroupId: value.ageGroupId === ageGroupId ? null : ageGroupId,
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="sticky top-0 z-10 shrink-0 space-y-4 bg-white pb-3">
        <div className="flex items-start justify-between gap-2 px-1">
          <div>
            {showTitle && (
              <h2 className="text-sm font-medium text-default-800">Filtri</h2>
            )}
            <p className={cn("text-xs text-gray-500", showTitle && "mt-0.5")}>
              {uzdevumiLabel(visibleCount)}
            </p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            isDisabled={!canClear}
            onClick={() => {
              setSearchActive(false);
              onClear();
            }}
          >
            Notīrīt
          </Button>
        </div>

        <TaskSearchField
          key={searchResetKey}
          initialQuery={initialQuery}
          onActiveChange={setSearchActive}
          onDebouncedChange={onQueryChange}
        />
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-y-contain">
        <FilterField title="Grūtība">
          <DifficultyToggles
            selected={value.levels}
            onChange={(levels) => onChange({ ...value, levels })}
          />
        </FilterField>
        {topics.length > 0 && (
          <FilterField title="Temats">
            <FilterSelect
              ariaLabel="Temats"
              allLabel="Visi temati"
              options={topics}
              selectedId={value.topicId}
              onSelect={(topicId) => onChange({ ...value, topicId })}
            />
          </FilterField>
        )}
        <FilterSection title="Avots">
        {origins.map((item) => (
          <FilterOption
            key={item.id}
            selected={value.originId === item.id}
            label={item.label}
            description={item.fullName}
            count={item.count}
            leading={item.logo === "lio" ? <LioLogo /> : item.logo === "pps" ? <PpsLogo /> : <OriginMark label={item.label} />}
            onSelect={() => selectOrigin(item.id)}
          />
        ))}
      </FilterSection>

      {selectedOrigin && selectedOrigin.years.length > 0 && (
        <FilterField title="Gads">
          <FilterSelect
            ariaLabel="Gads"
            allLabel="Visi gadi"
            options={selectedOrigin.years}
            selectedId={value.yearId}
            onSelect={selectYear}
          />
        </FilterField>
      )}

      {selectedYear && selectedYear.stages.length > 0 && (
        <FilterSection title="Kārta">
          {selectedYear.stages.map((item) => (
            <FilterOption
              key={item.id}
              selected={value.stageId === item.id}
              label={item.label}
              count={item.count}
              onSelect={() => selectStage(item.id)}
            />
          ))}
        </FilterSection>
      )}

      {selectedStage && selectedStage.ageGroups.length > 0 && (
        <FilterSection title="Vecuma grupa">
          {selectedStage.ageGroups.map((item) => (
            <FilterOption
              key={item.id}
              selected={value.ageGroupId === item.id}
              label={item.label}
              count={item.count}
              onSelect={() => selectAgeGroup(item.id)}
            />
          ))}
        </FilterSection>
      )}
      </div>
    </div>
  );
}

function TaskSearchField({
  initialQuery,
  onActiveChange,
  onDebouncedChange,
}: {
  initialQuery: string;
  onActiveChange: (active: boolean) => void;
  onDebouncedChange: (query: string) => void;
}) {
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setQuery((prev) => (prev === initialQuery ? prev : initialQuery));
  }, [initialQuery]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      onDebouncedChange(query);
    }, 200);
    return () => window.clearTimeout(timeout);
  }, [query, onDebouncedChange]);

  return (
    <TextField
      name="task-search"
      placeholder="Nosaukums vai temats"
      value={query}
      aria-label="Meklēt uzdevumus"
      onChange={(next) => {
        setQuery(next);
        const nextActive = next.trim() !== "";
        const prevActive = query.trim() !== "";
        if (nextActive !== prevActive) {
          onActiveChange(nextActive);
        }
      }}
      startContent={<IconSearch size={16} aria-hidden />}
    />
  );
}

function DifficultyToggles({
  selected,
  onChange,
}: {
  selected: number[];
  onChange: (levels: number[]) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5 px-2 py-0.5" role="group" aria-label="Grūtība">
      {DIFFICULTY_LEVELS.map((level) => {
        const pressed = selected.includes(level);
        return (
          <button
            key={level}
            type="button"
            aria-pressed={pressed}
            onClick={() =>
              onChange(pressed ? selected.filter((other) => other !== level) : [...selected, level])
            }
            className={cn(
              "min-h-8 rounded-full px-2.5 text-xs lg:min-h-6",
              selected.length === 0 || pressed
                ? DIFFICULTIES[level].className
                : "bg-zinc-100 text-default-700",
              pressed && "outline-2 outline-current",
            )}
          >
            {DIFFICULTIES[level].label}
          </button>
        );
      })}
    </div>
  );
}

function FilterSelect({
  ariaLabel,
  allLabel,
  options,
  selectedId,
  onSelect,
}: {
  ariaLabel: string;
  allLabel: string;
  options: { id: string; label: string; count: number }[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <Select
      aria-label={ariaLabel}
      className="w-full"
      variant="secondary"
      selectedKey={selectedId ?? ALL_KEY}
      onSelectionChange={(key) =>
        onSelect(key == null || key === ALL_KEY ? null : String(key))
      }
    >
      <Select.Trigger
        className="h-8 min-h-8 w-full justify-between gap-2 rounded-sm px-3 text-sm font-normal"
      >
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover className="overflow-hidden rounded-sm">
        <ListBox className="max-h-72 overflow-y-auto rounded-sm">
          <ListBox.Item id={ALL_KEY} textValue={allLabel}>
            {allLabel}
          </ListBox.Item>
          {options.map((item) => (
            <ListBox.Item key={item.id} id={item.id} textValue={item.label}>
              {item.label}
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

function FilterField({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className="px-2 text-[11px] font-medium uppercase tracking-wide text-gray-500">
        {title}
      </h3>
      {children}
    </section>
  );
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className="px-2 text-[11px] font-medium uppercase tracking-wide text-gray-500">
        {title}
      </h3>
      <div role="radiogroup" aria-label={title} className="flex flex-col">
        {children}
      </div>
    </section>
  );
}

function FilterOption({
  selected,
  label,
  description,
  count,
  leading,
  onSelect,
}: {
  selected: boolean;
  label: string;
  description?: string;
  count: number;
  leading?: ReactNode;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-2 rounded-sm border-l-2 px-2 py-1.5 text-left",
        selected
          ? "border-l-zinc-800 bg-zinc-100"
          : "border-l-transparent hover:bg-zinc-50",
      )}
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate text-sm",
            selected ? "font-medium text-default-900" : "text-default-800",
          )}
        >
          {label}
        </span>
        {description && description !== label && (
          <span className={cn("block text-xs text-gray-500", label === "PPS" ? "text-balance" : "truncate")}>{description}</span>
        )}
      </span>
      <span className="shrink-0 tabular-nums text-xs text-gray-500">{count}</span>
    </button>
  );
}

function LioLogo() {
  const size = 22;
  return (
    <Image
      alt=""
      src={lioLogo}
      width={size}
      height={size}
      sizes="22px"
      className="size-[22px] shrink-0"
    />
  );
}

function PpsLogo() {
  return (
    <span className="grid size-[22px] shrink-0 place-items-center">
      <Image alt="" src="/pps-logo.png" width={20} height={20} unoptimized className="size-[20px] object-contain" />
    </span>
  );
}

function OriginMark({ label }: { label: string }) {
  return (
    <span
      aria-hidden
      className="flex size-[22px] shrink-0 items-center justify-center rounded-sm bg-zinc-100 text-[9px] font-medium text-default-600"
    >
      {label.slice(0, 2)}
    </span>
  );
}
