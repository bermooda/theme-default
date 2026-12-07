// Island: a cart form's submit button (quantity −/+, remove, checkout). It
// is disabled while any page navigation, such as another cart form's
// submission, is in flight, so a shopper cannot stack cart changes
// (React: `useNavigation().state === 'submitting'`). Without JavaScript it
// is a plain submit button.

import { clientEntry } from 'remix/component';

import { cx } from '#/ui/public/cx';
import { MinusIcon, PlusIcon, TrashIcon } from '#/ui/public/icons/outline-24';

const ICONS = { minus: MinusIcon, plus: PlusIcon, trash: TrashIcon };

/**
 * @param {import('remix/component').Handle<{
 *   name?: string,
 *   value?: string,
 *   icon?: 'minus' | 'plus' | 'trash',
 *   label?: string,
 *   ariaLabel?: string,
 *   className: string,
 *   busyClassName: string,
 *   disabled?: boolean,
 *   style?: Record<string, string>,
 * }>} handle `label` renders as text next to the icon (or alone);
 *   `busyClassName` is added while the button is disabled
 */
export const CartSubmitButton = clientEntry(
  import.meta.url,
  function CartSubmitButton(handle) {
    let busy = false;
    /** @type {unknown} */
    let current = null;

    handle.queueTask(() => {
      handle.frames.top.addEventListener(
        'reloadStart',
        async (event) => {
          current = event;
          busy = true;
          handle.update();
          try {
            await event.finished;
          } catch {
            // The page shows the error; the button only re-enables.
          }
          if (current !== event || handle.signal.aborted) return;
          busy = false;
          handle.update();
        },
        { signal: handle.signal }
      );
    });

    return () => {
      const {
        name,
        value,
        icon,
        label,
        ariaLabel,
        className,
        busyClassName,
        disabled = false,
        style,
      } = handle.props;
      const Icon = icon ? ICONS[icon] : null;
      const inactive = disabled || busy;
      return (
        <button
          type="submit"
          name={name}
          value={value}
          disabled={inactive}
          aria-label={ariaLabel}
          className={cx(className, inactive && busyClassName)}
          style={style}
        >
          {Icon ? <Icon className="h-4 w-4" /> : null}
          {label ? Icon ? <span>{label}</span> : label : null}
        </button>
      );
    };
  }
);
