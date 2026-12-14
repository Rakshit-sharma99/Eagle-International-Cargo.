import { useState } from 'react';
import { Link } from 'react-router-dom';
import Globe from './Globe.jsx';
import { EagleMark } from '../layout/Header.jsx';
import { useScrollProgress } from '../../hooks/useScrollProgress.js';
import { Magnetic, WipeText } from '../../motion/Motion.jsx';
import { tagline } from '../../content/company.js';
import Icon from '../art/Icon.jsx';
import RouteArt from './RouteArt.jsx';

// Night over the globe. A thin info strip, the logo on the left, a vertical nav
// and the bottom-anchored copy in the second column, the globe on the right.
// Text is painted in by a left-to-right wipe once the intro screen has gone.
// Scrolling dives through the atmosphere into daylight and the tracking section.
export default function Hero() {
  const [askOn, setAskOn] = useState(false);
  const ref = useScrollProgress((p) => {
    const on = p > 0.62;
    setAskOn((cur) => (cur === on ? cur : on));
  });
  return (
    <section ref={ref} id="top" className="scene hero relative h-[210svh]" aria-labelledby="hero-title">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="hero-stars absolute inset-0" aria-hidden="true" />
        <div className="hero-globe absolute inset-0" aria-hidden="true">
          <div className="hero-globe-in h-full w-full">
            <Globe className="h-full w-full" />
          </div>
        </div>

        <div className="hero-copy relative z-10 flex h-full flex-col">
          <div className="hero-strip hero-fade" style={{ '--d': '0.05s' }}>
            <p className="truncate">{tagline.join(' ')}</p>
            <p className="flex shrink-0 items-center gap-[1.2em]">
              <Link to="/track">Track shipment</Link>
              <span aria-hidden="true">|</span>
              <Link to="/contact">Contact</Link>
            </p>
          </div>

          <div className="hero-grid flex-1">
            <Link to="/" className="hero-logo hero-fade" style={{ '--d': '0.1s' }} aria-label="Eagle International & Cargo home">
              <EagleMark className="hero-logo-mark text-[#ff7a1a]" />
              <span className="hero-logo-name">Eagle</span>
              <span className="hero-logo-sub">International &amp; Cargo</span>
            </Link>

            <div className="hero-col">

              <div className="hero-text">
                <p className="hero-label">
                  <WipeText text={`${tagline[0]} ${tagline[1]}`} />
                </p>
                <h1 id="hero-title" className="hero-h1">
                  <WipeText as="span" text="Global" delay={0.1} />
                  <WipeText as="span" text="Connections." delay={0.2} />
                </h1>
                <p className="hero-desc">
                  <WipeText text="Courier, cargo and logistics made simpler, faster and more reliable – across India and across borders." delay={0.2} />
                </p>
                <div className="hero-btns">
                  <span className="hero-rise" style={{ '--d': '0.3s' }}>
                    <Magnetic>
                      <Link to="/track" className="hero-btn is-solid">
                        Track shipment
                      </Link>
                    </Magnetic>
                  </span>
                  <span className="hero-rise" style={{ '--d': '0.4s' }}>
                    <Magnetic>
                      <a href="#services" className="hero-btn">
                        Our services
                      </a>
                    </Magnetic>
                  </span>
                </div>
              </div>
            </div>

            <span className="hero-cta hero-fade" style={{ '--d': '0.15s' }}>
              <Magnetic strength={0.2}>
                <Link to="/contact" className="hero-btn is-solid is-small">
                  Contact us
                </Link>
              </Magnetic>
            </span>
          </div>
        </div>

        {/* atmosphere → daylight */}
        <div className="hero-sky pointer-events-none absolute inset-x-0 top-0 h-[200%] z-20" aria-hidden="true" />
        <div className="hero-white pointer-events-none absolute inset-0 z-20 bg-white" aria-hidden="true" />

        {/* final frame: one question, one button */}
        <div id="track" className={`hero-ask absolute inset-0 z-30 ${askOn ? 'is-on' : ''}`}>
          <RouteArt active={askOn} />
          <div className="hero-grid h-full">
            <div className="hero-ask-col">
              <p className="hero-ask-label">Track &amp; trace</p>
              <h2 className="hero-ask-title">
                <WipeText as="span" text="Where is your" active={askOn} />
                <WipeText as="span" text="shipment?" active={askOn} delay={0.12} />
              </h2>
              <Link to="/track" className="hero-ask-btn" tabIndex={askOn ? 0 : -1}>
                Track now <Icon name="arrow" className="h-[1.1em] w-[1.1em]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
