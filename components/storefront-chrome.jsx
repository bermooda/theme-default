import { SlotBlocks, getStorefront, getT } from '#/core/storefront/sdk';

import {
  MagnifyingGlassIcon,
  ShoppingCartIcon,
  SparklesIcon,
} from '#/ui/public/icons/outline-24';
import CurrencySwitcher from './currency-switcher';
import LocaleSwitcher from './locale-switcher';

export const STOREFRONT_GREEN = '#2f4a3a';
export const STOREFRONT_CREAM = '#f7f1e6';
export const STOREFRONT_SAND = '#e8dcc4';
export const STOREFRONT_PAGE_BG = '#fbf7ef';

function StorefrontPromoBar() {
  return () => (
    <div
      className="border-b border-stone-200"
      style={{ background: STOREFRONT_GREEN }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium tracking-wide text-white sm:px-6 lg:px-8">
        <SparklesIcon className="h-4 w-4 shrink-0 text-amber-200" />
        <span>
          Take <strong>15% off</strong> your first order with code{' '}
          <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono">
            WELCOME15
          </span>
        </span>
      </div>
    </div>
  );
}

/** @param {import('remix/component').Handle<{ items?: any[], className?: string }>} handle */
function MenuLinks(handle) {
  return () => {
    const { items, className } = handle.props;
    if (!items?.length) return null;

    return (
      <div className={className}>
        {items.map((item) => {
          const linkProps = item.openInNew
            ? { target: '_blank', rel: 'noopener noreferrer' }
            : {};
          return (
            <a
              key={item.id}
              href={item.url || '/'}
              className="hover:text-stone-900"
              {...linkProps}
            >
              {item.label}
            </a>
          );
        })}
      </div>
    );
  };
}

/** @param {import('remix/component').Handle<{ items?: any[] }>} handle */
function StorefrontSubHeader(handle) {
  return () => {
    const { items = [] } = handle.props;
    return (
      <div
        className="border-b border-stone-200"
        style={{ background: STOREFRONT_PAGE_BG }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-5 sm:flex-row sm:px-6 lg:px-8">
          <form
            method="get"
            action="/search"
            className="flex flex-1 items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 focus-within:border-stone-700 focus-within:ring-2 focus-within:ring-stone-200 sm:max-w-md"
          >
            <MagnifyingGlassIcon className="h-4 w-4 shrink-0 text-stone-400" />
            <input
              type="search"
              name="q"
              placeholder="Search the shop"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-stone-400"
            />
          </form>
          <MenuLinks
            items={items}
            className="flex items-center gap-5 text-xs tracking-wide text-stone-600 uppercase"
          />
        </div>
      </div>
    );
  };
}

/**
 * @param {import('remix/component').Handle<{
 *   locale: string,
 *   currency: string,
 *   availableLocales: string[],
 *   availableCurrencies: string[],
 *   menuItems?: any[],
 *   slotBlocks?: any[],
 *   slotProps?: Record<string, unknown>,
 * }>} handle
 */
function StorefrontMainNav(handle) {
  return () => {
    const {
      locale,
      currency,
      availableLocales,
      availableCurrencies,
      menuItems = [],
      slotBlocks = [],
      slotProps,
    } = handle.props;
    const t = getT(handle);

    return (
      <header
        className="sticky top-0 z-50 border-b border-stone-200 backdrop-blur-sm"
        style={{ background: `${STOREFRONT_PAGE_BG}f2` }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="/"
            className="font-serif text-xl tracking-tight text-stone-900 transition-colors hover:opacity-80"
          >
            bermooda
          </a>
          <nav className="hidden items-center gap-6 md:flex">
            {menuItems.length > 0 ? (
              menuItems.map((item) => (
                <a
                  key={item.id}
                  href={item.url || '/'}
                  className="text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
                  {...(item.openInNew
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  {item.label}
                </a>
              ))
            ) : (
              <a
                href="/"
                className="text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
              >
                {t('nav.home')}
              </a>
            )}
          </nav>
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2 text-stone-700">
              <LocaleSwitcher
                currentLocale={locale}
                availableLocales={availableLocales}
              />
              <CurrencySwitcher
                currentCurrency={currency}
                availableCurrencies={availableCurrencies}
              />
            </div>
            <a
              href="/cart"
              aria-label={t('nav.cart')}
              className="rounded-full p-2 text-stone-600 transition-colors hover:bg-stone-200/60 hover:text-stone-900"
            >
              <ShoppingCartIcon className="h-6 w-6" />
            </a>
            <a
              href="/account"
              className="hidden text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 sm:inline"
            >
              {t('nav.account')}
            </a>
          </div>
        </div>
        {slotBlocks.length > 0 && (
          <div className="border-t border-stone-200">
            <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
              <SlotBlocks blocks={slotBlocks} slotProps={slotProps} />
            </div>
          </div>
        )}
      </header>
    );
  };
}

/**
 * @param {import('remix/component').Handle<{
 *   items?: any[],
 *   slotBlocks?: any[],
 *   slotProps?: Record<string, unknown>,
 * }>} handle
 */
function StorefrontFooter(handle) {
  return () => {
    const { items = [], slotBlocks = [], slotProps } = handle.props;
    const year = new Date().getFullYear();

    return (
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          {slotBlocks.length > 0 && (
            <div className="mb-6">
              <SlotBlocks blocks={slotBlocks} slotProps={slotProps} />
            </div>
          )}
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-center text-sm text-stone-500">
              &copy; {year} bermooda. All rights reserved.
            </p>
            {items.length > 0 ? (
              <MenuLinks
                items={items}
                className="flex gap-6 text-xs font-semibold tracking-wide text-stone-600 uppercase"
              />
            ) : (
              <div className="flex gap-6 text-xs font-semibold tracking-wide text-stone-600 uppercase">
                <a href="/" className="hover:text-stone-900">
                  Shipping
                </a>
                <a href="/" className="hover:text-stone-900">
                  Returns
                </a>
                <a href="/account/login" className="hover:text-stone-900">
                  Account
                </a>
              </div>
            )}
          </div>
        </div>
      </footer>
    );
  };
}

/**
 * Shared storefront frame: promo bar, search strip, main nav, scrollable main,
 * footer. Reads the storefront layout data (`getStorefront`).
 *
 * @param {import('remix/component').Handle<{ children?: import('remix/component').RemixNode }>} handle
 */
export default function StorefrontShell(handle) {
  return () => {
    const layoutData = getStorefront(handle);
    const {
      locale,
      currency,
      availableLocales,
      availableCurrencies,
      menus,
      slotBlocks,
    } = layoutData;
    const headerSlotBlocks = slotBlocks['layout.header'] ?? [];
    const footerSlotBlocks = slotBlocks['layout.footer'] ?? [];
    const { children } = handle.props;

    return (
      <div
        className="flex min-h-screen flex-col font-sans text-stone-800 antialiased"
        style={{ background: STOREFRONT_PAGE_BG }}
      >
        <StorefrontPromoBar />
        <StorefrontSubHeader items={menus.subHeader} />
        <StorefrontMainNav
          locale={locale}
          currency={currency}
          availableLocales={availableLocales}
          availableCurrencies={availableCurrencies}
          menuItems={menus.main}
          slotBlocks={headerSlotBlocks}
          slotProps={layoutData}
        />
        <main className="flex-1">{children}</main>
        <StorefrontFooter
          items={menus.footer}
          slotBlocks={footerSlotBlocks}
          slotProps={layoutData}
        />
      </div>
    );
  };
}
