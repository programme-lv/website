"use client";

import { useContext, useState } from "react";
import Link from "next/link";
import { Button, Popover } from "@heroui/react";
import { IconBell } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { AuthContext } from "@/app/providers";
import { cn } from "@/components/cn";
import { TextLink } from "@/components/ui/text-link";
import { formatDate } from "@/lib/datetime";
import { formatScoreChange } from "@/lib/format-score";
import { groupNotifications } from "@/lib/notification-groups";
import {
  listNotifications,
  markNotificationsRead,
  type Notification,
} from "@/lib/notifications";

const MAX_TASKS = 5;

const pluralRules = new Intl.PluralRules("lv");
const submissionCount = (n: number) =>
  `${n} ${pluralRules.select(n) === "one" ? "iesūtījums" : "iesūtījumi"}`;

const rowClass = "flex items-baseline justify-between gap-3 px-4 py-1.5 text-sm text-default-900 hover:bg-gray-100";

/** The bell. Most users never get a notification, so it is hidden until they do. */
export default function NavbarNotifications() {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const queryKey = ["notifications", user?.uuid];
  const { data: items = [] } = useQuery({
    queryKey,
    queryFn: listNotifications,
    enabled: user !== null,
    staleTime: 60_000,
  });
  const [isOpen, setIsOpen] = useState(false);
  // Opening the list marks it as read, but the new ones stay highlighted.
  const [highlighted, setHighlighted] = useState<string[]>([]);

  if (items.length === 0) return null;

  const groups = groupNotifications(items, formatDate);
  const unread = groups.filter((group) => group.unread);
  const lastId = items[0].id;
  const close = () => setIsOpen(false);

  const handleOpenChange = async (open: boolean) => {
    setIsOpen(open);
    if (!open) return;
    setHighlighted(unread.map((group) => group.day));
    if (unread.length === 0) return;
    try {
      await markNotificationsRead(lastId);
      queryClient.setQueryData<Notification[]>(queryKey, (current) =>
        current?.map((item) =>
          item.id <= lastId ? { ...item, unread: false } : item,
        ),
      );
    } catch {
      // They stay unread and the next opening tries again.
    }
  };

  return (
    <Popover isOpen={isOpen} onOpenChange={handleOpenChange}>
      <Button
        isIconOnly
        aria-label={
          unread.length > 0 ? `Paziņojumi, jauni: ${unread.length}` : "Paziņojumi"
        }
        className="relative size-9 min-w-9 shrink-0 rounded-md bg-transparent text-default-600 shadow-none hover:bg-default-100"
      >
        <IconBell size={20} aria-hidden />
        {unread.length > 0 && (
          <span
            aria-hidden
            className="absolute right-0 top-0 min-w-4 rounded-full bg-red-600 px-1 text-center text-[0.6875rem] font-medium leading-4 text-white"
          >
            {unread.length}
          </span>
        )}
      </Button>
      <Popover.Content
        className="w-96 max-w-[calc(100vw-2rem)] rounded-md"
        placement="bottom end"
      >
        <Popover.Dialog className="p-0">
          <Popover.Heading className="px-4 py-3 text-base font-semibold">
            Paziņojumi
          </Popover.Heading>
          <ul className="max-h-[60vh] divide-y divide-divider overflow-y-auto border-y border-divider">
            {groups.map((group) => (
              <li
                key={group.day}
                className={cn("py-1.5", highlighted.includes(group.day) && "bg-blue-50")}
              >
                <p className="px-4 py-1 text-xs text-default-600">
                  {group.count === 1
                    ? "Iesūtījums atkārtoti novērtēts"
                    : "Iesūtījumi atkārtoti novērtēti"}{" "}
                  {group.day}
                </p>
                {group.tasks.slice(0, MAX_TASKS).map(({ task_id, task_name, items: changes }) => (
                  <Link
                    key={task_id}
                    className={rowClass}
                    href={
                      changes.length === 1
                        ? `/submissions/${changes[0].subm_id}`
                        : `/submissions?mine=1&task_id=${encodeURIComponent(task_id)}`
                    }
                    onClick={close}
                  >
                    <span className="min-w-0 font-medium">{task_name}</span>
                    <span className="shrink-0 tabular-nums">
                      {changes.length === 1
                        ? formatScoreChange(changes[0].old_score, changes[0].new_score)
                        : submissionCount(changes.length)}
                    </span>
                  </Link>
                ))}
                {group.tasks.length > MAX_TASKS && (
                  <Link className={rowClass} href="/submissions?mine=1" onClick={close}>
                    vēl {group.tasks.length - MAX_TASKS}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <p className="px-4 py-3 text-xs text-default-600">
            Par labojumiem vērtēšanā rakstām{" "}
            <TextLink href="/changelog">
              jaunumos
            </TextLink>
            .
          </p>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
