import assert from "node:assert/strict";
import test from "node:test";

import {
  clampPage,
  paginationHref,
  paginationNavigation,
  visiblePageTokens,
} from "../lib/pagination.ts";

const BASE = "https://example.test";

function hrefUrl(href) {
  return new URL(href, BASE);
}

test("pagination href keeps search, task_id, mine and unrelated params", () => {
  const params = new URLSearchParams(
    "search=dinamika&task_id=abc-1&mine=1&foo=bar&page=2",
  );
  const url = hrefUrl(paginationHref("/submissions", params, 3, 30));

  assert.equal(url.pathname, "/submissions");
  assert.equal(url.searchParams.get("page"), "3");
  assert.equal(url.searchParams.get("limit"), "30");
  assert.equal(url.searchParams.get("search"), "dinamika");
  assert.equal(url.searchParams.get("task_id"), "abc-1");
  assert.equal(url.searchParams.get("mine"), "1");
  assert.equal(url.searchParams.get("foo"), "bar");
});

test("pagination href preserves the URL limit when the prop is omitted", () => {
  const params = new URLSearchParams("page=2&limit=50");
  const url = hrefUrl(paginationHref("/submissions", params, 4));

  assert.equal(url.searchParams.get("page"), "4");
  assert.equal(url.searchParams.get("limit"), "50");
});

test("pagination href does not invent a limit for the server default", () => {
  const params = new URLSearchParams("search=kvantors");
  const url = hrefUrl(paginationHref("/submissions", params, 2));

  assert.equal(url.searchParams.get("page"), "2");
  assert.equal(url.searchParams.has("limit"), false);
  assert.equal(url.searchParams.get("search"), "kvantors");
});

test("pagination href lets the limit prop win over the URL limit", () => {
  const params = new URLSearchParams("page=1&limit=50");
  const url = hrefUrl(paginationHref("/submissions", params, 2, 15));

  assert.equal(url.searchParams.get("page"), "2");
  assert.equal(url.searchParams.get("limit"), "15");
});

test("pagination href encodes search values without losing characters", () => {
  const search = "a&b=c d/ž";
  const params = new URLSearchParams({ search, mine: "1" });
  const href = paginationHref("/submissions", params, 1, 30);

  assert.ok(!href.includes("search=a&b"));
  const url = hrefUrl(href);
  assert.equal(url.searchParams.get("search"), search);
  assert.equal(url.searchParams.get("mine"), "1");
  assert.equal(url.searchParams.size, 4);
});

test("pagination href does not mutate the source search params", () => {
  const params = new URLSearchParams(
    "page=1&limit=50&search=dinamika&task_id=abc&mine=1",
  );
  const before = params.toString();

  paginationHref("/submissions", params, 7, 15);

  assert.equal(params.toString(), before);
  assert.equal(params.get("page"), "1");
  assert.equal(params.get("limit"), "50");
});

test("pagination href always produces a valid positive page", () => {
  const params = new URLSearchParams("search=test");

  for (const page of [0, -3, Number.NaN, Number.POSITIVE_INFINITY]) {
    const url = hrefUrl(paginationHref("/submissions", params, page));
    assert.equal(url.searchParams.get("page"), "1", String(page));
  }

  assert.equal(
    hrefUrl(paginationHref("/submissions", params, 2.9)).searchParams.get(
      "page",
    ),
    "2",
  );
});

test("pagination href keeps page 1 navigation explicit", () => {
  const url = hrefUrl(
    paginationHref("/submissions", new URLSearchParams("task_id=abc"), 1, 30),
  );

  assert.equal(url.pathname, "/submissions");
  assert.equal(url.searchParams.get("task_id"), "abc");
  assert.equal(url.searchParams.get("page"), "1");
  assert.equal(url.searchParams.get("limit"), "30");
});

test("previous and next are bounded by the page range", () => {
  assert.deepEqual(paginationNavigation(1, 5), {
    previousPage: null,
    nextPage: 2,
  });
  assert.deepEqual(paginationNavigation(3, 5), {
    previousPage: 2,
    nextPage: 4,
  });
  assert.deepEqual(paginationNavigation(5, 5), {
    previousPage: 4,
    nextPage: null,
  });
  assert.deepEqual(paginationNavigation(0, 5), {
    previousPage: null,
    nextPage: 2,
  });
  assert.deepEqual(paginationNavigation(99, 5), {
    previousPage: 4,
    nextPage: null,
  });
  assert.deepEqual(paginationNavigation(1, 1), {
    previousPage: null,
    nextPage: null,
  });
});

test("clampPage normalizes page bounds", () => {
  assert.equal(clampPage(0, 5), 1);
  assert.equal(clampPage(-2, 5), 1);
  assert.equal(clampPage(3, 5), 3);
  assert.equal(clampPage(8, 5), 5);
  assert.equal(clampPage(4, 0), 1);
});

test("visible page tokens insert ellipsis only across gaps", () => {
  assert.deepEqual(visiblePageTokens(1, 1), [1]);
  assert.deepEqual(visiblePageTokens(1, 3), [1, 2, 3]);
  assert.deepEqual(visiblePageTokens(2, 10), [
    1,
    2,
    3,
    "ellipsis",
    10,
  ]);
  assert.deepEqual(visiblePageTokens(5, 10), [
    1,
    "ellipsis",
    4,
    5,
    6,
    "ellipsis",
    10,
  ]);
  assert.deepEqual(visiblePageTokens(9, 10), [
    1,
    "ellipsis",
    8,
    9,
    10,
  ]);
  assert.deepEqual(visiblePageTokens(1, 0), []);
});
