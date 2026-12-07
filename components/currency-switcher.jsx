import { useLocation } from 'react-router';

export default function CurrencySwitcher({
  currentCurrency = 'USD',
  availableCurrencies = ['USD'],
}) {
  const location = useLocation();

  if (availableCurrencies.length <= 1) return null;

  return (
    // A document POST: the Remix handler saves the choice and redirects
    // back to `returnTo`.
    <form method="post" action="/api/set-currency">
      <input
        type="hidden"
        name="returnTo"
        value={location.pathname + location.search}
      />
      <select
        name="currency"
        value={currentCurrency}
        onChange={(e) => e.currentTarget.form.requestSubmit()}
        className="cursor-pointer border-none bg-transparent text-sm font-medium text-stone-600 hover:text-stone-900 focus:outline-none"
        aria-label="Currency"
      >
        {availableCurrencies.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </form>
  );
}
