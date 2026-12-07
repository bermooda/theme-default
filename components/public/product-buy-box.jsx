// Island: the product page's buy box (title and price, variant options,
// quantity, add to cart, wishlist, back-in-stock). Choosing option values
// picks the variant, which sets the price, stock state and the `variantId`
// every form posts.
//
// The forms are plain POST forms, so they work without JavaScript:
// add to cart posts to /cart (`intent=add`), which redirects to the cart;
// wishlist and back-in-stock post to the product page (`productPageAction`)
// and re-render it with the result. Their pending states follow the
// submissions (`rmx:navigation`).

import { clientEntry, on } from 'remix/component';

import { cx } from '#/ui/public/cx';
import { HeartIcon as HeartOutlineIcon } from '#/ui/public/icons/outline-24';
import { HeartIcon as HeartSolidIcon } from '#/ui/public/icons/solid-24';

/** `STOREFRONT_GREEN` of the theme's storefront chrome. */
const GREEN = '#2f4a3a';

/**
 * @typedef {object} BuyBoxVariant
 * @property {string} id
 * @property {{ name: string, value: string }[]} options
 * @property {string | null} price the formatted price in the page currency
 * @property {boolean} inStock
 * @property {number} maxQty
 */

/**
 * @typedef {object} BuyBoxOption
 * @property {string} id
 * @property {string} name
 * @property {{ id: string, value: string }[]} values
 */

/**
 * @param {BuyBoxVariant[]} variants
 * @param {Record<string, string>} selected
 * (`findVariantBySelectedOptions` of the theme SDK)
 */
function findVariant(variants, selected) {
  return (
    variants.find((variant) =>
      variant.options.every((opt) => selected[opt.name] === opt.value)
    ) ?? null
  );
}

/**
 * @param {import('remix/component').Handle<{
 *   title: string,
 *   brandLabel: string,
 *   options: BuyBoxOption[],
 *   variants: BuyBoxVariant[],
 *   signedIn: boolean,
 *   customerEmail: string,
 *   loginHref: string,
 *   wishlistedVariantIds: string[],
 *   wishlistError?: string | null,
 *   backInStockOk?: boolean,
 *   backInStockError?: string | null,
 *   labels: Record<string, string>,
 * }>} handle `labels`: translated `quantity`, `loading`, `outOfStock`,
 *   `selectVariant`, `addToCart`, `addToWishlist`, `removeFromWishlist`,
 *   `signInToWishlist`, `backInStockTitle`, `backInStockDescription`,
 *   `backInStockSuccess`, `backInStockEmailPlaceholder`, `backInStockSubmit`
 */
export const ProductBuyBox = clientEntry(
  import.meta.url,
  function ProductBuyBox(handle) {
    // Start from the first value of each option.
    /** @type {Record<string, string>} */
    let selectedOptions = {};
    for (const option of handle.props.options) {
      selectedOptions[option.name] = option.values[0]?.value ?? '';
    }
    let quantity = 1;
    let addingToCart = false;
    let savingWishlist = false;
    let subscribing = false;

    /**
     * Pending state for a form's own submissions.
     *
     * @param {(pending: boolean) => void} set
     */
    function followSubmission(set) {
      return on('rmx:navigation', async (event, signal) => {
        set(true);
        handle.update();
        try {
          await event.finished;
        } catch {
          // The page renders the error.
        }
        if (signal.aborted) return;
        set(false);
        handle.update();
      });
    }

    return () => {
      const {
        title,
        brandLabel,
        options,
        variants,
        signedIn,
        customerEmail,
        loginHref,
        wishlistedVariantIds,
        wishlistError,
        backInStockOk,
        backInStockError,
        labels,
      } = handle.props;

      const hasOptions = options.length > 0;
      const selectedVariant = hasOptions
        ? findVariant(variants, selectedOptions)
        : (variants[0] ?? null);
      const inStock = selectedVariant?.inStock ?? false;
      const maxQty = selectedVariant?.maxQty ?? 99;
      const isWishlisted = selectedVariant
        ? wishlistedVariantIds.includes(selectedVariant.id)
        : false;

      return (
        <>
          <div>
            <div className="text-[11px] font-semibold tracking-[0.22em] text-stone-500 uppercase">
              {brandLabel}
            </div>
            <h1 className="mt-2 font-serif text-4xl leading-tight tracking-tight text-stone-900 md:text-5xl">
              {title}
            </h1>

            {/* Price */}
            {selectedVariant?.price ? (
              <p className="mt-4 text-2xl font-semibold text-stone-900">
                {selectedVariant.price}
              </p>
            ) : null}
          </div>

          {/* Variant selectors */}
          {options.map((option) => (
            <div key={option.id}>
              <p className="mb-2 text-sm font-semibold text-stone-800">
                {option.name}
              </p>
              <div className="flex flex-wrap gap-2">
                {option.values.map((val) => (
                  <button
                    key={val.id}
                    type="button"
                    mix={on('click', () => {
                      selectedOptions = {
                        ...selectedOptions,
                        [option.name]: val.value,
                      };
                      handle.update();
                    })}
                    className={cx(
                      'rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                      selectedOptions[option.name] === val.value
                        ? 'border-stone-900 bg-stone-900 text-white'
                        : 'border-stone-300 text-stone-700 hover:border-stone-500'
                    )}
                  >
                    {val.value}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="flex flex-col gap-4">
            <form
              method="post"
              action="/cart"
              mix={followSubmission((pending) => (addingToCart = pending))}
            >
              <input type="hidden" name="intent" value="add" />
              <input
                type="hidden"
                name="variantId"
                value={selectedVariant?.id ?? ''}
              />

              <div className="flex flex-col gap-4">
                {/* Quantity */}
                <div>
                  <label
                    htmlFor="quantity"
                    className="mb-2 block text-sm font-semibold text-stone-800"
                  >
                    {labels.quantity}
                  </label>
                  <input
                    id="quantity"
                    type="number"
                    name="quantity"
                    min={1}
                    max={maxQty}
                    value={quantity}
                    mix={on('input', (event) => {
                      quantity = Math.max(
                        1,
                        Math.min(
                          maxQty,
                          parseInt(event.currentTarget.value, 10) || 1
                        )
                      );
                      handle.update();
                    })}
                    className="w-24 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm text-stone-900 outline-none focus:ring-2 focus:ring-stone-300"
                  />
                </div>

                {/* Add to cart button */}
                <button
                  type="submit"
                  disabled={!inStock || addingToCart || !selectedVariant}
                  className={cx(
                    'w-full rounded-full py-3.5 px-6 text-sm font-semibold transition-all',
                    inStock && selectedVariant
                      ? 'text-white shadow-md hover:-translate-y-0.5 hover:shadow-lg disabled:translate-y-0 disabled:opacity-90'
                      : 'cursor-not-allowed bg-stone-200 text-stone-400'
                  )}
                  style={
                    inStock && selectedVariant
                      ? {
                          background: GREEN,
                          boxShadow: '0 8px 24px -8px rgba(47,74,58,.45)',
                        }
                      : undefined
                  }
                >
                  {addingToCart
                    ? labels.loading
                    : !inStock
                      ? labels.outOfStock
                      : !selectedVariant
                        ? labels.selectVariant
                        : labels.addToCart}
                </button>
              </div>
            </form>

            {/* Wishlist */}
            {signedIn ? (
              <form
                method="post"
                data-rmx-reset-scroll="manual"
                data-rmx-reset-focus="manual"
                mix={followSubmission((pending) => (savingWishlist = pending))}
              >
                <input
                  type="hidden"
                  name="intent"
                  value={isWishlisted ? 'wishlist-remove' : 'wishlist-add'}
                />
                <input
                  type="hidden"
                  name="variantId"
                  value={selectedVariant?.id ?? ''}
                />
                <button
                  type="submit"
                  disabled={!selectedVariant || savingWishlist}
                  className={cx(
                    'flex w-full items-center justify-center gap-2 rounded-full border py-3 px-6 text-sm font-semibold transition-colors',
                    isWishlisted
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-300 text-stone-700 hover:border-stone-500 hover:bg-stone-50'
                  )}
                >
                  {isWishlisted ? (
                    <HeartSolidIcon className="h-4 w-4" />
                  ) : (
                    <HeartOutlineIcon className="h-4 w-4" />
                  )}
                  {isWishlisted
                    ? labels.removeFromWishlist
                    : labels.addToWishlist}
                </button>
                {wishlistError ? (
                  <p className="mt-2 text-sm text-red-600">{wishlistError}</p>
                ) : null}
              </form>
            ) : (
              <a
                href={loginHref}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-stone-300 px-6 py-3 text-sm font-semibold text-stone-700 hover:border-stone-500 hover:bg-stone-50"
              >
                <HeartOutlineIcon className="h-4 w-4" />
                {labels.signInToWishlist}
              </a>
            )}

            {/* Back in stock */}
            {!inStock && selectedVariant ? (
              <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
                <p className="text-sm font-semibold text-stone-800">
                  {labels.backInStockTitle}
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  {labels.backInStockDescription}
                </p>
                {backInStockOk ? (
                  <p className="mt-3 text-sm text-green-700">
                    {labels.backInStockSuccess}
                  </p>
                ) : (
                  <form
                    method="post"
                    className="mt-3 space-y-2"
                    data-rmx-reset-scroll="manual"
                    data-rmx-reset-focus="manual"
                    mix={followSubmission((pending) => (subscribing = pending))}
                  >
                    <input type="hidden" name="intent" value="back-in-stock" />
                    <input
                      type="hidden"
                      name="variantId"
                      value={selectedVariant.id}
                    />
                    <input
                      type="email"
                      name="email"
                      required
                      defaultValue={customerEmail}
                      placeholder={labels.backInStockEmailPlaceholder}
                      className="w-full rounded-full border border-stone-300 bg-white px-4 py-2 text-sm text-stone-900 outline-none focus:ring-2 focus:ring-stone-300"
                    />
                    {backInStockError ? (
                      <p className="text-sm text-red-600">{backInStockError}</p>
                    ) : null}
                    <button
                      type="submit"
                      disabled={subscribing}
                      className="w-full rounded-full border border-stone-900 bg-white py-2.5 text-sm font-semibold text-stone-900 hover:bg-stone-100"
                    >
                      {subscribing ? labels.loading : labels.backInStockSubmit}
                    </button>
                  </form>
                )}
              </div>
            ) : null}
          </div>
        </>
      );
    };
  }
);
