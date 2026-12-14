import { Reveal, SplitText } from '../../motion/Motion.jsx';
import { useCarriers } from '../../hooks/useCarriers.js';
import TrackingSearch from './TrackingSearch.jsx';
import { RingLight } from '../../motion/Motion.jsx';

const previewSteps = ['Booked', 'At hub', 'In transit', 'Out for delivery', 'Delivered'];

// The tracking block used on the home page (right after the hero) and on /track.
export default function TrackHero({ id, initialAwb = '', initialCarrier = '', autoFocus = false, headingLevel = 'h2', compact = false, overlap = false }) {
  const carriers = useCarriers();
  const H = headingLevel;
  const live = carriers.filter((c) => c.mode === 'live');
  const linked = carriers.filter((c) => c.mode !== 'live');

  return (
    <section id={id} className={`relative overflow-hidden scroll-mt-0 ${overlap ? 'track-rise z-30 -mt-[100svh]' : 'bg-white'}`} aria-labelledby={`${id || 'track'}-title`}>
      <div className="track-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className={`relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] ${compact ? 'pt-28 pb-10' : overlap ? 'pt-[42svh] pb-24 sm:pb-32' : 'pt-[12svh] pb-24 sm:pb-32'}`}>
        <div className="grid gap-14 lg:grid-cols-[1.25fr_1fr] lg:gap-20 lg:items-center">
          <div className="min-w-0">
            <Reveal>
              <p className="label text-muted flex items-center gap-3">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[#ff7a1a] opacity-70 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff7a1a]" />
                </span>
                Track &amp; trace
              </p>
            </Reveal>
            <H id={`${id || 'track'}-title`} className="display mt-6 text-[clamp(2.2rem,4.6vw,5.2rem)] leading-[0.88]">
              <SplitText as="span" className="block text-ghost" text="Where is" />
              <SplitText as="span" className="block" text="your shipment?" delay={0.12} />
            </H>
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-lg text-muted text-lg leading-relaxed">
                Enter the AWB number from your receipt to see every stop.
              </p>
            </Reveal>
            <Reveal delay={0.25} className="mt-10 max-w-2xl">
              <TrackingSearch size="hero" initialAwb={initialAwb} initialCarrier={initialCarrier} autoFocus={autoFocus} />
            </Reveal>
            {carriers.length > 0 && (
              <Reveal delay={0.35} className="mt-10 grid gap-4 sm:grid-cols-2 max-w-2xl border-t border-line pt-6">
                {live.length > 0 && (
                  <div>
                    <p className="label text-muted">Live on this site</p>
                    <p className="mt-1.5 font-semibold">{live.map((c) => c.name).join(', ')}</p>
                  </div>
                )}
                {linked.length > 0 && (
                  <div>
                    <p className="label text-muted">Link to official tracking</p>
                    <p className="mt-1.5 text-sm text-muted leading-relaxed">{linked.map((c) => c.name).join(', ')}</p>
                  </div>
                )}
              </Reveal>
            )}
          </div>

          {!compact && (
            <Reveal delay={0.2} className="hidden md:block">
              <TrackPreview />
            </Reveal>
          )}
        </div>

        {!compact && (
          <ol className="mt-20 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-3">
            {[
              ['01', 'Enter your AWB', 'It is on your booking receipt.'],
              ['02', 'We ask the carrier', 'Live status from the courier.'],
              ['03', 'See every stop', 'Your full journey, one page.'],
            ].map(([n, t, d], i) => (
              <Reveal as="li" key={n} delay={i * 0.08} className="bg-white p-7 sm:p-8">
                <p className="label text-eagle">{n}</p>
                <p className="display mt-4 text-xl">{t}</p>
                <p className="mt-2 text-sm text-muted leading-relaxed">{d}</p>
              </Reveal>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

// Illustrative result card (clearly labelled) so customers know what they'll get.
export function TrackPreview() {
  return (
    <RingLight className="track-preview rounded-[2rem]">
    <figure className="relative rounded-[2rem] bg-night p-7 sm:p-9 text-white">
      <div className="flex items-center justify-between">
        <p className="label text-white/50">Example result</p>
        <span className="label rounded-full bg-[#ff7a1a] px-3 py-1 text-[0.65rem] text-white">In transit</span>
      </div>
      <p className="label mt-8 text-white/50">AWB number</p>
      <p className="display mt-1 text-4xl tracking-wide text-white/90">0000 0000</p>

      <div className="mt-8 relative">
        <div className="h-1 rounded-full bg-white/10" />
        <div className="preview-bar absolute left-0 top-0 h-1 rounded-full bg-gradient-to-r from-[#3d5bff] to-[#ff7a1a]" />
        <ol className="mt-4 grid grid-cols-5 gap-1">
          {previewSteps.map((s, i) => (
            <li key={s} className="preview-step text-[0.7rem] leading-tight text-white/45" style={{ '--i': i }}>
              {s}
            </li>
          ))}
        </ol>
      </div>

      <ul className="mt-8 space-y-4 border-t border-white/10 pt-6">
        {[['Latest', 'Departed sorting hub'], ['Earlier', 'Arrived at sorting hub'], ['Earlier', 'Shipment picked up']].map(([k, v], i) => (
          <li key={v} className="flex items-start gap-4">
            <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${i === 0 ? 'bg-[#ff7a1a] shadow-[0_0_12px_#ff7a1a]' : 'bg-white/25'}`} />
            <div>
              <p className="label text-white/40">{k}</p>
              <p className={i === 0 ? 'font-semibold' : 'text-white/60'}>{v}</p>
            </div>
          </li>
        ))}
      </ul>
      <figcaption className="sr-only">An example of how a tracking result is shown. It is not a real shipment.</figcaption>
    </figure>
    </RingLight>
  );
}
