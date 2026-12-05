"use client";

import React from "react";
import Link from "next/link";
import { Pagination } from "@heroui/react";
import { usePathname, useSearchParams } from "next/navigation";

import {
  paginationHref,
  paginationNavigation,
  visiblePageTokens,
} from "@/lib/pagination";

interface PaginationControlProps {
  currentPage: number;
  totalPages: number;
  limit?: number;
  /** Full page list (default) or only previous/next for compact layouts. */
  variant?: "full" | "prevNext";
}

/*
 * Navigation uses native NextLink anchors, not RAC buttons with onPress.
 * The anchor href is valid in the server-rendered HTML, so pagination works
 * before hydration and without JavaScript; no pending state is needed.
 */
export default function PaginationControl({
  currentPage,
  totalPages,
  limit,
  variant = "full",
}: PaginationControlProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages < 1) {
    return null;
  }

  const pageTokens = visiblePageTokens(currentPage, totalPages, 1);
  const { previousPage, nextPage } = paginationNavigation(
    currentPage,
    totalPages
  );

  /* Flat grey pills + blue active: HeroUI defaults are very low-contrast on white. */
  const navClass =
    "rounded-small !bg-zinc-200 !text-zinc-800 shadow-sm transition-[background-color,color] hover:!bg-zinc-300 data-[hovered]:!bg-zinc-300";
  const pageIdleClass =
    "min-w-8 rounded-small font-medium tabular-nums !bg-zinc-200 !text-zinc-800 shadow-sm transition-[background-color,color] hover:!bg-zinc-300 data-[hovered]:!bg-zinc-300";
  const pageActiveClass =
    "min-w-8 rounded-small font-medium tabular-nums !bg-blue-600 !text-white shadow-sm hover:!bg-blue-700 data-[hovered]:!bg-blue-700";

  /* Compact nav pills for prev/next-only (e.g. mobile toolbar next to Filtri). */
  const navClassCompact =
    "rounded-small h-7 min-h-7 min-w-7 w-7 !bg-zinc-200 !text-zinc-800 shadow-sm transition-[background-color,color] hover:!bg-zinc-300 data-[hovered]:!bg-zinc-300 [&_svg]:size-3.5";

  if (variant === "prevNext") {
    return (
      <div className="box-border inline-flex h-9 min-h-9 min-w-0 shrink-0 items-center rounded-sm border-small border-divider bg-white px-1">
        <Pagination
          size="sm"
          className="m-0 min-h-0 min-w-0 gap-0 border-0 bg-transparent p-0 text-xs shadow-none"
        >
          <Pagination.Content className="flex min-h-0 min-w-0 flex-nowrap items-center gap-1 py-0">
            <Pagination.Item className="shrink-0">
              {previousPage === null ? (
                <span
                  role="link"
                  aria-disabled="true"
                  aria-label="Iepriekšējā lapa"
                  data-slot="pagination-previous"
                  className={`${navClassCompact} pagination__link pagination__link--nav`}
                >
                  <Pagination.PreviousIcon />
                </span>
              ) : (
                <Link
                  prefetch={false}
                  href={paginationHref(
                    pathname,
                    searchParams,
                    previousPage,
                    limit
                  )}
                  aria-label="Iepriekšējā lapa"
                  data-slot="pagination-previous"
                  className={`${navClassCompact} pagination__link pagination__link--nav`}
                >
                  <Pagination.PreviousIcon />
                </Link>
              )}
            </Pagination.Item>
            <Pagination.Item className="shrink-0">
              {nextPage === null ? (
                <span
                  role="link"
                  aria-disabled="true"
                  aria-label="Nākamā lapa"
                  data-slot="pagination-next"
                  className={`${navClassCompact} pagination__link pagination__link--nav`}
                >
                  <Pagination.NextIcon />
                </span>
              ) : (
                <Link
                  prefetch={false}
                  href={paginationHref(pathname, searchParams, nextPage, limit)}
                  aria-label="Nākamā lapa"
                  data-slot="pagination-next"
                  className={`${navClassCompact} pagination__link pagination__link--nav`}
                >
                  <Pagination.NextIcon />
                </Link>
              )}
            </Pagination.Item>
          </Pagination.Content>
        </Pagination>
      </div>
    );
  }

  return (
    <div className="box-border inline-flex h-11 min-h-11 min-w-0 max-w-full items-center rounded-sm border-small border-divider bg-white px-1.5">
      <Pagination
        size="sm"
        className="m-0 min-h-0 w-auto min-w-0 gap-0 border-0 bg-transparent p-0 text-sm shadow-none"
      >
        <Pagination.Content className="flex min-h-0 min-w-0 max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto overflow-y-hidden overscroll-x-contain py-0 [scrollbar-width:thin]">
          <Pagination.Item className="shrink-0">
            {previousPage === null ? (
              <span
                role="link"
                aria-disabled="true"
                aria-label="Iepriekšējā lapa"
                data-slot="pagination-previous"
                className={`${navClass} pagination__link pagination__link--nav`}
              >
                <Pagination.PreviousIcon />
              </span>
            ) : (
              <Link
                prefetch={false}
                href={paginationHref(pathname, searchParams, previousPage, limit)}
                aria-label="Iepriekšējā lapa"
                data-slot="pagination-previous"
                className={`${navClass} pagination__link pagination__link--nav`}
              >
                <Pagination.PreviousIcon />
              </Link>
            )}
          </Pagination.Item>

          {pageTokens.map((token, idx) => (
            <Pagination.Item
              key={typeof token === "number" ? `page-${token}` : `gap-${idx}`}
              className="shrink-0"
            >
              {token === "ellipsis" ? (
                <Pagination.Ellipsis className="text-zinc-500" />
              ) : (
                <Link
                  prefetch={false}
                  href={paginationHref(pathname, searchParams, token, limit)}
                  aria-current={token === currentPage ? "page" : undefined}
                  data-active={token === currentPage ? "true" : undefined}
                  data-slot="pagination-link"
                  className={`${
                    token === currentPage ? pageActiveClass : pageIdleClass
                  } pagination__link`}
                >
                  {token}
                </Link>
              )}
            </Pagination.Item>
          ))}

          <Pagination.Item className="shrink-0">
            {nextPage === null ? (
              <span
                role="link"
                aria-disabled="true"
                aria-label="Nākamā lapa"
                data-slot="pagination-next"
                className={`${navClass} pagination__link pagination__link--nav`}
              >
                <Pagination.NextIcon />
              </span>
            ) : (
              <Link
                prefetch={false}
                href={paginationHref(pathname, searchParams, nextPage, limit)}
                aria-label="Nākamā lapa"
                data-slot="pagination-next"
                className={`${navClass} pagination__link pagination__link--nav`}
              >
                <Pagination.NextIcon />
              </Link>
            )}
          </Pagination.Item>
        </Pagination.Content>
      </Pagination>
    </div>
  );
}
