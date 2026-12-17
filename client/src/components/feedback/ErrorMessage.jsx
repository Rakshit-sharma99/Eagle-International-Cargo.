import { Link } from 'react-router-dom';
import { hasContact, site } from '../../config/site.js';

const TITLES = {
  SHIPMENT_NOT_FOUND: 'No shipment found',
  INVALID_TRACKING_NUMBER: 'Check the tracking number',
  CARRIER_UNAVAILABLE: 'The courier is slow to answer',
  RATE_LIMITED: 'Lots of searches just now',
  NETWORK: 'You seem to be offline',
};
const RETRYABLE = new Set(['CARRIER_UNAVAILABLE', 'NETWORK', 'RATE_LIMITED', 'INTERNAL_ERROR', 'UNKNOWN']);

export default function ErrorMessage({ error, onRetry }) {
  const code = error?.code || 'UNKNOWN';
  return (
    <div role="alert" className="reveal bg-white border border-line border-t-4 border-t-[#ff7a1a] rounded-3xl px-5 sm:px-8 py-6">
      <h2 className="display text-xl sm:text-2xl">{TITLES[code] ?? 'Tracking is taking longer than usual'}</h2>
      <p className="mt-2 max-w-prose text-ink/80">{error?.message}</p>
      {code === 'SHIPMENT_NOT_FOUND' && (
        <p className="mt-2 max-w-prose text-sm text-muted">
          New bookings can take a few hours to appear. Check the number on your receipt and try again.
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        {RETRYABLE.has(code) && onRetry && (
          <button type="button" onClick={onRetry} className="rounded-full bg-ink px-5 py-2 font-bold text-white hover:bg-eagle transition-colors">
            Try again
          </button>
        )}
        {hasContact && (
          <Link to="/contact" className="font-semibold text-eagle underline underline-offset-4 hover:text-ink">
            Contact {site.name}
          </Link>
        )}
      </div>
    </div>
  );
}
