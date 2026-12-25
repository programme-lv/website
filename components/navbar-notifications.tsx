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
import {
  listNotifications,
  markNotificationsRead,
  type Notification,
} from "@/lib/notifications";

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
  const [highlighted, setHighlighted] = useState<number[]>([]);

  if (items.length === 0) return null;

  const unread = items.filter((item) => item.unread);

  const handleOpenChange = async (open: boolean) => {
    setIsOpen(open);
    if (!open) return;
    setHighlighted(unread.map((item) => item.id));
    if (unread.length === 0) return;
    try {
      await markNotificationsRead(unread[0].id);
      queryClient.setQueryData<Notification[]>(queryKey, (current) =>
        current?.map((item) =>
          item.id <= unread[0].id ? { ...item, unread: false } : item,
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
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  className={cn(
                    "block px-4 py-2.5 hover:bg-gray-100",
                    highlighted.includes(item.id) && "bg-blue-50",
                  )}
                  href={`/submissions/${item.subm_id}`}
                  onClick={() => setIsOpen(false)}
                >
                  <span className="flex items-baseline justify-between gap-3 text-sm text-default-900">
                    <span className="min-w-0 font-medium">{item.task_name}</span>
                    <span className="shrink-0 tabular-nums">
                      {formatScoreChange(item.old_score, item.new_score)}
                    </span>
                  </span>
                  <span className="block text-xs text-default-600">
                    Iesūtījums atkārtoti novērtēts {formatDate(item.created_at)}
                  </span>
                </Link>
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
