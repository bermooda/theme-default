import { LOCALE_LABELS, getStorefront } from '#/core/storefront/sdk';

import { SelectSwitcher } from './public/select-switcher';

/** @param {string} locale */
function localeAbbreviation(locale) {
  return (
    LOCALE_LABELS[locale]?.slice(0, 2).toUpperCase() ?? locale.toUpperCase()
  );
}

/**
 * @param {import('remix/component').Handle<{
 *   currentLocale?: string,
 *   availableLocales?: string[],
 * }>} handle
 */
export default function LocaleSwitcher(handle) {
  return () => {
    const { currentLocale = 'en', availableLocales = ['en'] } = handle.props;
    if (availableLocales.length <= 1) return null;
    const { pathname, search } = getStorefront(handle);

    return (
      <SelectSwitcher
        action="/api/set-locale"
        name="locale"
        value={currentLocale}
        options={availableLocales.map((locale) => ({
          value: locale,
          label: localeAbbreviation(locale),
        }))}
        returnTo={pathname + search}
        label="Language"
      />
    );
  };
}
