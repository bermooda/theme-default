import { getStorefront } from '#/core/storefront/sdk';

import { SelectSwitcher } from './public/select-switcher';

/**
 * @param {import('remix/component').Handle<{
 *   currentCurrency?: string,
 *   availableCurrencies?: string[],
 * }>} handle
 */
export default function CurrencySwitcher(handle) {
  return () => {
    const { currentCurrency = 'USD', availableCurrencies = ['USD'] } =
      handle.props;
    if (availableCurrencies.length <= 1) return null;
    const { pathname, search } = getStorefront(handle);

    return (
      <SelectSwitcher
        action="/api/set-currency"
        name="currency"
        value={currentCurrency}
        options={availableCurrencies.map((currency) => ({
          value: currency,
          label: currency,
        }))}
        returnTo={pathname + search}
        label="Currency"
      />
    );
  };
}
