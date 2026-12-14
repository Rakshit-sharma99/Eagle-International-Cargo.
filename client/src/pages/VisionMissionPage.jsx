import { useEffect } from 'react';
import { VisionMission } from '../components/home/About.jsx';
import { SplitText } from '../motion/Motion.jsx';
import { site } from '../config/site.js';

export default function VisionMissionPage() {
  useEffect(() => {
    document.title = `Our vision & mission | ${site.name}`;
  }, []);
  return (
    <>
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] pt-36 pb-10">
          <p className="label text-muted">Eagle International &amp; Cargo</p>
          <h1 className="display mt-5 text-[clamp(2.4rem,5.6vw,5.6rem)]">
            <SplitText as="span" className="block text-ghost" text="Our vision" />
            <SplitText as="span" className="block" text="& mission" delay={0.12} />
          </h1>
        </div>
      </section>
      <VisionMission />
    </>
  );
}
