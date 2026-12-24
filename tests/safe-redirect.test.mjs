import assert from "node:assert/strict";
import test from "node:test";

const { safeRedirect } = await import("../lib/safe-redirect.ts");

test("addresses on this site are kept", () => {
  for (const address of ["/tasks", "/join/abc234", "/tasks?origin=LIO&year=2024#top", "/users/a%2Fb"]) {
    assert.equal(safeRedirect(address), address);
  }
});

test("addresses that leave the site are dropped", () => {
  for (const address of [
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "/\t/example.com",
    "/.//example.com",
    "/tasks/..//example.com",
    "javascript:alert(1)",
    "tasks",
    "",
    null,
    undefined,
  ]) {
    assert.equal(safeRedirect(address), undefined, String(address));
  }
});
