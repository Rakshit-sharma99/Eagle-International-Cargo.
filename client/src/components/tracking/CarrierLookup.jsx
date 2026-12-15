import { useState } from 'react';

// Shown when no live carrier has the number (or the live one is slow): not an
// error, but the couriers it most likely belongs to, one click each.
export default function CarrierLookup({ data, onRetry }) {
  const [copied, setCopied] = useState('');
  const checked = data.checked.map((c) => c.name).join(', ') || 'our live carriers';
  const unavailable = data.reason === 'unavailable';
  const likely = data.candidates.filter((c) => c.likely);

  async function open(c) {
    try {
      await navigator.clipboard.writeText(data.trackingNumber);
      setCopied(c.id);
      setTimeout(() => setCopied(''), 2500);
    } catch {
      /* clipboard blocked: the link still opens */
    }
  }

  return (
    <section className="reveal rounded-[2rem] border border-line bg-white px-5 py-7 sm:px-10 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <p className="label text-muted">AWB number</p>
          <p className="display mt-1 break-all text-4xl tracking-wide sm:text-5xl">{data.trackingNumber}</p>
        </div>
        <span className="label rounded-full bg-paper px-4 py-2 text-[0.7rem] text-ink/70">
          {unavailable ? 'Live check delayed' : `Checked ${checked}`}
        </span>
      </div>

      <h2 className="display mt-8 text-2xl sm:text-3xl">
        {unavailable
          ? `${checked} is slow to answer right now`
          : likely.length
            ? `Looks like a ${likely.map((c) => c.name).join(' / ')} number`
            : 'Pick the courier on your receipt'}
      </h2>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted">
        {unavailable
          ? 'We could not get a live answer in time. Try again in a moment, or open the courier’s own page below.'
          : `${checked} doesn’t have this number, so it was booked with another courier. Open the one on your receipt; we copy your number so you can paste it straight in.`}
      </p>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.candidates.map((c) => (
          <li key={c.id}>
            <a
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => open(c)}
              className={`group flex h-full items-center gap-4 rounded-2xl border px-5 py-4 transition-colors ${
                c.likely ? 'border-ink bg-ink text-white hover:bg-eagle hover:border-eagle' : 'border-line hover:border-ink/40'
              }`}
            >
              <span
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-extrabold ${
                  c.likely ? 'bg-white/15' : 'bg-paper text-ink/70'
                }`}
                aria-hidden="true"
              >
                {c.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{c.name}</span>
                <span className={`block text-xs ${c.likely ? 'text-white/60' : 'text-muted'}`}>
                  {copied === c.id ? 'Number copied, paste it there' : c.likely ? 'Most likely match' : new URL(c.url).hostname.replace(/^www\./, '')}
                </span>
              </span>
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M7 17 17 7M9 7h8v8" />
              </svg>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6 text-sm text-muted">
        <button type="button" onClick={onRetry} className="rounded-full bg-ink px-5 py-2.5 font-bold text-white hover:bg-eagle transition-colors">
          Check again
        </button>
        <span>New bookings can take a few hours to show up.</span>
      </div>
    </section>
  );
}
