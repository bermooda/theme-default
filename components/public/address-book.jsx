// Island: the account address book. Which form is open (add, or edit one
// address) is browser state; every form is a plain POST to the page
// (`accountAddressesAction`, by `intent`), so the page re-renders with the
// saved addresses. Delete and set-default work without JavaScript.

import { clientEntry, on } from 'remix/component';

import { PencilIcon, PlusIcon, TrashIcon } from '#/ui/public/icons/outline-24';

const COUNTRIES = ['US', 'GB', 'DE', 'FR', 'AU', 'CA'];

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-800';
const LABEL_CLASS =
  'mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300';

/**
 * @typedef {object} Address
 * @property {string} id
 * @property {string} [firstName]
 * @property {string} [lastName]
 * @property {string} [line1]
 * @property {string | null} [line2]
 * @property {string} [city]
 * @property {string | null} [state]
 * @property {string} [postalCode]
 * @property {string} [country]
 * @property {boolean} [isDefault]
 */

/**
 * @typedef {Record<
 *   | 'title' | 'add' | 'firstName' | 'lastName' | 'line1' | 'line2'
 *   | 'city' | 'state' | 'postalCode' | 'country' | 'save' | 'cancel'
 *   | 'default' | 'setDefault' | 'empty' | 'edit' | 'delete',
 *   string
 * >} AddressBookLabels
 */

/**
 * @param {import('remix/component').Handle<{
 *   initial?: Partial<Address>,
 *   labels: AddressBookLabels,
 *   onCancel?: () => void,
 *   onSaved: () => void,
 * }>} handle
 */
function AddressForm(handle) {
  return () => {
    const { initial = {}, labels, onCancel, onSaved } = handle.props;
    return (
      <form
        method="post"
        className="space-y-4 rounded-xl border border-zinc-200 p-6 dark:border-zinc-700"
        mix={on('rmx:navigation', async (event, signal) => {
          try {
            await event.finished;
          } catch {
            return;
          }
          if (!signal.aborted) onSaved();
        })}
      >
        <input
          type="hidden"
          name="intent"
          value={initial.id ? 'edit' : 'add'}
        />
        {initial.id ? (
          <input type="hidden" name="addressId" value={initial.id} />
        ) : null}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>{labels.firstName}</label>
            <input
              name="firstName"
              defaultValue={initial.firstName ?? ''}
              required
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{labels.lastName}</label>
            <input
              name="lastName"
              defaultValue={initial.lastName ?? ''}
              required
              className={INPUT_CLASS}
            />
          </div>
        </div>
        <div>
          <label className={LABEL_CLASS}>{labels.line1}</label>
          <input
            name="line1"
            defaultValue={initial.line1 ?? ''}
            required
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>{labels.line2}</label>
          <input
            name="line2"
            defaultValue={initial.line2 ?? ''}
            className={INPUT_CLASS}
          />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>{labels.city}</label>
            <input
              name="city"
              defaultValue={initial.city ?? ''}
              required
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{labels.state}</label>
            <input
              name="state"
              defaultValue={initial.state ?? ''}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>{labels.postalCode}</label>
            <input
              name="postalCode"
              defaultValue={initial.postalCode ?? ''}
              required
              className={INPUT_CLASS}
            />
          </div>
        </div>
        <div>
          <label className={LABEL_CLASS}>{labels.country}</label>
          <select
            name="country"
            defaultValue={initial.country ?? 'US'}
            className={INPUT_CLASS}
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900"
          >
            {labels.save}
          </button>
          {onCancel ? (
            <button
              type="button"
              mix={on('click', onCancel)}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-600"
            >
              {labels.cancel}
            </button>
          ) : null}
        </div>
      </form>
    );
  };
}

/**
 * @param {import('remix/component').Handle<{
 *   addresses: Address[],
 *   labels: AddressBookLabels,
 * }>} handle
 */
export const AddressBook = clientEntry(
  import.meta.url,
  function AddressBook(handle) {
    let showAdd = false;
    /** @type {string | null} */
    let editId = null;

    function closeForms() {
      showAdd = false;
      editId = null;
      handle.update();
    }

    return () => {
      const { addresses = [], labels } = handle.props;
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {labels.title}
            </h1>
            <button
              type="button"
              mix={on('click', () => {
                showAdd = true;
                editId = null;
                handle.update();
              })}
              className="flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900"
            >
              <PlusIcon className="h-4 w-4" />
              {labels.add}
            </button>
          </div>

          {showAdd ? (
            <AddressForm
              labels={labels}
              onCancel={() => {
                showAdd = false;
                handle.update();
              }}
              onSaved={closeForms}
            />
          ) : null}

          {addresses.length === 0 && !showAdd ? (
            <div className="rounded-xl border border-dashed border-zinc-300 px-6 py-10 text-center dark:border-zinc-600">
              <p className="text-sm text-zinc-500">{labels.empty}</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {addresses.map((addr) => (
                <li
                  key={addr.id}
                  className="rounded-xl border border-zinc-200 px-6 py-4 dark:border-zinc-700"
                >
                  {editId === addr.id ? (
                    <AddressForm
                      initial={addr}
                      labels={labels}
                      onCancel={() => {
                        editId = null;
                        handle.update();
                      }}
                      onSaved={closeForms}
                    />
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <address className="text-sm text-zinc-700 not-italic dark:text-zinc-300">
                        {addr.isDefault ? (
                          <span className="mb-1 inline-block rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                            {labels.default}
                          </span>
                        ) : null}
                        <p className="font-medium">
                          {addr.firstName} {addr.lastName}
                        </p>
                        <p>{addr.line1}</p>
                        {addr.line2 ? <p>{addr.line2}</p> : null}
                        <p>
                          {addr.city}, {addr.state} {addr.postalCode}
                        </p>
                        <p>{addr.country}</p>
                      </address>
                      <div className="flex shrink-0 gap-2">
                        {!addr.isDefault ? (
                          <form method="post">
                            <input
                              type="hidden"
                              name="intent"
                              value="setDefault"
                            />
                            <input
                              type="hidden"
                              name="addressId"
                              value={addr.id}
                            />
                            <button
                              type="submit"
                              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                            >
                              {labels.setDefault}
                            </button>
                          </form>
                        ) : null}
                        <button
                          type="button"
                          aria-label={labels.edit}
                          mix={on('click', () => {
                            editId = addr.id;
                            handle.update();
                          })}
                          className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <form method="post">
                          <input type="hidden" name="intent" value="delete" />
                          <input
                            type="hidden"
                            name="addressId"
                            value={addr.id}
                          />
                          <button
                            type="submit"
                            aria-label={labels.delete}
                            className="text-zinc-500 hover:text-red-600"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </form>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    };
  }
);
