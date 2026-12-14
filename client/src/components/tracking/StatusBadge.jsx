const STYLES = {
  delivered: 'bg-ok text-white',
  exception: 'bg-alert text-white',
  attempted: 'bg-sheet text-alert ring-2 ring-alert ring-inset',
};

export default function StatusBadge({ status }) {
  if (!status) return null;
  return (
    <span className={`label inline-flex items-center rounded-full px-4 py-1.5 text-[0.75rem] ${STYLES[status.code] ?? 'bg-[#ff7a1a] text-white'}`}>
      {status.label}
    </span>
  );
}
