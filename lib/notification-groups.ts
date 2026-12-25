import type { Notification } from "@/lib/notifications";

type TaskChange = { task_id: string; task_name: string; items: Notification[] };

/** Everything that was judged again on one day. */
export type NotificationGroup = {
  day: string;
  unread: boolean;
  count: number;
  tasks: TaskChange[];
};

/**
 * One group per day, newest first, so that a rejudge of many submissions is a
 * single notification. dayOf gives the calendar day of a timestamp.
 */
export function groupNotifications(
  items: Notification[],
  dayOf: (createdAt: string) => string,
): NotificationGroup[] {
  const groups = new Map<string, NotificationGroup>();
  for (const item of items) {
    const day = dayOf(item.created_at);
    let group = groups.get(day);
    if (!group) {
      group = { day, unread: false, count: 0, tasks: [] };
      groups.set(day, group);
    }
    group.count += 1;
    group.unread ||= item.unread;
    const task = group.tasks.find((t) => t.task_id === item.task_id);
    if (task) task.items.push(item);
    else group.tasks.push({ task_id: item.task_id, task_name: item.task_name, items: [item] });
  }
  return [...groups.values()];
}
