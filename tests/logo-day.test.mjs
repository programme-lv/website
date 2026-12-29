import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { logoOn } from "../lib/logo-day.ts";

const seasons = ["winter", "spring", "summer", "autumn"];

function datesOf(year) {
  const dates = [];
  for (const day = new Date(Date.UTC(year, 0, 1)); day.getUTCFullYear() === year; day.setUTCDate(day.getUTCDate() + 1)) {
    dates.push(day.toISOString().slice(0, 10));
  }
  return dates;
}

test("only the special days of 2027 have a drawing of their own", () => {
  const special = datesOf(2027)
    .map((date) => `${date} ${logoOn(date)}`)
    .filter((line) => !seasons.includes(line.split(" ")[1]));

  assert.deepEqual(special, [
    "2027-01-01 newyear",
    "2027-01-12 contest",
    "2027-02-14 heart",
    "2027-02-24 contest",
    "2027-02-25 contest",
    "2027-02-26 contest",
    "2027-03-08 tulip",
    "2027-03-14 pi",
    "2027-03-16 contest",
    "2027-03-17 contest",
    "2027-03-18 contest",
    "2027-03-28 easter",
    "2027-04-01 april",
    "2027-06-23 midsummer",
    "2027-06-28 pride",
    "2027-09-01 school",
    "2027-09-13 pixels",
    "2027-10-31 halloween",
    "2027-11-18 latvia",
    "2027-12-24 christmas",
  ]);
});

test("a season starts on the first day of its first month", () => {
  assert.equal(logoOn("2026-12-31"), "winter");
  assert.equal(logoOn("2027-01-02"), "winter");
  assert.equal(logoOn("2028-02-29"), "winter");
  assert.equal(logoOn("2027-03-01"), "spring");
  assert.equal(logoOn("2027-05-31"), "spring");
  assert.equal(logoOn("2027-06-01"), "summer");
  assert.equal(logoOn("2027-08-31"), "summer");
  assert.equal(logoOn("2027-09-02"), "autumn");
  assert.equal(logoOn("2027-11-30"), "autumn");
  assert.equal(logoOn("2027-12-01"), "winter");
});

test("Easter moves, and in 2029 it is on 1 April", () => {
  for (const date of ["2028-04-16", "2029-04-01", "2030-04-21", "2035-03-25", "2038-04-25", "2049-04-18", "2076-04-19"]) {
    assert.equal(logoOn(date), "easter", date);
    assert.equal(datesOf(Number(date.slice(0, 4))).filter((day) => logoOn(day) === "easter").length, 1);
  }
});

test("Programmers' Day is a day earlier in leap years", () => {
  assert.equal(logoOn("2028-09-12"), "pixels");
  assert.equal(logoOn("2028-09-13"), "autumn");
  assert.equal(logoOn("2029-09-13"), "pixels");
});

test("every drawing is shown, and none is missing", async () => {
  const drawings = JSON.parse(await readFile(new URL("../components/logo-drawings.json", import.meta.url), "utf8"));

  assert.deepEqual(new Set(datesOf(2027).map(logoOn)), new Set(Object.keys(drawings)));
});
