import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import About from '../components/home/About.jsx';
import Icon from '../components/art/Icon.jsx';
import { Reveal, SplitText } from '../motion/Motion.jsx';
import { values } from '../content/company.js';
import { site } from '../config/site.js';

export default function AboutPage() {
  useEffect(() => {
    document.title = `About us | ${site.name}`;
  }, []);
  return (
    <>
      <About headingLevel="h1" />
      <section className="bg-paper border-t border-line" aria-labelledby="values-title">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] py-24">
          <p className="label text-muted">What guides us</p>
          <h2 id="values-title" className="display mt-5 text-[clamp(2rem,4vw,3.8rem)]">
            <SplitText text="Our core values" />
          </h2>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (
              <Reveal as="li" key={v.title} delay={(i % 3) * 0.06} className="rounded-3xl border border-line bg-white p-7">
                <Icon name={v.icon} className="h-8 w-8 text-[#ff7a1a]" />
                <h3 className="display mt-5 text-xl">{v.title}</h3>
                <p className="mt-2 text-muted leading-relaxed">{v.text}</p>
              </Reveal>
            ))}
          </ul>
          <div className="mt-14 flex flex-wrap gap-3">
            <Link to="/vision-mission" className="label rounded-full bg-ink px-6 py-3.5 text-white hover:bg-[#ff7a1a] transition-colors">
              Our vision &amp; mission
            </Link>
            <Link to="/contact" className="label rounded-full border border-ink/20 px-6 py-3.5 hover:border-ink transition-colors">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
