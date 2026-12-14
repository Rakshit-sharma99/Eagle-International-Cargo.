import { Link } from 'react-router-dom';
import Icon from '../art/Icon.jsx';
import TrackingSearch from '../tracking/TrackingSearch.jsx';
import { TrackPreview } from '../tracking/TrackHero.jsx';
import { Reveal, SplitText } from '../../motion/Motion.jsx';

// "Where is your shipment?" – rises out of the hero's atmosphere. Searching (or the
// button) takes people to the full tracking page.
export default function TrackCta() {
  return (
    <section id="track" className="track-rise relative z-30 -mt-[90svh] overflow-hidden" aria-labelledby="track-cta-title">
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] pt-[46svh] pb-24 sm:pb-28">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20 lg:items-center">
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
            <h2 id="track-cta-title" className="display mt-6 text-[clamp(2.2rem,4.6vw,5.2rem)] leading-[0.9]">
              <SplitText as="span" className="block text-ghost" text="Where is" />
              <SplitText as="span" className="block" text="your shipment?" delay={0.12} />
            </h2>
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-md text-lg text-muted leading-relaxed">Enter the AWB number from your receipt.</p>
            </Reveal>
            <Reveal delay={0.25} className="mt-9 max-w-2xl">
              <TrackingSearch size="hero" />
            </Reveal>
            <Reveal delay={0.3} className="mt-8">
              <Link to="/track" className="label inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-white hover:bg-[#ff7a1a] transition-colors">
                Track now <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
          <Reveal delay={0.2} className="hidden md:block">
            <TrackPreview />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
