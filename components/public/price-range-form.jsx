// Island: the catalog price filter. Shoppers type whole currency units; the
// catalog URL takes cents (`priceMin`, `priceMax`), so on submit the island
// converts them and navigates to the catalog URL with the other filters
// kept. Without JavaScript the form keeps the current filters but cannot
// apply a new price range (the unit fields have no name). The typed values
// are state that follows the applied range when a navigation changes it
// (removing the price chip clears the fields).

import { clientEntry, navigate, on } from 'remix/component';

/**
 * @param {string} value whole currency units, as typed
 * @returns {string} cents, or '' when empty
 */
function toCents(value) {
  return value ? String(Math.round(Number(value) * 100)) : '';
}

const INPUT_CLASS =
  'w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-500 focus:outline-none';

/**
 * @param {import('remix/component').Handle<{
 *   pathname: string,
 *   search: string,
 *   minValue: string,
 *   maxValue: string,
 *   minBound: number,
 *   maxBound: number,
 *   submitLabel: string,
 * }>} handle `search`: the current query string; `minValue`/`maxValue`: the
 *   applied range in whole units ('' when unset); `minBound`/`maxBound`: the
 *   facet range in whole units
 */
export const PriceRangeForm = clientEntry(
  import.meta.url,
  function PriceRangeForm(handle) {
    let applied = { min: handle.props.minValue, max: handle.props.maxValue };
    let typed = { ...applied };

    return () => {
      const {
        pathname,
        search,
        minValue,
        maxValue,
        minBound,
        maxBound,
        submitLabel,
      } = handle.props;
      if (minValue !== applied.min || maxValue !== applied.max) {
        applied = { min: minValue, max: maxValue };
        typed = { ...applied };
      }
      const kept = [...new URLSearchParams(search)].filter(
        ([key]) => key !== 'page'
      );

      /** @param {'min' | 'max'} field */
      const onInput = (field) =>
        on('input', (event) => {
          typed = {
            ...typed,
            [field]:
              /** @type {HTMLInputElement} */ (event.currentTarget).value,
          };
          handle.update();
        });

      return (
        <form
          method="get"
          action={pathname}
          className="flex items-center gap-2"
          mix={on('submit', (event) => {
            event.preventDefault();
            // Read the current props: the listener can outlive this render.
            const { pathname: action, search: current } = handle.props;
            const params = new URLSearchParams(current);
            const min = toCents(typed.min);
            const max = toCents(typed.max);
            if (min) params.set('priceMin', min);
            else params.delete('priceMin');
            if (max) params.set('priceMax', max);
            else params.delete('priceMax');
            params.delete('page');
            const query = params.toString();
            void navigate(query ? `${action}?${query}` : action);
          })}
        >
          <input
            key="min"
            type="number"
            value={typed.min}
            placeholder={String(minBound)}
            min={minBound}
            max={maxBound}
            className={INPUT_CLASS}
            mix={onInput('min')}
          />
          <span key="dash" className="shrink-0 text-stone-400">
            –
          </span>
          <input
            key="max"
            type="number"
            value={typed.max}
            placeholder={String(maxBound)}
            min={minBound}
            max={maxBound}
            className={INPUT_CLASS}
            mix={onInput('max')}
          />
          <button
            key="submit"
            type="submit"
            className="shrink-0 rounded-lg border border-stone-700 px-3 py-2 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-900 hover:text-white"
          >
            {submitLabel}
          </button>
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
);
