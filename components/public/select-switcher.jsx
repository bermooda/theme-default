// Island: the language and currency selects. Choosing an option posts the
// form to `action` (/api/set-locale, /api/set-currency), which saves the
// choice and redirects back to `returnTo`. Without JavaScript the select
// cannot submit, so the server markup keeps the form; the island only adds
// submit-on-change.

import { clientEntry, on } from 'remix/component';

/**
 * @param {import('remix/component').Handle<{
 *   action: string,
 *   name: string,
 *   value: string,
 *   options: { value: string, label: string }[],
 *   returnTo: string,
 *   label: string,
 * }>} handle
 */
export const SelectSwitcher = clientEntry(
  import.meta.url,
  function SelectSwitcher(handle) {
    return () => {
      const { action, name, value, options, returnTo, label } = handle.props;
      return (
        <form method="post" action={action}>
          <input type="hidden" name="returnTo" value={returnTo} />
          <select
            name={name}
            defaultValue={value}
            mix={on('change', (event) =>
              event.currentTarget.form?.requestSubmit()
            )}
            className="cursor-pointer border-none bg-transparent text-sm font-medium text-stone-600 hover:text-stone-900 focus:outline-none"
            aria-label={label}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </form>
      );
    };
  }
);
