// Island: a submit button that swaps its label (and disables itself) while
// its form's submission is in flight (React: `useNavigation().state` or a
// `loading` state). Unlike `#/ui/public/pending-button` it keeps the
// theme's own classes and shows a text label instead of a spinner. Without
// JavaScript it is a plain submit button.

import { clientEntry, on } from 'remix/component';

/**
 * @param {import('remix/component').Handle<{
 *   label: string,
 *   pendingLabel: string,
 *   className?: string,
 *   style?: Record<string, string>,
 * }>} handle
 */
export const PendingSubmitButton = clientEntry(
  import.meta.url,
  function PendingSubmitButton(handle) {
    let pending = false;

    /**
     * @param {Promise<unknown>} finished
     * @param {AbortSignal} signal aborted by the next submission
     */
    async function follow(finished, signal) {
      pending = true;
      handle.update();
      try {
        await finished;
      } catch {
        // The page shows the error; the button only resets.
      }
      if (signal.aborted) return;
      pending = false;
      handle.update();
    }

    return () => {
      const { label, pendingLabel, className, style } = handle.props;
      return (
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending ? 'true' : undefined}
          className={className}
          style={style}
          mix={on('rmx:navigation', (event, signal) =>
            follow(event.finished, signal)
          )}
        >
          {pending ? pendingLabel : label}
        </button>
      );
    };
  }
);
