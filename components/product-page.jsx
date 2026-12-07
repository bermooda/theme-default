import { unsafeHTML } from 'remix/component';

import {
  SlotBlocks,
  cx,
  formatPrice,
  getT,
  isVariantInStock,
  pickVariantPriceForCurrency,
  resolveCatalogMediaUrl,
  resolveProductHref,
} from '#/core/storefront/sdk';

import { ProductBuyBox } from './public/product-buy-box';
import { ProductGallery } from './public/product-gallery';
import StorefrontShell, {
  STOREFRONT_GREEN as GREEN,
} from './storefront-chrome';

function categoryHref(entry) {
  const slug =
    entry?.slug ?? entry?.category?.slug?.slug ?? entry?.category?.slug ?? null;
  return slug ? `/categories/${slug}` : null;
}

function categoryTitle(entry) {
  return entry?.title ?? entry?.category?.title ?? '';
}

/**
 * The buy box's variants: option values, formatted price, stock.
 *
 * @param {any[]} variants
 * @param {string} currency
 * @param {string} locale
 */
function buyBoxVariants(variants, currency, locale) {
  return variants.map((variant) => {
    const priceEntry = pickVariantPriceForCurrency(variant, currency);
    return {
      id: variant.id,
      options: (variant.options ?? []).map((opt) => ({
        name: opt.name,
        value: opt.value,
      })),
      price: priceEntry
        ? formatPrice(priceEntry.priceCents, priceEntry.currency, locale)
        : null,
      inStock: isVariantInStock(variant),
      maxQty: variant.inventoryTracked ? variant.inventoryCount : 99,
    };
  });
}

/**
 * @param {import('remix/component').Handle<{
 *   product: any,
 *   locale: string,
 *   currency: string,
 *   reviews?: any[],
 *   reviewSummary?: { averageRating: number, count: number },
 *   reviewTotal?: number,
 *   reviewPage?: number,
 *   customer?: { email?: string } | null,
 *   wishlistedVariantIds?: string[],
 *   actionData?: Record<string, any> | null,
 *   slotBlocks?: Record<string, any[]>,
 *   path?: string,
 * }>} handle
 */
export default function ProductPage(handle) {
  return () => {
    const {
      product,
      locale,
      currency,
      reviews,
      reviewSummary,
      reviewTotal,
      reviewPage,
      customer,
      wishlistedVariantIds = [],
      actionData,
      slotBlocks = {},
      path,
    } = handle.props;
    const t = getT(handle);

    const afterDescriptionBlocks = slotBlocks['product.afterDescription'] ?? [];
    const sidebarBlocks = slotBlocks['product.sidebar'] ?? [];
    const slotProps = { product, locale, currency };

    const images = product.media ?? [];
    const activeImageUrl = resolveCatalogMediaUrl(images[0], 1280);

    return (
      <StorefrontShell>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          {/* Breadcrumb */}
          <nav className="mb-8 flex flex-wrap items-center gap-1.5 text-sm text-stone-500">
            <a href="/" className="hover:text-stone-900">
              {t('nav.home')}
            </a>
            {(product.categories ?? []).map((cat, i) => {
              const href = categoryHref(cat);
              const title = categoryTitle(cat);
              return (
                <span key={cat.id ?? i} className="flex items-center gap-1.5">
                  <span className="text-stone-300">/</span>
                  {href ? (
                    <a href={href} className="hover:text-stone-900">
                      {title}
                    </a>
                  ) : (
                    <span>{title}</span>
                  )}
                </span>
              );
            })}
            <span className="text-stone-300">/</span>
            <span className="font-medium text-stone-900">{product.title}</span>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
            {/* Image gallery */}
            {images.length > 1 ? (
              <ProductGallery
                title={product.title}
                noImageLabel="No image"
                images={images.map((img) => ({
                  id: img.id,
                  url: resolveCatalogMediaUrl(img, 1280),
                  thumbUrl: resolveCatalogMediaUrl(img, 160),
                }))}
              />
            ) : (
              <div className="flex flex-col gap-4">
                <div className="aspect-square overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-stone-200/80">
                  {activeImageUrl ? (
                    <img
                      src={activeImageUrl}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-stone-100">
                      <span className="text-sm text-stone-400">No image</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Product info */}
            <div
              className={cx(
                'lg:pt-2',
                sidebarBlocks.length > 0
                  ? 'xl:grid xl:grid-cols-[minmax(0,1fr)_260px] xl:gap-8'
                  : ''
              )}
            >
              <div className="flex flex-col gap-6">
                <ProductBuyBox
                  title={product.title}
                  brandLabel="Bermooda Studio"
                  options={(product.options ?? []).map((option) => ({
                    id: option.id,
                    name: option.name,
                    values: option.values.map((val) => ({
                      id: val.id,
                      value: val.value,
                    })),
                  }))}
                  variants={buyBoxVariants(
                    product.variants ?? [],
                    currency,
                    locale
                  )}
                  signedIn={Boolean(customer)}
                  customerEmail={customer?.email ?? ''}
                  loginHref={`/account/login?returnTo=${encodeURIComponent(path ?? resolveProductHref(product) ?? '/')}`}
                  wishlistedVariantIds={wishlistedVariantIds}
                  wishlistError={actionData?.wishlistError ?? null}
                  backInStockOk={Boolean(actionData?.backInStockOk)}
                  backInStockError={actionData?.backInStockError ?? null}
                  labels={{
                    quantity: t('product.quantity'),
                    loading: t('common.loading'),
                    outOfStock: t('product.outOfStock'),
                    selectVariant: t('product.selectVariant'),
                    addToCart: t('product.addToCart'),
                    addToWishlist: t('product.addToWishlist'),
                    removeFromWishlist: t('product.removeFromWishlist'),
                    signInToWishlist: t('product.signInToWishlist'),
                    backInStockTitle: t('product.backInStock.title'),
                    backInStockDescription: t(
                      'product.backInStock.description'
                    ),
                    backInStockSuccess: t('product.backInStock.success'),
                    backInStockEmailPlaceholder: t(
                      'product.backInStock.emailPlaceholder'
                    ),
                    backInStockSubmit: t('product.backInStock.submit'),
                  }}
                />

                {/* Description */}
                {product.description ? (
                  <div className="border-t border-stone-200 pt-8">
                    <h2 className="mb-4 text-[11px] font-semibold tracking-[0.22em] text-stone-500 uppercase">
                      {t('product.description')}
                    </h2>
                    <div
                      className="prose prose-sm prose-stone max-w-none text-stone-600"
                      innerHTML={unsafeHTML(product.description)}
                    />
                  </div>
                ) : null}

                {/* Slot: after description */}
                <SlotBlocks
                  blocks={afterDescriptionBlocks}
                  slotProps={slotProps}
                />

                {/* Reviews */}
                <ProductReviewsSection
                  reviews={reviews}
                  reviewSummary={reviewSummary}
                  reviewTotal={reviewTotal}
                  reviewPage={reviewPage}
                  customer={customer}
                  actionData={actionData}
                />
              </div>

              {sidebarBlocks.length > 0 ? (
                <aside className="mt-8 xl:mt-0">
                  <div className="xl:sticky xl:top-28">
                    <SlotBlocks blocks={sidebarBlocks} slotProps={slotProps} />
                  </div>
                </aside>
              ) : null}
            </div>
          </div>
        </div>
      </StorefrontShell>
    );
  };
}

/** @param {import('remix/component').Handle<{ rating: number }>} handle */
function StarDisplay(handle) {
  return () => {
    const full = Math.floor(handle.props.rating);
    return (
      <span className="text-[#c2913a]">
        {'★'.repeat(full)}
        {'☆'.repeat(5 - full)}
      </span>
    );
  };
}

/**
 * @param {import('remix/component').Handle<{
 *   reviews?: any[],
 *   reviewSummary?: { averageRating: number, count: number },
 *   reviewTotal?: number,
 *   reviewPage?: number,
 *   customer?: object | null,
 *   actionData?: Record<string, any> | null,
 * }>} handle
 */
function ProductReviewsSection(handle) {
  return () => {
    const {
      reviews = [],
      reviewSummary = { averageRating: 0, count: 0 },
      reviewTotal = 0,
      reviewPage = 1,
      customer,
      actionData,
    } = handle.props;

    return (
      <div className="border-t border-stone-200 pt-8">
        <h2 className="mb-4 text-[11px] font-semibold tracking-[0.22em] text-stone-500 uppercase">
          Customer Reviews
        </h2>

        {reviewSummary.count > 0 ? (
          <p className="mb-6 text-sm text-stone-600">
            <StarDisplay rating={reviewSummary.averageRating} />{' '}
            {reviewSummary.averageRating.toFixed(1)} · {reviewSummary.count}{' '}
            reviews
          </p>
        ) : (
          <p className="mb-6 text-sm text-stone-500">No reviews yet.</p>
        )}

        {reviews.length > 0 ? (
          <ul className="mb-8 space-y-4">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="rounded-lg border border-stone-200 bg-white p-4"
              >
                <div className="flex items-center gap-2 text-sm">
                  <StarDisplay rating={review.rating} />
                  {review.verifiedPurchase ? (
                    <span className="rounded bg-green-100 px-1.5 py-0.5 text-xs text-green-800">
                      Verified purchase
                    </span>
                  ) : null}
                </div>
                {review.title ? (
                  <p className="mt-1 font-medium text-stone-900">
                    {review.title}
                  </p>
                ) : null}
                <p className="mt-1 text-sm text-stone-600">{review.body}</p>
                <p className="mt-2 text-xs text-stone-400">
                  {review.customer?.name || 'Customer'}
                </p>
              </li>
            ))}
          </ul>
        ) : null}

        {customer ? (
          <form
            method="post"
            data-rmx-reset-scroll="manual"
            className="space-y-3 rounded-lg border border-stone-200 bg-white p-4"
          >
            <input type="hidden" name="intent" value="review" />
            <p className="text-sm font-semibold text-stone-800">
              Write a review
            </p>
            {actionData?.reviewError ? (
              <p className="text-sm text-red-600">{actionData.reviewError}</p>
            ) : null}
            {actionData?.reviewOk ? (
              <p className="text-sm text-green-600">
                Thanks! Your review is pending moderation.
              </p>
            ) : null}
            <div>
              <label className="text-xs text-stone-500">Rating</label>
              <select
                name="rating"
                required
                className="mt-1 block w-full max-w-xs rounded-md border border-stone-300 px-3 py-2 text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} stars
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-stone-500">Title (optional)</label>
              <input
                name="title"
                type="text"
                className="mt-1 block w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-stone-500">Review</label>
              <textarea
                name="body"
                required
                rows={3}
                className="mt-1 block w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-full px-4 py-2 text-sm font-semibold text-white"
              style={{ background: GREEN }}
            >
              Submit review
            </button>
          </form>
        ) : (
          <p className="text-sm text-stone-600">
            <a
              href="/account/login"
              className="font-medium text-stone-900 underline"
            >
              Sign in
            </a>{' '}
            to leave a review.
          </p>
        )}

        {reviewTotal > 5 ? (
          <div className="mt-4 flex gap-2 text-sm">
            {reviewPage > 1 ? (
              <a
                href={`?reviewPage=${reviewPage - 1}`}
                className="text-stone-600 underline"
              >
                Previous
              </a>
            ) : null}
            {reviewPage * 5 < reviewTotal ? (
              <a
                href={`?reviewPage=${reviewPage + 1}`}
                className="text-stone-600 underline"
              >
                More reviews
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  };
}
