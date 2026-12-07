// Island: the product image gallery. Clicking a thumbnail shows that image
// as the main one. The server renders it only for products with more than
// one image.

import { clientEntry, on } from 'remix/component';

import { cx } from '#/ui/public/cx';

/**
 * @param {import('remix/component').Handle<{
 *   title: string,
 *   images: { id: string, url: string | null, thumbUrl: string | null }[],
 *   noImageLabel: string,
 * }>} handle
 */
export const ProductGallery = clientEntry(
  import.meta.url,
  function ProductGallery(handle) {
    let activeIndex = 0;

    return () => {
      const { title, images, noImageLabel } = handle.props;
      const activeImageUrl = images[activeIndex]?.url ?? null;

      return (
        <div className="flex flex-col gap-4">
          {/* Main image */}
          <div className="aspect-square overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-stone-200/80">
            {activeImageUrl ? (
              <img
                src={activeImageUrl}
                alt={title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-stone-100">
                <span className="text-sm text-stone-400">{noImageLabel}</span>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          <div className="flex flex-wrap gap-2">
            {images.map((image, i) => (
              <button
                key={image.id}
                type="button"
                mix={on('click', () => {
                  activeIndex = i;
                  handle.update();
                })}
                className={cx(
                  'h-16 w-16 overflow-hidden rounded-lg border-2 transition-colors',
                  i === activeIndex
                    ? 'border-stone-900 ring-2 ring-stone-200'
                    : 'border-transparent hover:border-stone-300'
                )}
              >
                {image.thumbUrl ? (
                  <img
                    src={image.thumbUrl}
                    alt={`${title} ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-stone-100" />
                )}
              </button>
            ))}
          </div>
        </div>
      );
    };
  }
);
