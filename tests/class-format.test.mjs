import assert from "node:assert/strict";
import test from "node:test";

import {
  countSolved,
  formatDueOn,
  isOverdue,
  memberName,
  scorePercent,
  sortMembers,
  unsolvedTasks,
} from "../lib/class/format.ts";

const score = (received_tenths, possible_tenths) => ({
  subm_id: "abc123",
  received_tenths,
  possible_tenths,
  solved: received_tenths === possible_tenths,
  late: false,
});
const member = (lastname, firstname, username = "user") => ({
  uuid: username,
  username,
  firstname,
  lastname,
  scores: {},
});

test("due dates are short and have no leading zeros", () => {
  assert.equal(formatDueOn("2026-12-29"), "29.12.");
  assert.equal(formatDueOn("2027-01-05"), "5.1.");
});

test("a task is still on time on its due date", () => {
  const task = { id: "a", full_name: "A", due_on: "2026-12-29" };
  assert.equal(isOverdue(task, "2026-12-29"), false);
  assert.equal(isOverdue(task, "2026-12-30"), true);
  assert.equal(isOverdue({ ...task, due_on: null }, "2026-12-30"), false);
});

test("members are sorted by surname in the Latvian alphabet", () => {
  const sorted = sortMembers([
    member("Zariņš", "Ansis"),
    member("Čakste", "Zane"),
    member("", "", "dace"),
    member("Cīrulis", "Uldis"),
    member("Ābols", "Jānis"),
  ]);
  assert.deepEqual(sorted.map(memberName), [
    "Ābols Jānis",
    "Cīrulis Uldis",
    "Čakste Zane",
    "dace",
    "Zariņš Ansis",
  ]);
});

test("only a full score is 100%", () => {
  assert.equal(scorePercent(score(1000, 1000)), 100);
  assert.equal(scorePercent(score(999, 1000)), 99);
  assert.equal(scorePercent(score(0, 0)), 0);
});

test("solved tasks are counted only among the assigned ones", () => {
  const tasks = [
    { id: "a", full_name: "A", due_on: null },
    { id: "b", full_name: "B", due_on: null },
    { id: "c", full_name: "C", due_on: null },
  ];
  const scores = { a: score(10, 10), b: score(5, 10), other: score(10, 10) };
  assert.equal(countSolved(tasks, scores), 1);
  assert.deepEqual(
    unsolvedTasks({ tasks, scores }).map((task) => task.id),
    ["b", "c"],
  );
});
