import { useState } from 'react';

export default function ExternalCarrier({ data }) {
  const [copied, setCopied] = useState(false);
  const host = new URL(data.externalUrl).hostname.replace(/^www\./, '');

  async function copy() {
    try {
      await navigator.clipboard.writeText(data.trackingNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="reveal bg-white border border-line rounded-3xl px-5 sm:px-8 py-7">
      <p className="label text-muted">AWB number</p>
      <p className="display mt-1 text-4xl sm:text-5xl tracking-wide break-all">{data.trackingNumber}</p>
      <h2 className="display mt-6 text-xl sm:text-2xl">Track this shipment on {data.carrier.name}’s website</h2>
      <p className="mt-2 max-w-prose text-muted">
        Live {data.carrier.name} tracking isn’t available on this site yet. Copy your number and check it on{' '}
        {data.carrier.name}’s official tracking page.
      </p>
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={copy}
          className="rounded-full border-2 border-ink px-6 py-2.5 font-bold hover:bg-paper transition-colors"
        >
          {copied ? 'Number copied' : 'Copy number'}
        </button>
        <a
          href={data.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-ink px-6 py-2.5 text-center font-bold text-white hover:bg-ink transition-colors"
        >
          Open {data.carrier.name} tracking
        </a>
      </div>
      <p className="mt-3 text-xs text-muted">Opens {host} in a new tab.</p>
    </section>
  );
}
