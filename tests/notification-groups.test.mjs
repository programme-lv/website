import assert from "node:assert/strict";
import test from "node:test";

import { groupNotifications } from "../lib/notification-groups.ts";

const item = (id, task_id, created_at, unread = true) => ({
  id, task_id, task_name: task_id.toUpperCase(), created_at, unread,
});
const day = (createdAt) => createdAt.slice(0, 10);

test("a hundred changes on one day are one notification", () => {
  const items = Array.from({ length: 100 }, (_, i) => item(100 - i, `t${i % 4}`, "2026-12-25T10:00"));
  const groups = groupNotifications(items, day);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].count, 100);
  assert.deepEqual(groups[0].tasks.map((task) => task.items.length), [25, 25, 25, 25]);
});

test("days stay separate and in order", () => {
  const groups = groupNotifications([
    item(3, "a", "2026-12-26T09:00"),
    item(2, "a", "2026-12-25T10:00", false),
    item(1, "b", "2026-12-25T09:00", false),
  ], day);
  assert.deepEqual(groups.map((g) => [g.day, g.count, g.unread]), [
    ["2026-12-26", 1, true],
    ["2026-12-25", 2, false],
  ]);
});

test("a group is unread while any of its items is", () => {
  const [group] = groupNotifications([
    item(2, "a", "2026-12-25T10:00", false),
    item(1, "b", "2026-12-25T09:00", true),
  ], day);
  assert.equal(group.unread, true);
});
