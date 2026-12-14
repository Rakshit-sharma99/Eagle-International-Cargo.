import { Link } from 'react-router-dom';
import { Magnetic, Reveal, ScrubText, SplitText, Sweep } from '../../motion/Motion.jsx';
import { about, mission, vision } from '../../content/company.js';

const reach = [
  { big: 'Domestic', small: 'Parcel and document delivery across India' },
  { big: 'International', small: 'Courier, cargo and air freight to destinations abroad' },
  { big: 'Import & Export', small: 'Shipping coordination for businesses in trade' },
  { big: 'E-commerce', small: 'Delivery support for sellers and small businesses' },
];

export default function About({ headingLevel = 'h2' }) {
  const Heading = headingLevel;
  return (
    <section id="about" className="relative bg-white" aria-labelledby="about-title">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] pt-36 pb-28 grid gap-16 lg:grid-cols-2 lg:gap-24">
        <div className="lg:sticky lg:top-[18svh] self-start">
          <Reveal>
            <p className="label text-muted">About us</p>
          </Reveal>
          <Heading id="about-title" className="display mt-6 text-[clamp(2.2rem,4.6vw,4.8rem)]">
            <SplitText as="span" className="block text-ghost" text="Logistics is more than" />
            <SplitText as="span" className="block" text="moving packages." delay={0.2} />
          </Heading>
          <Reveal delay={0.2} className="mt-10 max-w-md">
            <p className="text-muted leading-relaxed">{about.belief}</p>
          </Reveal>
          <Reveal delay={0.3} className="mt-8">
            <Magnetic>
              <Link to="/vision-mission" className="label inline-block rounded-full border border-ink px-5 py-3 hover:bg-ink hover:text-white transition-colors">
                Our vision &amp; mission
              </Link>
            </Magnetic>
          </Reveal>
        </div>

        <div>
          <ScrubText text={about.lead} className="text-2xl sm:text-[2rem] leading-snug font-semibold tracking-tight" />

          <p className="label mt-20 text-muted border-t border-line pt-4">Where we can take your shipment</p>
          <ul>
            {reach.map((r, i) => (
              <li key={r.big} className="border-b border-line py-8 sm:py-10">
                <Reveal>
                  <p className="label text-eagle">{String(i + 1).padStart(2, '0')}</p>
                  <Sweep as="p" className="display mt-3 text-[clamp(2rem,4vw,4.4rem)] leading-[0.9] break-words">{r.big}</Sweep>
                  <p className="mt-3 text-muted">{r.small}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function VisionMission() {
  return (
    <section id="vision" className="bg-paper" aria-label="Vision and mission">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] py-24 grid gap-16 lg:grid-cols-2 lg:gap-24">
        <div>
          <Reveal>
            <p className="label text-muted">Our vision</p>
          </Reveal>
          <h3 className="display mt-6 text-[clamp(1.6rem,2.7vw,2.7rem)]">
            <SplitText text={vision.title} />
          </h3>
          <Reveal delay={0.1} className="mt-8 max-w-xl">
            <p className="text-muted leading-relaxed">{vision.body[0]}</p>
          </Reveal>
        </div>
        <div>
          <Reveal>
            <p className="label text-muted">Our mission</p>
          </Reveal>
          <h3 className="display mt-6 text-[clamp(1.6rem,2.7vw,2.7rem)]">
            <SplitText text={mission.title} />
          </h3>
          <ol className="mt-8 border-t border-line">
            {mission.points.map((t, i) => (
              <Reveal as="li" key={t} delay={i * 0.06} className="group flex gap-6 border-b border-line py-5">
                <span className="label text-eagle pt-1">{String(i + 1).padStart(2, '0')}</span>
                <span className="leading-relaxed transition-transform duration-500 group-hover:translate-x-2">{t}</span>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
