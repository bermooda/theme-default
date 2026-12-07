import { getT } from '#/core/storefront/sdk';

import { PendingSubmitButton } from './public/pending-submit-button';
import StorefrontShell, {
  STOREFRONT_GREEN as GREEN,
} from './storefront-chrome';

const INPUT_CLASS =
  'w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-700 focus:ring-2 focus:ring-stone-200 focus:outline-none';

/**
 * @param {import('remix/component').Handle<{
 *   token?: string,
 *   error?: string | null,
 *   actionData?: { error?: string } | null,
 * }>} handle
 */
export default function ResetPasswordPage(handle) {
  return () => {
    const { token, error: propError, actionData } = handle.props;
    const t = getT(handle);
    const error = actionData?.error ?? propError ?? null;

    if (!token) {
      return (
        <StorefrontShell>
          <div className="flex flex-1 flex-col items-center justify-center px-4 py-24">
            <div className="text-center">
              <p className="text-stone-600">Invalid or expired reset link.</p>
              <a
                href="/account/forgot-password"
                className="mt-3 inline-block text-sm font-semibold hover:underline"
                style={{ color: GREEN }}
              >
                Request a new one
              </a>
            </div>
          </div>
        </StorefrontShell>
      );
    }

    return (
      <StorefrontShell>
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-16 sm:py-24">
          <div className="w-full max-w-md">
            <div className="mb-8 text-center">
              <a
                href="/"
                className="font-serif text-2xl tracking-tight text-stone-900 hover:opacity-80"
              >
                bermooda
              </a>
              <h1 className="mt-4 font-serif text-3xl font-semibold text-stone-900">
                {t('auth.resetPassword')}
              </h1>
            </div>

            <form
              method="post"
              className="rounded-2xl border border-stone-200 bg-white px-8 py-8 shadow-lg ring-1 ring-stone-200/70"
            >
              <input type="hidden" name="token" value={token} />
              {error ? (
                <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              ) : null}

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="password"
                    className="mb-1 block text-sm font-semibold text-stone-700"
                  >
                    {t('auth.newPassword')}
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirm"
                    className="mb-1 block text-sm font-semibold text-stone-700"
                  >
                    Confirm password
                  </label>
                  <input
                    id="confirm"
                    name="confirmPassword"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <PendingSubmitButton
                label="Set New Password"
                pendingLabel={t('common.loading')}
                className="mt-8 w-full rounded-full px-4 py-3 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-50"
                style={{
                  background: GREEN,
                  boxShadow: '0 12px 28px -12px rgba(47,74,58,.45)',
                }}
              />
            </form>
          </div>
        </div>
      </StorefrontShell>
    );
  };
}
