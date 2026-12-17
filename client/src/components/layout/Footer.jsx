import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { emailParts, maps, site, telHref } from '../../config/site.js';
import { services } from '../../content/company.js';
import { useCarriers } from '../../hooks/useCarriers.js';
import { scrollToTarget } from '../../motion/lenis.js';
import { Reveal } from '../../motion/Motion.jsx';
import { PLANE_CREDIT } from '../journey/Plane3D.jsx';
import { EagleMark } from './Header.jsx';

const pages = [
  { to: '/', label: 'Home' },
  { to: '/track', label: 'Track' },
  { to: '/about', label: 'About' },
  { to: '/vision-mission', label: 'Vision' },
  { to: '/contact', label: 'Contact' },
];

const istTime = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });

function IndiaClock() {
  const [now, setNow] = useState(() => istTime.format(new Date()));
  useEffect(() => {
    const t = setInterval(() => setNow(istTime.format(new Date())), 20000);
    return () => clearInterval(t);
  }, []);
  return (
    <p className="mt-3 flex items-center gap-2 text-ink/70">
      <span className="h-2 w-2 rounded-full bg-[#22c55e]" aria-hidden="true" />
      <span className="font-mono">{now}</span> local time (IST)
    </p>
  );
}

function PlaneSticker() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="sticker-plane" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffb057" />
          <stop offset="1" stopColor="#e8590c" />
        </linearGradient>
      </defs>
      <path
        fill="url(#sticker-plane)"
        stroke="#fff"
        strokeWidth="3"
        strokeLinejoin="round"
        d="M58 30.5c0-2.2-1.8-4-4-4H40.5L27 8h-6l6.5 18.5H15L10 20H5l3.5 12L5 44h5l5-6.5h12.5L21 56h6l13.5-18.5H54c2.2 0 4-1.8 4-4z"
      />
    </svg>
  );
}

export default function Footer() {
  // The 3D plane model only appears on the home page, so its credit lives there too.
  const showPlaneCredit = useLocation().pathname === '/';
  const carriers = useCarriers();
  const card = useRef(null);
  const hello = useRef(null);
  const [arrived, setArrived] = useState(false);

  // Words and stickers play in once the big heading is on screen.
  useEffect(() => {
    const el = hello.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setArrived(true), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The footer rises into place as it scrolls in (transform only, once per frame).
  useEffect(() => {
    const el = card.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = el.parentElement.getBoundingClientRect().top;
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.7)));
      const e = 1 - Math.pow(1 - p, 3);
      el.style.transform = `translate3d(0, ${((1 - e) * 120).toFixed(1)}px, 0) scale(${(0.94 + 0.06 * e).toFixed(4)})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="footer-stage">
      <footer ref={card} className={`footer-hello ${arrived ? 'is-arrived' : ''}`}>
        {/* giant heading with stickers */}
        <div ref={hello} className="hello-wrap">
          <p className="hello-title" aria-label="Say hello">
            {['Say', 'Hello'].map((word, w) => (
              <span key={word} className="hello-word" aria-hidden="true">
                {word.split('').map((ch, i) => (
                  <span key={i} className="hello-letter" style={{ '--i': w * 3 + i }}>
                    {ch}
                  </span>
                ))}
              </span>
            ))}
          </p>

          <span className="sticker sticker-pill sticker-a" style={{ '--d': '0.55s' }}>Pan-India &amp; worldwide</span>
          <span className="sticker sticker-pill sticker-b" style={{ '--d': '0.7s' }}>Live AWB tracking</span>
          <span className="sticker sticker-bubble" style={{ '--d': '0.85s' }}>hey!</span>
          <span className="sticker sticker-star" style={{ '--d': '1s' }} aria-hidden="true">
            <svg viewBox="0 0 64 64">
              <defs>
                <linearGradient id="sticker-star" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ff7ad9" />
                  <stop offset=".55" stopColor="#ffb3e6" />
                  <stop offset="1" stopColor="#8b7bff" />
                </linearGradient>
              </defs>
              <path fill="url(#sticker-star)" stroke="#fff" strokeWidth="3" strokeLinejoin="round" d="M32 4l7.6 18.2L58 24.6 44 37.2 48 56 32 46.2 16 56l4-18.8L6 24.6l18.4-2.4z" />
            </svg>
          </span>
          <span className="sticker sticker-plane" style={{ '--d': '1.1s' }}>
            <PlaneSticker />
          </span>
        </div>

        {/* columns */}
        <div className="hello-grid">
          <Reveal className="hello-col">
            <p className="hello-label">Start a shipment</p>
            {site.email ? (
              <a href={`mailto:${site.email}`} className="mt-4 block text-[clamp(1.1rem,1.45vw,1.55rem)] font-semibold leading-tight hover:text-[#e8590c]">
                <span className="inline-block">{emailParts(site.email)[0]}</span>
                <wbr />
                <span className="inline-block">{emailParts(site.email)[1]}</span>
              </a>
            ) : (
              <p className="mt-4 text-[clamp(1.4rem,2.2vw,2.2rem)] leading-tight">Got something to send?</p>
            )}
            {site.phones.length > 0 && (
              <ul className="mt-3 space-y-1">
                {site.phones.map((p) => (
                  <li key={p}>
                    <a href={telHref(p)} className="font-semibold text-ink/80 hover:text-[#e8590c]">{p}</a>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/contact" className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-semibold text-white transition-colors hover:bg-[#ff7a1a]">
              Get a quote <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>

          <Reveal as="nav" delay={0.06} className="hello-col" aria-label="Footer">
            <p className="hello-label">Pages</p>
            <ul className="mt-4 space-y-1">
              {pages.map((p) => (
                <li key={p.to}>
                  <Link to={p.to} className="hello-big-link">{p.label}</Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.12} className="hello-col">
            <p className="hello-label">Services</p>
            <ul className="mt-4 space-y-2 text-ink/85">
              {services.map((s) => (
                <li key={s.title}>{s.title.replace(/ (Services|Solutions|Support)$/, '')}</li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.18} className="hello-col">
            <p className="hello-label">Carriers we track</p>
            <ul className="mt-4 space-y-1">
              {(carriers.length ? carriers : [{ id: 'm5c', name: 'M5C Logistics' }]).map((c) => (
                <li key={c.id}>
                  <Link to="/track" className="hello-big-link">{c.name.replace(/ (Logistics|Courier)$/, '')}</Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.24} className="hello-col">
            <p className="hello-label">Based in</p>
            <p className="hello-big mt-4">{site.city ? `${site.city}, India` : 'India'}</p>
            <IndiaClock />
            {site.address && (
              <a href={maps.open} target="_blank" rel="noopener noreferrer" className="mt-4 block text-sm leading-relaxed text-ink/70 hover:text-ink">
                {site.addressLines.map((l) => (
                  <span key={l} className="block">{l}</span>
                ))}
              </a>
            )}
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <Link to="/privacy" className="underline-offset-4 hover:underline">Privacy policy</Link>
              <Link to="/terms" className="underline-offset-4 hover:underline">Terms of use</Link>
            </div>
          </Reveal>
        </div>

        {/* bottom bar */}
        <div className="hello-bottom">
          <Link to="/" className="flex items-center gap-2" aria-label={`${site.name} home`}>
            <EagleMark className="h-6 w-6 text-[#ff7a1a]" />
            <span className="hello-logo">Eagle</span>
          </Link>
          <p className="text-ink/70">© {new Date().getFullYear()} {site.name}</p>
          <button type="button" onClick={() => scrollToTarget(0)} className="inline-flex items-center gap-1.5 text-ink/70 hover:text-ink">
            Back to top <span aria-hidden="true">↑</span>
          </button>
        </div>

        <div className="space-y-1 px-5 pb-6 text-[0.7rem] leading-relaxed text-ink/55 sm:px-8">
          <p>
            Tracking information comes from the carrier handling your shipment and may change. Carrier names belong to their
            respective owners; showing them here does not imply an official partnership.
          </p>
          {showPlaneCredit && (
            <p>
              3D model “{PLANE_CREDIT.title}” by{' '}
              <a className="underline hover:text-ink" href={PLANE_CREDIT.url} target="_blank" rel="noopener noreferrer">
                {PLANE_CREDIT.author}
              </a>
              , licensed under{' '}
              <a className="underline hover:text-ink" href={PLANE_CREDIT.licenseUrl} target="_blank" rel="noopener noreferrer">
                {PLANE_CREDIT.license}
              </a>
              ; compressed for the web.
            </p>
          )}
        </div>
      </footer>
    </div>
  );
}
