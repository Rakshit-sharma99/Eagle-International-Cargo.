export default function TrackingTimeline({ events }) {
  if (!events?.length) return null;
  return (
    <section aria-labelledby="journey-heading" className="bg-white border border-line rounded-3xl px-5 sm:px-8 py-7">
      <h2 id="journey-heading" className="display text-xl sm:text-2xl">
        Shipment journey
      </h2>
      <p className="mt-1 text-sm text-muted">Latest update first</p>

      <ol className="mt-6">
        {events.map((e, i) => {
          const latest = i === 0;
          const last = i === events.length - 1;
          const when = [e.date, e.time].filter(Boolean);
          return (
            <li key={i} className="grid grid-cols-[1.25rem_1fr] sm:grid-cols-[8.5rem_1.25rem_1fr] gap-x-4">
              <div className="hidden sm:block pt-0.5 text-right">
                {e.date && <p className="text-sm font-semibold">{e.date}</p>}
                {e.time && <p className="text-sm text-muted">{e.time}</p>}
              </div>

              <div className="relative flex justify-center" aria-hidden="true">
                {!last && <span className="absolute top-5 bottom-0 w-0.5 bg-line" />}
                <span
                  className={`relative mt-1 h-4 w-4 rounded-full border-2 ${latest ? 'bg-[#ff7a1a] border-[#ff7a1a] shadow-[0_0_12px_#ff7a1a]' : 'bg-sheet border-line'}`}
                />
              </div>

              <div className={`pb-7 ${last ? 'pb-0' : ''}`}>
                <div className={latest ? 'rounded-2xl bg-[#ff7a1a]/10 -ml-3 px-3 py-2 -mt-1.5' : ''}>
                  {latest && <p className="label text-[#c4500a] mb-1">Latest</p>}
                  <p className={`font-semibold leading-snug ${latest ? 'text-lg' : ''}`}>{e.activity || e.status?.label || 'Update'}</p>
                  {e.location && <p className="text-sm text-muted mt-0.5">{e.location}</p>}
                  {when.length > 0 && <p className="sm:hidden text-sm text-muted">{when.join(', ')}</p>}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
