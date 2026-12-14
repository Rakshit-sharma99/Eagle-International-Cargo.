import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/art/Icon.jsx';
import { Reveal, SplitText } from '../motion/Motion.jsx';
import { hasContact, site } from '../config/site.js';

// Shows whatever contact details are filled in config/site.js.
export default function ContactPage() {
  useEffect(() => {
    document.title = `Contact us | ${site.name}`;
  }, []);

  const cards = [
    site.phone && { label: 'Call us', value: site.phone, href: `tel:${site.phone.replace(/\s/g, '')}` },
    site.whatsapp && { label: 'WhatsApp', value: 'Message us on WhatsApp', href: `https://wa.me/${site.whatsapp}`, external: true },
    site.email && { label: 'Email', value: site.email, href: `mailto:${site.email}` },
    site.address && { label: 'Visit us', value: site.address, extra: site.hours },
  ].filter(Boolean);

  return (
    <section className="bg-white min-h-[80svh]" aria-labelledby="contact-title">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-[6vw] pt-36 pb-28">
        <p className="label text-muted">Contact us</p>
        <h1 id="contact-title" className="display mt-5 text-[clamp(2.4rem,5.6vw,5.6rem)]">
          <SplitText as="span" className="block text-ghost" text="Ready to ship?" />
          <SplitText as="span" className="block" text="Let’s talk." delay={0.12} />
        </h1>
        <Reveal delay={0.15}>
          <p className="mt-6 max-w-lg text-lg text-muted leading-relaxed">
            Questions about a booking, a delivery or shipping options – reach the Eagle team directly.
          </p>
        </Reveal>

        {hasContact ? (
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c, i) => (
              <Reveal as="li" key={c.label} delay={i * 0.06} className="rounded-3xl border border-line p-7 hover:border-ink transition-colors">
                <p className="label text-muted">{c.label}</p>
                {c.href ? (
                  <a
                    href={c.href}
                    {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="mt-3 block text-xl font-bold break-words hover:text-[#ff7a1a]"
                  >
                    {c.value}
                  </a>
                ) : (
                  <p className="mt-3 text-xl font-bold">{c.value}</p>
                )}
                {c.extra && <p className="mt-1 text-sm text-muted">{c.extra}</p>}
              </Reveal>
            ))}
          </ul>
        ) : (
          <Reveal className="mt-14 max-w-xl rounded-3xl border border-line bg-paper p-8">
            <p className="font-semibold">Contact details are being added.</p>
            <p className="mt-2 text-muted">Meanwhile, you can check the status of a shipment with its AWB number.</p>
          </Reveal>
        )}

        <Reveal delay={0.2} className="mt-14">
          <Link to="/track" className="label inline-flex items-center gap-2 rounded-full bg-ink px-6 py-4 text-white hover:bg-[#ff7a1a] transition-colors">
            Track a shipment <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
