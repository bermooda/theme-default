// Island: a notice with a × button that hides it for the rest of the page
// visit (the cart's currency-mismatch warning).

import { clientEntry, on } from 'remix/component';

/**
 * @param {import('remix/component').Handle<{
 *   message: string,
 *   dismissLabel: string,
 * }>} handle
 */
export const DismissibleNotice = clientEntry(
  import.meta.url,
  function DismissibleNotice(handle) {
    let dismissed = false;

    return () => {
      if (dismissed) return null;
      const { message, dismissLabel } = handle.props;
      return (
        <div className="mb-8 flex items-start justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
          <p className="text-sm text-amber-900">{message}</p>
          <button
            type="button"
            mix={on('click', () => {
              dismissed = true;
              handle.update();
            })}
            className="shrink-0 text-lg leading-none text-amber-700 hover:text-amber-900"
            aria-label={dismissLabel}
          >
            &times;
          </button>
        </div>
      );
    };
  }
);
