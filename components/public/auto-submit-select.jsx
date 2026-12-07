// Island: a select that submits its form when the choice changes (the
// catalog sort). The server renders the surrounding GET form, with the
// current filters as hidden fields and a <noscript> submit button, so the
// form works without JavaScript; the island only adds submit-on-change.
// The choice is state that follows `value` when a navigation changes it
// ("Clear all" resets the sort).

import { clientEntry, on } from 'remix/component';

/**
 * @param {import('remix/component').Handle<{
 *   name: string,
 *   value: string,
 *   options: { value: string, label: string }[],
 *   className?: string,
 *   label?: string,
 * }>} handle
 */
export const AutoSubmitSelect = clientEntry(
  import.meta.url,
  function AutoSubmitSelect(handle) {
    let fromProps = handle.props.value;
    let selected = fromProps;

    return () => {
      const { name, value, options, className, label } = handle.props;
      if (value !== fromProps) {
        fromProps = value;
        selected = value;
      }
      return (
        <select
          name={name}
          value={selected}
          aria-label={label}
          className={className}
          mix={on('change', (event) => {
            const select = /** @type {HTMLSelectElement} */ (
              event.currentTarget
            );
            selected = select.value;
            handle.update();
            select.form?.requestSubmit();
          })}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    };
  }
);
