import { getT } from '#/core/storefront/sdk';

import { AddressBook } from './public/address-book';

/**
 * @param {import('remix/component').Handle<{ addresses?: any[] }>} handle
 */
export default function AccountAddressesPage(handle) {
  return () => {
    const { addresses = [] } = handle.props;
    const t = getT(handle);

    return (
      <AddressBook
        addresses={addresses.map((addr) => ({
          id: addr.id,
          firstName: addr.firstName,
          lastName: addr.lastName,
          line1: addr.line1,
          line2: addr.line2,
          city: addr.city,
          state: addr.state,
          postalCode: addr.postalCode,
          country: addr.country,
          isDefault: Boolean(addr.isDefault),
        }))}
        labels={{
          title: t('account.addresses'),
          add: t('address.add'),
          firstName: t('address.firstName'),
          lastName: t('address.lastName'),
          line1: t('address.line1'),
          line2: t('address.line2'),
          city: t('address.city'),
          state: t('address.state'),
          postalCode: t('address.postalCode'),
          country: t('address.country'),
          save: t('common.save'),
          cancel: t('common.cancel'),
          default: t('address.default'),
          setDefault: t('address.setDefault'),
          empty: 'No addresses saved yet.',
          edit: t('common.edit'),
          delete: t('common.delete'),
        }}
      />
    );
  };
}
