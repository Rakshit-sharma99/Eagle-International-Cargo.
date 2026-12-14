import StatusBadge from './StatusBadge.jsx';
import ShipmentProgress from './ShipmentProgress.jsx';
import { formatCheckedAt } from '../../utils/format.js';

export default function ShipmentOverview({ data, onRefresh }) {
  const facts = [
    ['From', data.origin],
    ['To', data.destination],
    ['Booked on', data.bookedAt],
    ['Expected delivery', data.expectedDelivery],
    ['Latest update', data.lastEvent && [data.lastEvent.date, data.lastEvent.time].filter(Boolean).join(', ')],
  ].filter(([, v]) => v);

  const showRawStatus = data.status && data.status.raw && data.status.raw.toLowerCase() !== data.status.label.toLowerCase();

  return (
    <section aria-labelledby="overview-heading" className="bg-white border border-line rounded-3xl">
      <div className="px-5 sm:px-8 pt-6 pb-6">
        <p id="overview-heading" className="label text-muted">
          AWB number
        </p>
        <p className="display mt-1 text-4xl sm:text-6xl tracking-wide break-all">
          {data.trackingNumber}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <StatusBadge status={data.status} />
          <span className="text-sm text-muted">
            Carried by <span className="font-semibold text-ink">{data.carrier.name}</span>
          </span>
        </div>
        {showRawStatus && <p className="mt-2 text-sm text-muted">Carrier status: {data.status.raw}</p>}
        <ShipmentProgress steps={data.progress} />
      </div>

      {facts.length > 0 && (
        <dl className="flex flex-wrap overflow-hidden">
          {facts.map(([label, value]) => (
            <div key={label} className="flex-[1_1_9rem] -ml-px border-l border-t border-line px-5 sm:px-8 py-4">
              <dt className="label text-muted">{label}</dt>
              <dd className="mt-1 text-lg font-bold leading-snug break-words">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 py-3 border-t border-line bg-paper/50 rounded-b-3xl text-sm">
        {data.stale ? (
          <p className="text-alert font-semibold">
            {data.carrier.name} isn’t responding right now. This is the information from {formatCheckedAt(data.fetchedAt)}.
          </p>
        ) : (
          <p className="text-muted">Checked with {data.carrier.name} at {formatCheckedAt(data.fetchedAt)}</p>
        )}
        <button type="button" onClick={onRefresh} className="font-semibold text-eagle hover:text-ink underline underline-offset-4">
          Refresh
        </button>
      </div>
    </section>
  );
}
