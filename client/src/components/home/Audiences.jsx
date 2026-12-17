import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../art/Icon.jsx';
import { Magnetic, Reveal, SplitText } from '../../motion/Motion.jsx';
import { audiences, commitment, services, whyChoose, about } from '../../content/company.js';
import { hasContact } from '../../config/site.js';

// The real section sits directly under the journey's last frame (pulled up one
// screen). The journey shows an identical copy that the plane reveals, so when
// the journey lets go the hand-off is invisible.
export function Audiences() {
  return (
    <section id="serve" className="relative z-0 -mt-[100svh] bg-white overflow-hidden" aria-labelledby="serve-title">
      <AudiencesBody />
    </section>
  );
}

export const groups = [
  { icon: 'family', title: 'Individuals & families', text: 'Sending personal parcels.' },
  { icon: 'cap', title: 'Students', text: 'Documents and packages going overseas.' },
  { icon: 'shop', title: 'Small & medium businesses', text: 'Everyday shipping for growing teams.' },
  { icon: 'factory', title: 'Manufacturers & exporters', text: 'Getting goods to markets abroad.' },
  { icon: 'swap', title: 'Importers & traders', text: 'Coordination for international trade.' },
  { icon: 'cart', title: 'E-commerce sellers', text: 'Delivering online orders.' },
  { icon: 'briefcase', title: 'Corporate organisations', text: 'Dependable shipping for offices.' },
];

export function AudiencesBody({ clone = false }) {
  return (
    <div className="relative z-10 mx-auto flex min-h-svh max-w-[1440px] flex-col justify-center px-5 sm:px-8 lg:px-[6vw] pt-28 pb-20">
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <Reveal>
            <p className="label text-muted">Chapter 07 — Who we serve</p>
          </Reveal>
          <h2 id={clone ? undefined : 'serve-title'} className="display mt-5 text-[clamp(2.2rem,4.6vw,4.8rem)]">
            <SplitText as="span" className="block" text="Built for people" />
            <SplitText as="span" className="block text-ghost" text="& businesses" delay={0.12} />
          </h2>
        </div>
        <Reveal delay={0.15}>
          <p className="text-lg text-muted leading-relaxed max-w-sm lg:ml-auto">From a single parcel to regular business shipments – find yourself below.</p>
        </Reveal>
      </div>

      <ul className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Who we serve">
        {groups.map((g, i) => (
          <Reveal as="li" key={g.title} delay={(i % 4) * 0.05} className="serve-card group rounded-3xl border border-line bg-white p-6 sm:p-7">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#ff7a1a]/10 text-[#e0640a] transition-colors group-hover:bg-[#ff7a1a] group-hover:text-white">
              <Icon name={g.icon} className="h-6 w-6" />
            </span>
            <h3 className="mt-6 text-xl font-bold tracking-tight leading-snug">{g.title}</h3>
            <p className="mt-1.5 text-muted leading-relaxed">{g.text}</p>
          </Reveal>
        ))}
        <Reveal as="li" delay={0.15} className="rounded-3xl bg-night p-6 sm:p-7 text-white flex flex-col justify-between gap-6">
          <p className="text-xl font-bold leading-snug">Not sure which fits you?</p>
          <Link
            to="/contact"
            tabIndex={clone ? -1 : undefined}
            className="label inline-flex w-fit items-center gap-2 rounded-full bg-[#ff7a1a] px-5 py-3 hover:bg-white hover:text-black transition-colors"
          >
            Contact us <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </Reveal>
      </ul>
    </div>
  );
}

export function Commitment() {
  return (
    <section className="relative bg-night text-white overflow-hidden" aria-labelledby="commitment-title">
      <div className="horizon" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] pt-[42svh] pb-32">
        <Reveal>
          <p className="label text-white/50">Chapter 08 — Our commitment</p>
        </Reveal>
        <h2 id="commitment-title" className="display mt-6 text-[clamp(2.4rem,7vw,7rem)]">
          <SplitText as="span" className="block" text={commitment.title[0]} />
          <SplitText as="span" className="block text-white/35" text={commitment.title[1]} delay={0.2} />
        </h2>
        <div className="mt-14 grid gap-10 md:grid-cols-[1.3fr_1fr] md:items-end">
          <Reveal className="text-white/70 text-lg leading-relaxed max-w-xl">
            <p>{commitment.body[0]}</p>
          </Reveal>
          <Reveal delay={0.2} className="flex flex-wrap gap-3 md:justify-end">
            <Magnetic>
              <Link
                to="/track"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 font-bold text-night hover:bg-[#ff7a1a] hover:text-white transition-colors"
              >
                Track a shipment <Icon name="arrow" className="h-5 w-5" />
              </Link>
            </Magnetic>
            {hasContact && (
              <Magnetic>
                <Link to="/contact" className="inline-flex items-center rounded-full border border-white/30 px-7 py-4 font-bold hover:border-white transition-colors">
                  Contact us
                </Link>
              </Magnetic>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const faqs = [
  { q: 'What does Eagle International and Cargo do?', a: about.lead },
  { q: 'Which services do you offer?', a: `${services.map((s) => s.title).join(', ')}.` },
  {
    q: 'Do you ship within India and internationally?',
    a: 'Yes. We offer domestic courier services across India, and international courier, cargo and air freight through available courier partners and logistics networks.',
  },
  { q: 'Who can use your services?', a: audiences.map((a) => a.replace(/\.$/, '')).join('; ') + '.' },
  {
    q: 'How do I track my shipment?',
    a: 'Open the Track shipment page and enter the AWB number from your booking receipt to see the latest status and every stop along the way.',
  },
  {
    q: 'How are shipping options and prices decided?',
    a: `${whyChoose.points[1].text} ${whyChoose.points[4].text}`,
  },
];

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="bg-white" aria-labelledby="faq-title">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] py-28 grid gap-12 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 id="faq-title" className="display text-[clamp(2.6rem,5vw,4.6rem)]">
            <SplitText text="F.A.Q" />
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-5 text-muted max-w-xs leading-relaxed">Straight answers about shipping with Eagle.</p>
          </Reveal>
        </div>
        <ul className="border-t border-line">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <Reveal as="li" key={f.q} delay={i * 0.04} className="border-b border-line">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    className="group flex w-full items-center gap-6 py-6 text-left"
                  >
                    <span className="label text-muted w-8 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1 font-semibold text-lg group-hover:text-eagle transition-colors">{f.q}</span>
                    <span className={`faq-plus ${isOpen ? 'is-open' : ''}`} aria-hidden="true" />
                  </button>
                </h3>
                <div id={`faq-${i}`} className={`faq-body ${isOpen ? 'is-open' : ''}`}>
                  <div className="overflow-hidden">
                    <p className="pb-6 pl-14 pr-10 text-muted leading-relaxed max-w-2xl">{f.a}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
