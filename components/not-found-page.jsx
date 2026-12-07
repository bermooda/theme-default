import { customerAccountHome, getT } from '#/core/storefront/sdk';

import StorefrontShell from './storefront-chrome';

/** @param {import('remix/component').Handle} handle */
export default function NotFoundPage(handle) {
  return () => {
    const t = getT(handle);

    return (
      <StorefrontShell>
        <div className="flex min-h-[60vh] items-center justify-center px-4">
          <div className="text-center">
            <p className="mb-4 text-sm font-medium tracking-widest text-stone-400 uppercase">
              404
            </p>
            <h1 className="mb-3 font-serif text-3xl text-stone-900 md:text-4xl">
              {t('common.notFound')}
            </h1>
            <p className="mb-8 text-stone-500">
              The page you&apos;re looking for doesn&apos;t exist.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href="/"
                className="inline-block rounded-full bg-stone-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-700"
              >
                {t('common.backToHome')}
              </a>
              <a
                href={customerAccountHome}
                className="text-sm font-medium text-stone-700 hover:text-stone-900"
              >
                {t('nav.account')} →
              </a>
            </div>
          </div>
        </div>
      </StorefrontShell>
    );
  };
}
