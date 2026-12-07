import { cx, formatPrice, getStorefront } from '#/core/storefront/sdk';

import {
  AdjustmentsHorizontalIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from '#/ui/public/icons/outline-24';
import { AutoSubmitSelect } from './public/auto-submit-select';
import { PriceRangeForm } from './public/price-range-form';

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

/**
 * @param {string} pathname
 * @param {string} search
 * @param {Record<string, unknown>} [overrides]
 * @param {string[]} [remove]
 */
export function buildCatalogHref(
  pathname,
  search,
  overrides = {},
  remove = []
) {
  const params = new URLSearchParams(search);
  for (const key of remove) {
    params.delete(key);
  }
  for (const [key, value] of Object.entries(overrides)) {
    if (value == null || value === '') {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
  }
  params.delete('page');
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * @param {string} pathname
 * @param {string} search
 * @param {string} attrName
 * @param {string} attrValue
 */
export function buildAttributeHref(pathname, search, attrName, attrValue) {
  const params = new URLSearchParams(search);
  const paramKey = `attr_${attrName}`;
  const current = (params.get(paramKey) ?? '').split(',').filter(Boolean);
  const isActive = current.includes(attrValue);
  const next = isActive
    ? current.filter((v) => v !== attrValue)
    : [...current, attrValue];
  if (next.length > 0) {
    params.set(paramKey, next.join(','));
  } else {
    params.delete(paramKey);
  }
  params.delete('page');
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * @param {import('remix/component').Handle<{
 *   filters: any,
 *   facets?: any,
 *   locale?: string,
 *   currency?: string,
 *   pathname: string,
 *   clearHref: string,
 * }>} handle
 */
export function CatalogActiveFilters(handle) {
  return () => {
    const { filters, facets, locale, currency, pathname, clearHref } =
      handle.props;
    const { search } = getStorefront(handle);
    const {
      categoryId,
      priceMin,
      priceMax,
      inStock,
      attributes = {},
    } = filters;
    /** @type {{ label: string, href: string }[]} */
    const chips = [];

    if (categoryId) {
      const cat = facets?.categories?.find(
        (/** @type {any} */ c) => c.id === categoryId
      );
      chips.push({
        label: cat ? cat.name : categoryId,
        href: buildCatalogHref(pathname, search, {}, ['category']),
      });
    }

    if (priceMin != null || priceMax != null) {
      const minLabel =
        priceMin != null
          ? formatPrice(priceMin, currency ?? 'USD', locale ?? 'en')
          : null;
      const maxLabel =
        priceMax != null
          ? formatPrice(priceMax, currency ?? 'USD', locale ?? 'en')
          : null;
      const label =
        minLabel && maxLabel
          ? `${minLabel} – ${maxLabel}`
          : minLabel
            ? `From ${minLabel}`
            : `Up to ${maxLabel}`;
      chips.push({
        label,
        href: buildCatalogHref(pathname, search, {}, ['priceMin', 'priceMax']),
      });
    }

    if (inStock) {
      chips.push({
        label: 'In stock',
        href: buildCatalogHref(pathname, search, {}, ['inStock']),
      });
    }

    for (const [name, values] of Object.entries(attributes)) {
      if (!Array.isArray(values) || values.length === 0) continue;
      for (const val of values) {
        const params = new URLSearchParams(search);
        const paramKey = `attr_${name}`;
        const current = (params.get(paramKey) ?? '').split(',').filter(Boolean);
        const next = current.filter((v) => v !== val);
        if (next.length > 0) {
          params.set(paramKey, next.join(','));
        } else {
          params.delete(paramKey);
        }
        params.delete('page');
        const query = params.toString();
        chips.push({
          label: `${name}: ${val}`,
          href: query ? `${pathname}?${query}` : pathname,
        });
      }
    }

    if (!chips.length) return null;

    return (
      <div className="flex flex-wrap items-center gap-2">
        {chips.map((chip) => (
          <a
            key={chip.label}
            href={chip.href}
            className="flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-700 transition-colors hover:border-stone-500 hover:bg-stone-50"
          >
            {chip.label}
            <XMarkIcon className="h-3 w-3 text-stone-400" />
          </a>
        ))}
        <a
          href={clearHref}
          className="text-xs font-medium text-stone-500 underline underline-offset-2 hover:text-stone-900"
        >
          Clear all
        </a>
      </div>
    );
  };
}

/**
 * @param {import('remix/component').Handle<{
 *   facets?: any,
 *   filters: any,
 *   pathname: string,
 * }>} handle
 */
function CategoryFacet(handle) {
  return () => {
    const { facets, filters, pathname } = handle.props;
    const { search } = getStorefront(handle);
    if (!facets?.categories?.length) return null;

    return (
      <div>
        <h3 className="mb-3 text-xs font-semibold tracking-widest text-stone-500 uppercase">
          Category
        </h3>
        <ul className="space-y-1.5">
          {facets.categories.map((/** @type {any} */ cat) => {
            const isActive = filters.categoryId === cat.id;
            const href = isActive
              ? buildCatalogHref(pathname, search, {}, ['category'])
              : buildCatalogHref(pathname, search, { category: cat.id });
            return (
              <li key={cat.id}>
                <a
                  href={href}
                  className={cx(
                    'flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors',
                    isActive
                      ? 'bg-stone-900 font-medium text-white'
                      : 'text-stone-700 hover:bg-stone-100'
                  )}
                >
                  <span>{cat.name}</span>
                  <span
                    className={cx(
                      'text-xs',
                      isActive ? 'text-stone-300' : 'text-stone-400'
                    )}
                  >
                    {cat.count}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };
}

/**
 * @param {import('remix/component').Handle<{
 *   facets?: any,
 *   filters: any,
 *   currency?: string,
 *   locale?: string,
 *   pathname: string,
 * }>} handle
 */
function PriceRangeFacet(handle) {
  return () => {
    const { facets, filters, currency, locale, pathname } = handle.props;
    const { search } = getStorefront(handle);
    const { min: facetMin = 0, max: facetMax = 0 } = facets?.price ?? {};

    if (facetMax === 0) return null;

    const minDollars =
      filters.priceMin != null ? (filters.priceMin / 100).toFixed(0) : '';
    const maxDollars =
      filters.priceMax != null ? (filters.priceMax / 100).toFixed(0) : '';

    return (
      <div>
        <h3 className="mb-3 text-xs font-semibold tracking-widest text-stone-500 uppercase">
          Price
        </h3>
        <p className="mb-3 text-xs text-stone-500">
          Range: {formatPrice(facetMin, currency ?? 'USD', locale ?? 'en')} –{' '}
          {formatPrice(facetMax, currency ?? 'USD', locale ?? 'en')}
        </p>
        <PriceRangeForm
          pathname={pathname}
          search={search}
          minValue={minDollars}
          maxValue={maxDollars}
          minBound={Math.floor(facetMin / 100)}
          maxBound={Math.ceil(facetMax / 100)}
          submitLabel="Go"
        />
      </div>
    );
  };
}

/**
 * @param {import('remix/component').Handle<{
 *   facets?: any,
 *   filters: any,
 *   pathname: string,
 * }>} handle
 */
function AvailabilityFacet(handle) {
  return () => {
    const { facets, filters, pathname } = handle.props;
    const { search } = getStorefront(handle);
    const { inStock: inStockCount = 0, total = 0 } = facets?.availability ?? {};

    if (total === 0 || inStockCount === total) return null;

    const isActive = filters.inStock === true;
    const href = isActive
      ? buildCatalogHref(pathname, search, {}, ['inStock'])
      : buildCatalogHref(pathname, search, { inStock: '1' });

    return (
      <div>
        <h3 className="mb-3 text-xs font-semibold tracking-widest text-stone-500 uppercase">
          Availability
        </h3>
        <a
          href={href}
          className={cx(
            'flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors',
            isActive
              ? 'bg-stone-900 font-medium text-white'
              : 'text-stone-700 hover:bg-stone-100'
          )}
        >
          <span>In stock</span>
          <span
            className={cx(
              'text-xs',
              isActive ? 'text-stone-300' : 'text-stone-400'
            )}
          >
            {inStockCount}
          </span>
        </a>
      </div>
    );
  };
}

/**
 * @param {import('remix/component').Handle<{
 *   facets?: any,
 *   filters: any,
 *   pathname: string,
 * }>} handle
 */
function AttributeFacets(handle) {
  return () => {
    const { facets, filters, pathname } = handle.props;
    const { search } = getStorefront(handle);
    if (!facets?.attributes?.length) return null;

    return (
      <>
        {facets.attributes.map((/** @type {any} */ attr) => {
          const activeVals = filters.attributes?.[attr.name] ?? [];
          return (
            <div key={attr.name}>
              <h3 className="mb-3 text-xs font-semibold tracking-widest text-stone-500 uppercase">
                {attr.name}
              </h3>
              <ul className="space-y-1.5">
                {attr.values.map((/** @type {any} */ v) => {
                  const isActive = activeVals.includes(v.value);
                  const href = buildAttributeHref(
                    pathname,
                    search,
                    attr.name,
                    v.value
                  );
                  return (
                    <li key={v.value}>
                      <a
                        href={href}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-stone-700 transition-colors hover:bg-stone-100"
                      >
                        <span
                          className={cx(
                            'flex h-4 w-4 items-center justify-center rounded border',
                            isActive
                              ? 'border-stone-900 bg-stone-900 text-white'
                              : 'border-stone-400'
                          )}
                        >
                          {isActive ? (
                            <svg
                              className="h-2.5 w-2.5"
                              viewBox="0 0 10 10"
                              fill="currentColor"
                            >
                              <path
                                d="M1.5 5L4 7.5L8.5 2.5"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          ) : null}
                        </span>
                        <span className="flex-1">{v.value}</span>
                        <span className="text-xs text-stone-400">
                          {v.count}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </>
    );
  };
}

/**
 * @param {import('remix/component').Handle<{
 *   facets?: any,
 *   filters: any,
 *   currency?: string,
 *   locale?: string,
 *   pathname: string,
 *   hideCategoryFacet?: boolean,
 * }>} handle
 */
export function CatalogFilterSidebar(handle) {
  return () => {
    const {
      facets,
      filters,
      currency,
      locale,
      pathname,
      hideCategoryFacet = false,
    } = handle.props;

    if (!catalogHasFacets(facets, { hideCategoryFacet })) return null;

    return (
      <aside className="space-y-8">
        {hideCategoryFacet ? null : (
          <CategoryFacet
            facets={facets}
            filters={filters}
            pathname={pathname}
          />
        )}
        <PriceRangeFacet
          facets={facets}
          filters={filters}
          currency={currency}
          locale={locale}
          pathname={pathname}
        />
        <AvailabilityFacet
          facets={facets}
          filters={filters}
          pathname={pathname}
        />
        <AttributeFacets
          facets={facets}
          filters={filters}
          pathname={pathname}
        />
      </aside>
    );
  };
}

/**
 * The sort select: a GET form that keeps the other catalog params. The
 * `AutoSubmitSelect` island submits it on change; without JavaScript the
 * <noscript> button does.
 *
 * @param {import('remix/component').Handle<{ sort: string, pathname: string }>} handle
 */
export function CatalogSortSelect(handle) {
  return () => {
    const { sort, pathname } = handle.props;
    const { search } = getStorefront(handle);
    const kept = [...new URLSearchParams(search)].filter(
      ([key]) => key !== 'sort' && key !== 'page'
    );

    return (
      <form method="get" action={pathname} className="flex items-center gap-2">
        <span className="text-xs font-medium text-stone-500">Sort</span>
        <AutoSubmitSelect
          name="sort"
          value={sort}
          options={SORT_OPTIONS}
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-700 focus:border-stone-500 focus:outline-none"
        />
        <noscript>
          <button
            type="submit"
            className="rounded-lg border border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-800"
          >
            Go
          </button>
        </noscript>
        {kept.map(([key, value], index) => (
          <input
            key={`${index}:${key}`}
            type="hidden"
            name={key}
            value={value}
          />
        ))}
      </form>
    );
  };
}

/**
 * @param {import('remix/component').Handle<{
 *   facets?: any,
 *   filters: any,
 *   currency?: string,
 *   locale?: string,
 *   pathname: string,
 *   hideCategoryFacet?: boolean,
 * }>} handle
 */
export function CatalogMobileFilters(handle) {
  return () => {
    const {
      facets,
      filters,
      currency,
      locale,
      pathname,
      hideCategoryFacet = false,
    } = handle.props;
    const hasFacets =
      (!hideCategoryFacet && facets?.categories?.length) ||
      facets?.attributes?.length ||
      facets?.price?.max > 0;

    if (!hasFacets) return null;

    return (
      <details className="mb-6 rounded-xl border border-stone-200 bg-white lg:hidden">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium text-stone-700">
          <AdjustmentsHorizontalIcon className="h-4 w-4 text-stone-500" />
          Filters
        </summary>
        <div className="space-y-6 border-t border-stone-200 px-4 py-5">
          <CatalogFilterSidebar
            facets={facets}
            filters={filters}
            currency={currency}
            locale={locale}
            pathname={pathname}
            hideCategoryFacet={hideCategoryFacet}
          />
        </div>
      </details>
    );
  };
}

/**
 * @param {import('remix/component').Handle<{ query?: string, action?: string }>} handle
 */
export function CatalogSearchBar(handle) {
  return () => {
    const { query, action = '/search' } = handle.props;
    return (
      <form method="get" action={action} className="w-full">
        <div className="flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-3 focus-within:border-stone-700 focus-within:ring-2 focus-within:ring-stone-200">
          <MagnifyingGlassIcon className="h-5 w-5 shrink-0 text-stone-400" />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search products…"
            autoComplete="off"
            className="flex-1 bg-transparent text-sm text-stone-900 outline-none placeholder:text-stone-400"
          />
          {query ? (
            <a
              href={action}
              className="text-stone-400 hover:text-stone-700"
              aria-label="Clear search"
            >
              <XMarkIcon className="h-4 w-4" />
            </a>
          ) : null}
        </div>
      </form>
    );
  };
}

/**
 * @param {any} facets
 * @param {{ hideCategoryFacet?: boolean }} [options]
 */
export function catalogHasFacets(facets, { hideCategoryFacet = false } = {}) {
  return (
    (!hideCategoryFacet && facets?.categories?.length) ||
    facets?.attributes?.length ||
    facets?.price?.max > 0 ||
    (facets?.availability?.total > 0 &&
      facets?.availability?.inStock < facets?.availability?.total)
  );
}
