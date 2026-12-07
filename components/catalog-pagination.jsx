import { STOREFRONT_CATALOG_PAGE_SIZE } from '#/core/storefront/sdk';

import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from '#/ui/public/icons/outline-24';

/**
 * @param {import('remix/component').Handle<{
 *   page: number,
 *   total: number,
 *   pathname: string,
 *   search?: string,
 *   pageSize?: number,
 * }>} handle
 */
export default function CatalogPagination(handle) {
  return () => {
    const {
      page,
      total,
      pathname,
      search = '',
      pageSize = STOREFRONT_CATALOG_PAGE_SIZE,
    } = handle.props;
    const totalPages = Math.ceil(total / pageSize);
    if (totalPages <= 1) return null;

    const hasPrev = page > 1;
    const hasNext = page < totalPages;

    /** @param {number} nextPage */
    function pageHref(nextPage) {
      const params = new URLSearchParams(search);
      params.set('page', String(nextPage));
      const query = params.toString();
      return query ? `${pathname}?${query}` : pathname;
    }

    return (
      <nav
        className="mt-10 flex items-center justify-center gap-4"
        aria-label="Pagination"
      >
        {hasPrev ? (
          <a
            href={pageHref(page - 1)}
            className="flex items-center gap-1 text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Previous
          </a>
        ) : (
          <span className="flex items-center gap-1 text-sm text-stone-300">
            <ChevronLeftIcon className="h-4 w-4" />
            Previous
          </span>
        )}
        <span className="text-sm text-stone-500">
          Page {page} of {totalPages}
        </span>
        {hasNext ? (
          <a
            href={pageHref(page + 1)}
            className="flex items-center gap-1 text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            Next
            <ChevronRightIcon className="h-4 w-4" />
          </a>
        ) : (
          <span className="flex items-center gap-1 text-sm text-stone-300">
            Next
            <ChevronRightIcon className="h-4 w-4" />
          </span>
        )}
      </nav>
    );
  };
}
