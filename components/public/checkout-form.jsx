// Islands for the checkout form. The form itself is server-rendered and
// posts `intent=place-order`; these add what the React version did with
// `useFetcher` and `useNavigation`:
//
// - `CheckoutShippingStatus` (in the shipping section) saves the form with
//   `intent=update` 600 ms after the shopper edits an address, coupon or
//   tender field: it posts the form to the checkout page as a reload of the
//   page, which re-renders with the new shipping rates and totals while the
//   shopper's typing is kept. It shows "Updating rates…" meanwhile.
// - `CheckoutPayButton` is disabled while the form is being saved or
//   submitted, and shows the loading label while the order is placed.

import { clientEntry } from 'remix/component';

const UPDATE_DELAY_MS = 600;

/**
 * Calls `onChange` with the state of the page's reloads and navigations:
 * `updating` while an `intent=update` save runs, `submitting` while another
 * POST (placing the order) runs.
 *
 * @param {import('remix/component').Handle<any>} handle
 * @param {(state: { updating: boolean, submitting: boolean }) => void} onChange
 */
function followCheckoutRequests(handle, onChange) {
  /** @type {Event | null} */
  let current = null;
  handle.frames.top.addEventListener(
    'reloadStart',
    async (event) => {
      current = event;
      const isUpdate = event.formData?.get('intent') === 'update';
      onChange({
        updating: isUpdate,
        submitting: !isUpdate && event.method === 'post',
      });
      try {
        await event.finished;
      } catch {
        // The page renders the error.
      }
      if (current !== event || handle.signal.aborted) return;
      onChange({ updating: false, submitting: false });
    },
    { signal: handle.signal }
  );
}

/**
 * @param {import('remix/component').Handle<{
 *   formId: string,
 *   fields: string[],
 *   label: string,
 * }>} handle `fields`: the names whose edits re-quote shipping and totals;
 *   `label`: "Updating rates…"
 */
export const CheckoutShippingStatus = clientEntry(
  import.meta.url,
  function CheckoutShippingStatus(handle) {
    let updating = false;
    let submitting = false;
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let timer;

    /** @param {HTMLFormElement} form */
    function save(form) {
      // Never replace the order submission with a save.
      if (submitting) return;
      const body = new FormData(form);
      body.set('intent', 'update');
      handle.frames.top
        .reload({ src: window.location.href, method: 'post', body })
        .catch(() => {});
    }

    handle.queueTask(() => {
      const form = document.getElementById(handle.props.formId);
      if (!(form instanceof HTMLFormElement)) return;
      const { signal } = handle;

      form.addEventListener(
        'input',
        (event) => {
          const name = /** @type {HTMLInputElement} */ (event.target)?.name;
          if (!handle.props.fields.includes(name)) return;
          clearTimeout(timer);
          timer = setTimeout(() => save(form), UPDATE_DELAY_MS);
        },
        { signal }
      );
      form.addEventListener('submit', () => clearTimeout(timer), { signal });
      signal.addEventListener('abort', () => clearTimeout(timer));

      followCheckoutRequests(handle, (state) => {
        updating = state.updating;
        submitting = state.submitting;
        handle.update();
      });
    });

    return () =>
      updating ? (
        <p className="mb-3 text-sm text-stone-500">{handle.props.label}</p>
      ) : null;
  }
);

/**
 * @param {import('remix/component').Handle<{
 *   label: string,
 *   loadingLabel: string,
 * }>} handle
 */
export const CheckoutPayButton = clientEntry(
  import.meta.url,
  function CheckoutPayButton(handle) {
    let updating = false;
    let submitting = false;

    handle.queueTask(() => {
      followCheckoutRequests(handle, (state) => {
        updating = state.updating;
        submitting = state.submitting;
        handle.update();
      });
    });

    return () => (
      <button
        type="submit"
        disabled={submitting || updating}
        className="w-full rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
        style={{
          background: '#2f4a3a',
          boxShadow: '0 12px 28px -12px rgba(47,74,58,.45)',
        }}
      >
        {submitting ? handle.props.loadingLabel : handle.props.label}
      </button>
    );
  }
);
