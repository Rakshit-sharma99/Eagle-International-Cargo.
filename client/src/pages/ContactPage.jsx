import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/art/Icon.jsx';
import { Magnetic, Reveal, SplitText } from '../motion/Motion.jsx';
import { emailParts, maps, site, telHref } from '../config/site.js';

const shell = 'mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw]';

// Small "copy" button that confirms for a moment after copying.
function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const t = document.createElement('textarea');
        t.value = value;
        t.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(t);
        t.select();
        const ok = document.execCommand('copy');
        t.remove();
        if (!ok) return;
      }
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: the value is still visible to copy by hand */
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className={`contact-copy ${copied ? 'is-copied' : ''}`}
      aria-label={copied ? 'Copied' : `Copy ${label}`}
      title={copied ? 'Copied' : `Copy ${label}`}
    >
      <Icon name={copied ? 'check' : 'copy'} className="h-4 w-4" />
      <span className="contact-copy-text" aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

function ContactCard({ icon, label, children, delay = 0, tone = 'light', className = '' }) {
  return (
    <Reveal delay={delay} className={`contact-card ${tone === 'dark' ? 'contact-card-dark' : ''} ${className}`}>
      <div className="flex items-center gap-3">
        <span className="contact-icon">
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <p className="label opacity-70">{label}</p>
      </div>
      <div className="mt-5">{children}</div>
    </Reveal>
  );
}

// The map loads only when it is near the screen, and stays "locked" until the
// visitor clicks it, so scrolling the page never gets stuck inside the map.
function OfficeMap() {
  const box = useRef(null);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '400px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} className="contact-map" onMouseLeave={() => setActive(false)}>
      <div className={`contact-map-skeleton ${loaded ? 'is-hidden' : ''}`} aria-hidden="true">
        <Icon name="pin" className="h-8 w-8 text-[#ff7a1a]" />
        <span className="label text-muted">Loading map…</span>
      </div>
      {near && (
        <iframe
          title={`Map showing the ${site.name} office in ${site.city}`}
          src={maps.embed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setLoaded(true)}
          className="contact-map-frame"
        />
      )}
      {!active && loaded && (
        <span className="contact-map-pin" aria-hidden="true">
          <span className="contact-map-pin-dot">
            <Icon name="pin" className="h-5 w-5" />
          </span>
          <span className="contact-map-pin-pulse" />
        </span>
      )}
      {!active && (
        <button type="button" className="contact-map-lock" onClick={() => setActive(true)}>
          <span className="contact-map-hint">
            <Icon name="pin" className="h-4 w-4" /> Click to explore the map
          </span>
        </button>
      )}

      {/* office card over the map */}
      <div className="contact-map-card">
        <div className="flex items-start gap-3">
          <span className="contact-icon shrink-0">
            <Icon name="pin" className="h-5 w-5" />
          </span>
          <div>
            <p className="font-bold leading-tight">{site.name}</p>
            <address className="mt-1.5 not-italic text-sm leading-relaxed text-muted">
              {site.addressLines.map((l) => (
                <span key={l} className="block">{l}</span>
              ))}
            </address>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={maps.directions} target="_blank" rel="noopener noreferrer" className="contact-btn contact-btn-primary">
            <Icon name="route" className="h-4 w-4" /> Get directions
          </a>
          <a href={maps.open} target="_blank" rel="noopener noreferrer" className="contact-btn">
            Open in Maps <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  useEffect(() => {
    document.title = `Contact us | ${site.name}`;
  }, []);

  const [mainPhone] = site.phones;

  return (
    <>
      <section className="relative overflow-hidden bg-white" aria-labelledby="contact-title">
        <div className={`${shell} grid gap-14 pt-36 pb-16 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:pt-40`}>
          {/* left: heading + quick actions */}
          <div className="lg:sticky lg:top-32 self-start">
            <Reveal>
              <p className="label inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-muted">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#22c55e] opacity-60" />
                  <span className="relative h-2 w-2 rounded-full bg-[#22c55e]" />
                </span>
                Contact us
              </p>
            </Reveal>
            <h1 id="contact-title" className="display mt-7 text-[clamp(2.4rem,5.4vw,5.4rem)]">
              <SplitText as="span" className="block text-ghost" text="Ready to ship?" />
              <SplitText as="span" className="block" text="Let’s talk." delay={0.12} />
            </h1>
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
                Bookings, quotes, a delivery question or a parcel to send abroad – call, email or visit our office in {site.city}.
              </p>
            </Reveal>
            <Reveal delay={0.25} className="mt-9 flex flex-wrap gap-3">
              {mainPhone && (
                <Magnetic>
                  <a href={telHref(mainPhone)} className="contact-btn contact-btn-dark contact-btn-lg">
                    <Icon name="phone" className="h-5 w-5" /> Call now
                  </a>
                </Magnetic>
              )}
              {site.email && (
                <a href={`mailto:${site.email}`} className="contact-btn contact-btn-lg">
                  <Icon name="mail" className="h-5 w-5" /> Email us
                </a>
              )}
            </Reveal>

            <Reveal delay={0.35} className="mt-12 max-w-md rounded-3xl border border-line bg-paper p-6">
              <p className="font-semibold">For a faster quote, tell us</p>
              <ul className="mt-3 space-y-2 text-muted">
                {['Pickup and delivery city or country', 'Approximate weight and size', 'What you are sending'].map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7a1a]" />
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* right: contact cards */}
          <div className="grid content-start gap-4 sm:grid-cols-2">
            {site.phones.length > 0 && (
              <ContactCard icon="phone" label="Call us" tone="dark" className="sm:col-span-2">
                <ul className="grid gap-3 md:grid-cols-2">
                  {site.phones.map((p) => (
                    <li key={p} className="flex items-center justify-between gap-3 rounded-2xl bg-white/[.06] px-4 py-3.5">
                      <a href={telHref(p)} className="whitespace-nowrap text-[clamp(1.2rem,1.7vw,1.6rem)] font-bold tracking-tight hover:text-[#ffb057]">
                        {p}
                      </a>
                      <CopyButton value={p} label="phone number" />
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-white/60">Tap a number to call from your phone.</p>
              </ContactCard>
            )}

            {site.email && (
              <ContactCard icon="mail" label="Email us" delay={0.06}>
                <a href={`mailto:${site.email}`} className="block text-[clamp(1.05rem,1.35vw,1.3rem)] font-bold leading-snug hover:text-[#e8590c]">
                  <span className="inline-block">{emailParts(site.email)[0]}</span>
                  <wbr />
                  <span className="inline-block">{emailParts(site.email)[1]}</span>
                </a>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <p className="text-sm text-muted">Send booking details or documents.</p>
                  <CopyButton value={site.email} label="email address" />
                </div>
              </ContactCard>
            )}

            <Reveal delay={0.18} className="contact-card contact-card-track flex flex-col justify-between gap-5">
              <div className="contents">
                <div>
                  <p className="font-bold">Already shipped with us?</p>
                  <p className="mt-1 text-sm text-muted">Track your parcel instantly with its AWB number – no call needed.</p>
                </div>
                <Link to="/track" className="contact-btn contact-btn-dark self-start">
                  Track shipment <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>

            {site.addressLines.length > 0 && (
              <ContactCard icon="pin" label="Visit our office" delay={0.12} className="sm:col-span-2">
                <div className="sm:flex sm:items-end sm:justify-between sm:gap-6">
                  <address className="not-italic text-lg font-semibold leading-snug">
                    {site.addressLines.map((l) => (
                      <span key={l} className="block">{l}</span>
                    ))}
                  </address>
                  <div className="mt-5 flex shrink-0 flex-wrap gap-2 sm:mt-0">
                    <a href={maps.directions} target="_blank" rel="noopener noreferrer" className="contact-btn contact-btn-primary">
                      <Icon name="route" className="h-4 w-4" /> Directions
                    </a>
                    <CopyButton value={`${site.name}, ${site.address}`} label="address" />
                  </div>
                </div>
                <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#fff1e6] px-3 py-1 text-sm font-medium text-[#b8480a]">
                  Landmark: near Vishal Nagar Chowk, Pakhowal Road
                </p>
              </ContactCard>
            )}

          </div>
        </div>
      </section>

      {/* map */}
      <section className="bg-white pb-24" aria-labelledby="map-title">
        <div className={shell}>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label text-muted">Find us</p>
              <h2 id="map-title" className="display mt-3 text-[clamp(1.8rem,3.4vw,3.2rem)]">Our office in {site.city}</h2>
            </div>
            <a href={maps.open} target="_blank" rel="noopener noreferrer" className="label text-muted underline-offset-4 hover:text-ink hover:underline">
              View larger map ↗
            </a>
          </div>
          <Reveal>
            <OfficeMap />
          </Reveal>
        </div>
      </section>
    </>
  );
}
