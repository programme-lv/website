// Pure pagination helpers shared by the page controls and their node tests.
//
// Pagination navigates with real links so the controls work before hydration
// and without JavaScript. The helpers never mutate the caller's search params:
// Next's ReadonlyURLSearchParams is copied before any key is written.

export type PageToken = number | "ellipsis";

export interface SearchParamsLike {
	toString(): string;
}

/** Page numbers plus ellipsis markers for gaps between them. */
export function visiblePageTokens(
	current: number,
	total: number,
	siblings = 1,
): PageToken[] {
	if (total < 1) return [];
	if (total === 1) return [1];

	const left = Math.max(current - siblings, 1);
	const right = Math.min(current + siblings, total);

	const pages = new Set<number>();
	pages.add(1);
	pages.add(total);
	for (let page = left; page <= right; page++) pages.add(page);

	const sorted = Array.from(pages).sort((a, b) => a - b);
	const tokens: PageToken[] = [];
	for (let i = 0; i < sorted.length; i++) {
		if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
			tokens.push("ellipsis");
		}
		tokens.push(sorted[i]);
	}
	return tokens;
}

/** Clamp a page number to the valid 1..totalPages range. */
export function clampPage(page: number, totalPages: number): number {
	const total = Number.isFinite(totalPages)
		? Math.max(1, Math.floor(totalPages))
		: 1;
	const value = Number.isFinite(page) ? Math.floor(page) : 1;
	return Math.min(Math.max(value, 1), total);
}

/**
 * Previous/next page numbers for the current page, or null at the edges.
 * Returning null is what lets the component render a disabled placeholder
 * instead of a link with an invalid or inactive href.
 */
export function paginationNavigation(
	currentPage: number,
	totalPages: number,
): { previousPage: number | null; nextPage: number | null } {
	const total = Number.isFinite(totalPages)
		? Math.max(1, Math.floor(totalPages))
		: 1;
	const current = clampPage(currentPage, total);
	return {
		previousPage: current > 1 ? current - 1 : null,
		nextPage: current < total ? current + 1 : null,
	};
}

/**
 * Absolute path plus query for a page link.
 *
 * All existing params (search, task_id, mine, an existing limit and anything
 * else) are preserved. A supplied limit wins over the one in the URL. When the
 * limit prop is omitted, the URL limit is left untouched so the server-side
 * default still applies.
 */
export function paginationHref(
	pathname: string,
	searchParams: SearchParamsLike,
	page: number,
	limit?: number,
): string {
	const params = new URLSearchParams(searchParams.toString());
	params.set("page", String(clampPage(page, Number.MAX_SAFE_INTEGER)));
	if (limit != null && Number.isFinite(limit) && limit > 0) {
		params.set("limit", String(Math.floor(limit)));
	}
	const query = params.toString();
	return query ? `${pathname}?${query}` : pathname;
}
