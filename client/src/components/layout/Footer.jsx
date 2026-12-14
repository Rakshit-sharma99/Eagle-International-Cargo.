import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { hasContact, site } from '../../config/site.js';
import { services, tagline } from '../../content/company.js';
import { drawFlatMap, ORIGIN } from '../../geo/land.js';
import { Magnetic, Reveal } from '../../motion/Motion.jsx';
import Icon from '../art/Icon.jsx';
import { EagleMark } from './Header.jsx';
import { PLANE_CREDIT } from '../journey/Plane3D.jsx';

function FooterMap() {
  const ref = useRef(null);
  useEffect(() => {
    let t = 0;
    const draw = () => ref.current && drawFlatMap(ref.current, { color: 'rgba(18,20,23,.3)', dot: 1.5, step: 2.2, highlight: ORIGIN }).catch(() => {});
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(draw, 150);
    };
    // Draw when idle so it never delays the page.
    const idle = window.requestIdleCallback ? window.requestIdleCallback(draw) : setTimeout(draw, 300);
    window.addEventListener('resize', onResize);
    return () => {
      window.cancelIdleCallback?.(idle);
      clearTimeout(t);
      window.removeEventListener('resize', onResize);
    };
  }, []);
  return <canvas ref={ref} className="h-full w-full" aria-hidden="true" />;
}

const explore = [
  { to: '/', label: 'Home' },
  { to: '/track', label: 'Track a shipment' },
  { to: '/about', label: 'About us' },
  { to: '/vision-mission', label: 'Our vision & mission' },
  { to: '/contact', label: 'Contact us' },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-white text-ink border-t border-line">
      {/* call to action */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] pt-24 pb-16 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end border-b border-line">
        <Reveal>
          <p className="label text-muted">Ready when you are</p>
          <p className="display mt-5 text-[clamp(2.2rem,5vw,4.8rem)]">
            <span className="block">Got something to send?</span>
            <span className="block text-ghost">We’ll take it from here.</span>
          </p>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-wrap gap-3 lg:justify-end">
          <Magnetic>
            <Link to="/track" className="label inline-flex items-center gap-2 rounded-full bg-[#ff7a1a] px-7 py-4 text-white hover:bg-ink transition-colors">
              Track shipment <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </Magnetic>
          <Magnetic>
            <Link to="/contact" className="label inline-flex items-center rounded-full border border-ink/20 px-7 py-4 hover:border-ink transition-colors">
              Contact us
            </Link>
          </Magnetic>
        </Reveal>
      </div>

      {/* columns */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] py-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.1fr_1.3fr]">
        <div>
          <Link to="/" className="flex items-center gap-2.5" aria-label={`${site.name} home`}>
            <EagleMark className="h-6 w-6 text-[#ff7a1a]" />
            <span className="display text-lg tracking-normal">{site.name}</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm text-muted leading-relaxed">
            Courier, cargo and logistics made simpler – across India and across borders.
          </p>
          <p className="label mt-6 text-muted">{tagline.join(' ')}</p>
          {hasContact && (
            <div className="mt-6 space-y-1 text-sm text-muted">
              {site.phone && (
                <p>
                  <a className="hover:text-ink" href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a>
                </p>
              )}
              {site.email && (
                <p>
                  <a className="hover:text-ink" href={`mailto:${site.email}`}>{site.email}</a>
                </p>
              )}
              {site.address && <p>{site.address}</p>}
            </div>
          )}
        </div>

        <nav aria-label="Explore">
          <p className="label text-muted">Explore</p>
          <ul className="mt-5 space-y-3">
            {explore.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="footer-link">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="label text-muted">Services</p>
          <ul className="mt-5 space-y-3 text-muted">
            {services.map((s) => (
              <li key={s.title}>{s.title.replace(/ (Services|Solutions|Support)$/, '')}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-5">
          <p className="label text-muted">Where we connect</p>
          <div className="h-36 rounded-2xl border border-line bg-paper p-3">
            <FooterMap />
          </div>
          <div className="flex gap-5 text-sm">
            <Link to="/privacy" className="footer-link">Privacy policy</Link>
            <Link to="/terms" className="footer-link">Terms of use</Link>
          </div>
        </div>
      </div>

      {/* wordmark */}
      <p className="footer-wordmark display select-none px-3 sm:px-6 text-[22vw] leading-[0.78] tracking-[-0.04em]" aria-hidden="true">
        Eagle
      </p>

      <div className="relative border-t border-line bg-paper">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] py-6 text-xs text-muted leading-relaxed grid gap-2 md:grid-cols-[auto_1fr] md:gap-10">
          <p>© {new Date().getFullYear()} {site.name}.</p>
          <div className="space-y-1 md:text-right">
            <p>
              Tracking information comes from the carrier handling your shipment and may change. Carrier names belong to
              their respective owners; showing them here does not imply an official partnership.
            </p>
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
          </div>
        </div>
      </div>
    </footer>
  );
}
