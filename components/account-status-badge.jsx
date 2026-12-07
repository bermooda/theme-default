const COLOURS = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  refunded: 'bg-zinc-100 text-zinc-800',
};

/** @param {import('remix/component').Handle<{ status: string }>} handle */
export default function AccountStatusBadge(handle) {
  return () => {
    const { status } = handle.props;
    return (
      <span
        className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${COLOURS[status] ?? 'bg-zinc-100 text-zinc-800'}`}
      >
        {status}
      </span>
    );
  };
}
