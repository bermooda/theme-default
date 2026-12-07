import {
  cartLineTotal,
  formatPrice,
  parseShippingAddressSnapshot,
} from '#/core/storefront/sdk';

import { ChevronLeftIcon } from '#/ui/public/icons/outline-24';
import AccountStatusBadge from './account-status-badge';

function BackToOrders() {
  return () => (
    <a
      href="/account/orders"
      className="flex items-center gap-1 text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
    >
      <ChevronLeftIcon className="h-4 w-4" />
      Back to orders
    </a>
  );
}

/**
 * @param {import('remix/component').Handle<{
 *   order?: any,
 *   locale?: string,
 *   currency?: string,
 * }>} handle
 */
export default function AccountOrderDetailPage(handle) {
  return () => {
    const { order, locale, currency } = handle.props;

    if (!order) {
      return (
        <div className="space-y-4">
          <BackToOrders />
          <p className="text-zinc-500">Order not found.</p>
        </div>
      );
    }

    // Orders store the address as `shippingAddressJson` and lines as
    // `title`/`totalCents`; the `*Snapshot` names are kept as fallbacks.
    const addr = parseShippingAddressSnapshot({
      shippingAddressSnapshot:
        order.shippingAddressSnapshot ?? order.shippingAddressJson,
    });
    const displayCurrency = order.currency ?? currency ?? 'USD';

    return (
      <div className="space-y-6">
        <BackToOrders />

        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Order #{order.orderNumber}
          </h1>
          <AccountStatusBadge status={order.status} />
        </div>

        <p className="text-sm text-zinc-500">
          Placed on{' '}
          {order.createdAt
            ? new Date(order.createdAt).toLocaleDateString(locale ?? 'en', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })
            : '—'}
        </p>

        {['paid', 'fulfilled', 'confirmed'].includes(order.status) ? (
          <a
            href={`/account/orders/${order.id}/return`}
            className="inline-block text-sm text-indigo-600 hover:underline"
          >
            Request a return
          </a>
        ) : null}

        {/* Line items */}
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-700">
          <div className="px-6 py-4 font-semibold text-zinc-900 dark:text-zinc-100">
            Items
          </div>
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-700">
            {(order.lines ?? []).map((line) => (
              <li
                key={line.id}
                className="flex justify-between px-6 py-3 text-sm"
              >
                <span className="text-zinc-800 dark:text-zinc-200">
                  {line.titleSnapshot ?? line.title}{' '}
                  <span className="text-zinc-500">× {line.quantity}</span>
                </span>
                <span className="font-medium">
                  {formatPrice(
                    line.totalCents ?? cartLineTotal(line),
                    displayCurrency,
                    locale
                  )}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-zinc-200 px-6 py-4 dark:border-zinc-700">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              Total
            </span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100">
              {formatPrice(order.totalCents, displayCurrency, locale)}
            </span>
          </div>
        </div>

        {/* Shipping address */}
        {addr?.line1 ? (
          <div className="rounded-xl border border-zinc-200 px-6 py-4 dark:border-zinc-700">
            <h2 className="mb-2 font-semibold text-zinc-900 dark:text-zinc-100">
              Shipped to
            </h2>
            <address className="text-sm text-zinc-600 not-italic dark:text-zinc-400">
              <p>
                {addr.firstName} {addr.lastName}
              </p>
              <p>{addr.line1}</p>
              {addr.line2 ? <p>{addr.line2}</p> : null}
              <p>
                {addr.city}, {addr.state} {addr.postalCode}
              </p>
              <p>{addr.country}</p>
            </address>
          </div>
        ) : null}
      </div>
    );
  };
}
