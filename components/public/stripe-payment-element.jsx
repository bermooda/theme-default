// Island: the embedded Stripe Payment Element, shown after placing an order
// with the `stripe_element` provider. It loads Stripe.js with the shop's
// publishable key, mounts the Payment Element for the order's PaymentIntent
// (`clientSecret`) and confirms the payment on submit. Without a redirect
// (cards), it goes on to the order's thank-you page; payment methods that
// need one return there through `return_url`.

import { loadStripe } from '@stripe/stripe-js';
import { clientEntry, navigate, on, ref } from 'remix/component';

/**
 * @param {import('remix/component').Handle<{
 *   publishableKey?: string | null,
 *   clientSecret?: string | null,
 *   orderNumber: string,
 * }>} handle
 */
export const StripePaymentElement = clientEntry(
  import.meta.url,
  function StripePaymentElement(handle) {
    /** @type {import('@stripe/stripe-js').Stripe | null} */
    let stripe = null;
    /** @type {import('@stripe/stripe-js').StripeElements | null} */
    let elements = null;
    /** @type {string | null} */
    let error = null;
    let processing = false;

    /**
     * @param {HTMLElement} node
     * @param {AbortSignal} signal aborts when the node is removed
     */
    async function mount(node, signal) {
      const { publishableKey, clientSecret } = handle.props;
      if (!publishableKey || !clientSecret) return;
      const loaded = await loadStripe(publishableKey);
      if (!loaded || signal.aborted) return;

      const nextElements = loaded.elements({
        clientSecret,
        appearance: { theme: 'stripe' },
      });
      const paymentElement = nextElements.create('payment');
      paymentElement.mount(node);
      signal.addEventListener('abort', () => paymentElement.destroy());

      stripe = loaded;
      elements = nextElements;
      handle.update();
    }

    /** @param {AbortSignal} signal */
    async function confirm(signal) {
      if (!stripe || !elements) return;
      const { orderNumber } = handle.props;
      const thankYouPath = `/thank-you/${orderNumber}`;

      processing = true;
      error = null;
      handle.update();

      const { error: submitError } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}${thankYouPath}`,
        },
        redirect: 'if_required',
      });
      if (signal.aborted) return;

      if (submitError) {
        error = submitError.message ?? 'Payment failed.';
        processing = false;
        handle.update();
        return;
      }

      await navigate(thankYouPath);
    }

    return () => {
      const { publishableKey, clientSecret } = handle.props;
      if (!publishableKey || !clientSecret) return null;

      return (
        <form
          className="space-y-4"
          mix={on('submit', (event, signal) => {
            event.preventDefault();
            confirm(signal).catch((caught) => {
              if (signal.aborted) return;
              error = caught instanceof Error ? caught.message : String(caught);
              processing = false;
              handle.update();
            });
          })}
        >
          <div data-rmx-preserve-dom mix={ref(mount)} />
          {error ? (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={!stripe || processing}
            className="w-full rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {processing ? 'Processing…' : 'Pay now'}
          </button>
        </form>
      );
    };
  }
);
