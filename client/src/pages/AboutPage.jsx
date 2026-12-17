import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/art/Icon.jsx';
import { PlaneTop } from '../components/art/Art.jsx';
import { groups } from '../components/home/Audiences.jsx';
import { Magnetic, Reveal, SplitText } from '../motion/Motion.jsx';
import { about, mission, services, tagline, values, vision } from '../content/company.js';
import { useCarriers } from '../hooks/useCarriers.js';
import { site } from '../config/site.js';

const shell = 'mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw]';

// The three short paragraphs of "about" turned into scannable cards.
const pillars = [
  { icon: 'parcel', title: 'Every shipment counts', text: about.body[0] },
  { icon: 'globe', title: 'Dependable networks', text: about.body[1] },
  { icon: 'heart', title: 'Lasting relationships', text: about.body[2] },
];

function SectionHead({ label, title, id, children }) {
  return (
    <div className="max-w-3xl">
      <Reveal>
        <p className="label text-muted">{label}</p>
      </Reveal>
      <h2 id={id} className="display mt-5 text-[clamp(2rem,4vw,3.8rem)]">
        <SplitText text={title} />
      </h2>
      {children && (
        <Reveal delay={0.1}>
          <p className="mt-5 text-lg text-muted leading-relaxed">{children}</p>
        </Reveal>
      )}
    </div>
  );
}

function Hero({ carriers }) {
  return (
    <section className="relative overflow-hidden bg-white" aria-labelledby="about-title">
      <div className={`${shell} grid items-center gap-14 pt-36 pb-20 lg:grid-cols-[1.05fr_1fr] lg:gap-20 lg:pt-40`}>
        <div>
          <Reveal>
            <p className="label inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff7a1a]" /> About {site.name}
            </p>
          </Reveal>
          <h1 id="about-title" className="display mt-7 text-[clamp(2.4rem,5.2vw,5.4rem)]">
            <SplitText as="span" className="block" text="Every shipment" />
            <SplitText as="span" className="block text-[#ff7a1a]" text="carries something" delay={0.15} />
            <SplitText as="span" className="block" text="valuable." delay={0.3} />
          </h1>
          <Reveal delay={0.3} className="mt-8 max-w-xl">
            <p className="text-lg leading-relaxed text-muted">{about.lead}</p>
          </Reveal>
          <Reveal delay={0.4} className="mt-9 flex flex-wrap gap-3">
            <Magnetic>
              <Link to="/contact" className="label inline-block rounded-full bg-ink px-6 py-3.5 text-white transition-colors hover:bg-[#ff7a1a]">
                Talk to us
              </Link>
            </Magnetic>
            <Link to="/track" className="label inline-block rounded-full border border-ink/20 px-6 py-3.5 transition-colors hover:border-ink">
              Track a shipment
            </Link>
          </Reveal>
        </div>

        {/* visual: plane over an orange card, with two floating info cards */}
        <Reveal delay={0.2} className="relative">
          <div className="about-art relative aspect-[5/4] overflow-hidden rounded-[32px]">
            <div className="about-art-grid" aria-hidden="true" />
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 500 400" preserveAspectRatio="none" aria-hidden="true">
              <path d="M-20 330 C 120 300, 200 180, 520 60" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
            </svg>
            <div className="about-plane" aria-hidden="true">
              <PlaneTop className="h-full w-full" />
            </div>
            <ul className="absolute bottom-5 right-5 hidden flex-col items-end gap-2 sm:flex">
              {tagline.map((t) => (
                <li key={t} className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">{t}</li>
              ))}
            </ul>
          </div>

          <div className="about-chip absolute -bottom-6 left-4 sm:-left-6">
            <Icon name="parcel" className="h-6 w-6 text-[#ff7a1a]" />
            <div>
              <p className="font-semibold">Domestic</p>
              <p className="text-sm text-muted">Parcels &amp; documents across India</p>
            </div>
          </div>
          <div className="about-chip about-chip-dark absolute -top-5 right-4 sm:-right-4">
            <Icon name="globe" className="h-6 w-6 text-[#ffb057]" />
            <div>
              <p className="font-semibold">International</p>
              <p className="text-sm text-white/65">Courier, cargo &amp; air freight</p>
            </div>
          </div>
        </Reveal>
      </div>

      {/* quick facts, all counted from the site's own content */}
      <div className={`${shell} pb-24`}>
        <ul className="grid grid-cols-2 overflow-hidden rounded-3xl border border-line lg:grid-cols-4">
          {[
            { n: services.length, t: 'Shipping services', s: 'Courier, cargo, trade & e-commerce' },
            { n: carriers.length || 6, t: 'Carriers tracked live', s: 'One search box, no courier to pick' },
            { n: 2, t: 'Ways to ship', s: 'Domestic and international' },
            { n: groups.length, t: 'Kinds of customers', s: 'From families to corporates' },
          ].map((f, i) => (
            <Reveal as="li" key={f.t} delay={i * 0.06} className={`p-6 sm:p-8 ${i % 2 ? 'border-l' : ''} ${i > 1 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''} border-line`}>
              <p className="display text-[clamp(2.4rem,4vw,3.6rem)] text-[#ff7a1a]">{String(f.n).padStart(2, '0')}</p>
              <p className="mt-2 font-semibold">{f.t}</p>
              <p className="mt-1 text-sm text-muted">{f.s}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function AboutPage() {
  const carriers = useCarriers();
  useEffect(() => {
    document.title = `About us | ${site.name}`;
  }, []);

  return (
    <>
      <Hero carriers={carriers} />

      {/* who we are */}
      <section className="bg-paper border-t border-line" aria-labelledby="who-title">
        <div className={`${shell} py-24`}>
          <SectionHead label="Who we are" title="A courier partner that keeps it simple" id="who-title" />
          <ul className="mt-12 grid gap-4 md:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 0.08} className="about-card rounded-3xl border border-line bg-white p-7 sm:p-8">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fff1e6]">
                  <Icon name={p.icon} className="h-6 w-6 text-[#e8590c]" />
                </span>
                <h3 className="mt-6 text-xl font-bold tracking-tight">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{p.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* belief */}
      <section className="bg-night text-white" aria-label="What we believe">
        <div className={`${shell} py-24 sm:py-28`}>
          <Reveal>
            <p className="label text-white/50">What we believe</p>
          </Reveal>
          <blockquote className="mt-8 max-w-5xl text-[clamp(1.6rem,3.4vw,3.2rem)] font-semibold leading-[1.15] tracking-tight">
            <span className="text-[#ff7a1a]">“</span>
            <SplitText text={about.belief} step={0.02} />
            <span className="text-[#ff7a1a]">”</span>
          </blockquote>
        </div>
      </section>

      {/* what we do */}
      <section className="bg-white" aria-labelledby="do-title">
        <div className={`${shell} py-24`}>
          <SectionHead label="What we do" title="Five ways we move your shipments" id="do-title" />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Reveal as="li" key={s.title} delay={(i % 3) * 0.06} className={`about-card group rounded-3xl border border-line p-7 sm:p-8 ${i === 0 ? 'lg:row-span-2 bg-[#fff6ef]' : 'bg-white'}`}>
                <div className="flex items-center justify-between">
                  <Icon name={s.icon} className="h-8 w-8 text-[#ff7a1a]" />
                  <span className="label text-ghost">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className={`mt-6 font-bold tracking-tight ${i === 0 ? 'text-2xl sm:text-3xl' : 'text-xl'}`}>{s.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{s.text}</p>
              </Reveal>
            ))}
            <Reveal as="li" delay={0.12} className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-ink p-7 text-white sm:col-span-2 sm:flex-row sm:items-center sm:p-8 lg:col-span-3">
              <p className="text-xl font-bold tracking-tight">Not sure which one fits?</p>
              <Link to="/contact" className="label inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-3 text-ink transition-colors hover:bg-[#ff7a1a] hover:text-white">
                Ask us <span aria-hidden="true">↗</span>
              </Link>
            </Reveal>
          </ul>
        </div>
      </section>

      {/* values */}
      <section className="bg-paper border-t border-line" aria-labelledby="values-title">
        <div className={`${shell} py-24`}>
          <SectionHead label="What guides us" title="Our core values" id="values-title" />
          <ul className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (
              <Reveal as="li" key={v.title} delay={(i % 3) * 0.06} className="value-cell relative bg-white p-7 sm:p-9">
                <span className="value-fill" aria-hidden="true" />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <Icon name={v.icon} className="value-icon h-8 w-8 text-[#ff7a1a]" />
                    <span className="label value-num text-ghost">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-6 text-xl font-bold tracking-tight">{v.title}</h3>
                  <p className="value-text mt-2 leading-relaxed text-muted">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* who we serve */}
      <section className="bg-white" aria-labelledby="serve-about-title">
        <div className={`${shell} grid gap-12 py-24 lg:grid-cols-[1fr_1.4fr] lg:gap-20`}>
          <SectionHead label="Who we serve" title="Big or small, we ship it" id="serve-about-title">
            Whether it is one envelope or a regular business consignment, you get the same care.
          </SectionHead>
          <ul className="flex flex-wrap content-start gap-3">
            {groups.map((g, i) => (
              <Reveal as="li" key={g.title} delay={i * 0.04} className="about-pill flex items-center gap-3 rounded-full border border-line bg-white py-2.5 pl-2.5 pr-5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-paper">
                  <Icon name={g.icon} className="h-5 w-5 text-ink" />
                </span>
                <span className="font-semibold">{g.title}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* vision & mission teaser */}
      <section className="bg-white pb-24" aria-label="Vision and mission">
        <div className={`${shell} grid gap-4 lg:grid-cols-2`}>
          <Reveal className="flex flex-col justify-between rounded-[32px] bg-gradient-to-br from-[#ff9a3d] to-[#e8590c] p-8 text-white sm:p-12">
            <div>
              <p className="label text-white/70">Our vision</p>
              <p className="display mt-5 text-[clamp(1.6rem,2.6vw,2.6rem)]">{vision.title}</p>
            </div>
            <p className="mt-8 max-w-lg leading-relaxed text-white/85">{vision.body[0]}</p>
          </Reveal>
          <Reveal delay={0.08} className="flex flex-col justify-between rounded-[32px] bg-ink p-8 text-white sm:p-12">
            <div>
              <p className="label text-white/50">Our mission</p>
              <p className="display mt-5 text-[clamp(1.6rem,2.6vw,2.6rem)]">{mission.title}</p>
            </div>
            <ul className="mt-8 space-y-2 text-white/80">
              {mission.points.slice(0, 3).map((t) => (
                <li key={t} className="flex gap-3">
                  <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-[#ffb057]" />
                  {t}
                </li>
              ))}
            </ul>
            <Link to="/vision-mission" className="label mt-8 inline-flex items-center gap-2 self-start rounded-full border border-white/25 px-5 py-3 transition-colors hover:bg-white hover:text-ink">
              Read our full vision &amp; mission <span aria-hidden="true">→</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
