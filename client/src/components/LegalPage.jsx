import { useEffect } from 'react';
import { site } from '../config/site.js';

export default function LegalPage({ title, updated, children }) {
  useEffect(() => {
    document.title = `${title} | ${site.name}`;
  }, [title]);
  return (
    <article className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
      <h1 className="condensed text-5xl sm:text-6xl font-extrabold leading-none tracking-tight">{title}</h1>
      <p className="mt-3 text-sm text-muted">Last updated {updated}</p>
      <div className="mt-10 space-y-8 leading-relaxed [&_h2]:semi-condensed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mb-2 [&_p]:text-ink/85 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ul]:text-ink/85">
        {children}
      </div>
    </article>
  );
}
