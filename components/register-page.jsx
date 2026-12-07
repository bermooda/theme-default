import { getT } from '#/core/storefront/sdk';

import { PendingSubmitButton } from './public/pending-submit-button';
import StorefrontShell, {
  STOREFRONT_GREEN as GREEN,
} from './storefront-chrome';

const INPUT_CLASS =
  'w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-700 focus:ring-2 focus:ring-stone-200 focus:outline-none';

/**
 * @param {import('remix/component').Handle<{
 *   error?: string | null,
 *   actionData?: {
 *     success?: boolean,
 *     error?: string,
 *     name?: string,
 *     email?: string,
 *   } | null,
 * }>} handle
 */
export default function RegisterPage(handle) {
  return () => {
    const { error: propError, actionData } = handle.props;
    const t = getT(handle);
    const error = actionData?.error ?? propError ?? null;
    const success = Boolean(actionData?.success);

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
                {t('auth.signUp')}
              </h1>
            </div>

            {success ? (
              <div className="rounded-2xl border border-green-200 bg-green-50 px-6 py-8 text-center">
                <p className="font-semibold text-green-900">Account created!</p>
                <p className="mt-2 text-sm text-green-800">
                  Check your email to verify your account.
                </p>
                <a
                  href="/account/login"
                  className="mt-5 inline-block text-sm font-semibold hover:underline"
                  style={{ color: GREEN }}
                >
                  Back to Sign In
                </a>
              </div>
            ) : (
              <form
                method="post"
                className="rounded-2xl border border-stone-200 bg-white px-8 py-8 shadow-lg ring-1 ring-stone-200/70"
              >
                {error ? (
                  <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                ) : null}

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-1 block text-sm font-semibold text-stone-700"
                    >
                      {t('auth.name')}
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      defaultValue={actionData?.name ?? ''}
                      required
                      autoComplete="name"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1 block text-sm font-semibold text-stone-700"
                    >
                      {t('auth.email')}
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      defaultValue={actionData?.email ?? ''}
                      required
                      autoComplete="email"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="password"
                      className="mb-1 block text-sm font-semibold text-stone-700"
                    >
                      {t('auth.password')}
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      autoComplete="new-password"
                      minLength={8}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <PendingSubmitButton
                  label={t('auth.signUp')}
                  pendingLabel={t('common.loading')}
                  className="mt-8 w-full rounded-full px-4 py-3 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-50"
                  style={{
                    background: GREEN,
                    boxShadow: '0 12px 28px -12px rgba(47,74,58,.45)',
                  }}
                />

                <p className="mt-5 text-center text-sm text-stone-600">
                  {t('auth.hasAccount')}{' '}
                  <a
                    href="/account/login"
                    className="font-semibold hover:underline"
                    style={{ color: GREEN }}
                  >
                    {t('auth.signIn')}
                  </a>
                </p>
              </form>
            )}
          </div>
        </div>
      </StorefrontShell>
    );
  };
}
