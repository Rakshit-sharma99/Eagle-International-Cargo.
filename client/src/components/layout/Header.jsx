import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { hasContact, site } from '../../config/site.js';
import { lockScroll } from '../../motion/lenis.js';
import { Magnetic, SpeedReadout } from '../../motion/Motion.jsx';

const links = [
  { to: '/track', label: 'Track' },
  { to: '/about', label: 'About us' },
  { to: '/vision-mission', label: 'Vision' },
  { to: '/contact', label: 'Contact' },
];

const menuLinks = [
  { to: '/', label: 'Home' },
  { to: '/track', label: 'Track shipment' },
  { to: '/about', label: 'About us' },
  { to: '/contact', label: 'Contact us' },
];

// Floating liquid-glass bar. On the home page it waits until the hero has gone.
export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const home = pathname === '/';
  const [pastHero, setPastHero] = useState(!home);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    lockScroll(open);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (!home) {
      setPastHero(true);
      return undefined;
    }
    let frame = 0;
    const check = () => {
      frame = 0;
      // appear with the hero's final frame (the "Where is your shipment?" screen)
      const hero = document.getElementById('top');
      const travel = hero ? hero.offsetHeight - window.innerHeight : window.innerHeight * 0.5;
      setPastHero(window.scrollY > travel * 0.6);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [home]);

  const shown = pastHero || open;
  const linkClass = ({ isActive }) =>
    `nav-link rounded-full px-3.5 py-2 text-[0.95rem] font-medium ${isActive ? 'bg-white/15 text-white' : 'text-white/80 hover:text-white'}`;

  return (
    <>
      <header
        className={`fixed inset-x-3 sm:inset-x-6 top-3 z-50 transition-[transform,opacity] duration-700 ease-[cubic-bezier(.19,1,.22,1)] ${
          shown ? 'translate-y-0 opacity-100' : '-translate-y-[180%] opacity-0 pointer-events-none'
        }`}
        aria-hidden={!shown}
      >
        <div className="glass-nav mx-auto flex h-[3.75rem] max-w-[900px] items-center gap-3 rounded-full pl-6 pr-2 text-white">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label={`${site.name} home`} tabIndex={shown ? 0 : -1}>
            <EagleMark className="h-6 w-6 shrink-0 text-white" />
            <span className="text-[1.15rem] font-bold tracking-tight">Eagle</span>
          </Link>

          <span className="mx-3 hidden h-7 w-px bg-white/25 md:block" aria-hidden="true" />

          <nav aria-label="Main" className="hidden md:flex items-center gap-0.5">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass} tabIndex={shown ? 0 : -1}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <Magnetic strength={0.2}>
              <Link
                to="/track"
                tabIndex={shown ? 0 : -1}
                className="nav-cta hidden md:inline-flex items-center rounded-full bg-white px-6 py-3 text-[0.95rem] font-bold text-[#14323a] transition-colors hover:bg-[#ff7a1a] hover:text-white"
              >
                Track shipment
              </Link>
            </Magnetic>
            <button
              type="button"
              onClick={() => setOpen(true)}
              tabIndex={shown ? 0 : -1}
              className="md:hidden grid h-11 w-11 place-items-center rounded-full bg-white/15 hover:bg-white/25 transition-colors"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="site-menu"
            >
              <span className="grid grid-cols-2 gap-[3px]" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="h-[4px] w-[4px] rounded-full bg-white" />
                ))}
              </span>
            </button>
          </div>
        </div>
      </header>

      <SpeedReadout
        className={`fixed left-4 bottom-4 z-40 hidden sm:block rounded-full bg-[#0b0c10]/85 px-3 py-1.5 text-white/80 pointer-events-none transition-opacity duration-700 ${
          shown ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        id="site-menu"
        className={`menu-overlay fixed inset-0 z-[60] bg-night text-white ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
      >
        <div className="flex h-20 items-center justify-between px-5 sm:px-8">
          <span className="display text-sm">Eagle International &amp; Cargo</span>
          <button type="button" onClick={() => setOpen(false)} className="label rounded-full bg-white/10 px-4 py-2.5 hover:bg-white/20">
            Close ✕
          </button>
        </div>
        <nav aria-label="Menu" className="px-5 sm:px-8 mt-[4svh] grid gap-1">
          {menuLinks.map((l, i) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="menu-link" style={{ '--d': `${0.08 + i * 0.05}s` }}>
              <span className="label mr-4 text-white/40">{String(i + 1).padStart(2, '0')}</span>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="absolute inset-x-5 sm:inset-x-8 bottom-8 flex flex-wrap justify-between gap-4 label text-white/50">
          <span>Your Trust. Our Commitment. Global Connections.</span>
          {hasContact && site.email && (
            <a href={`mailto:${site.email}`} className="hover:text-white">
              {site.email}
            </a>
          )}
        </div>
      </div>
    </>
  );
}

// Simple placeholder mark until Eagle's real logo is supplied.
export function EagleMark({ className = '' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M2 18 L14 12 L16 4 L18 12 L30 18 L18 17 L16 28 L14 17 Z" fill="currentColor" />
    </svg>
  );
}
