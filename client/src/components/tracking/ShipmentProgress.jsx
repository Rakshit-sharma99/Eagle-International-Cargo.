// Mirrors the carrier's own progress bar (e.g. M5C: Information Received → At Hub →
// In Transit → Out for Delivery → Delivered) as icon stops on a line that fills
// up to the current step. Only shown when the carrier provides it.
const STATE_TEXT = { done: 'completed', current: 'current step', pending: 'not reached yet' };

const ICONS = {
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  hub: <><path d="M3 10 12 4l9 6v10H3z" /><path d="M7 20v-6h10v6M7 17h10" /></>,
  plane: <path d="M10.5 21 13 14l5.5 1.5c1 .3 2-.4 2-1.4 0-.7-.5-1.3-1.1-1.5L13 10.5 11.5 3H9.5l.5 7-5-1.5L3.5 6H2l1 4.5L2 15h1.5L5 12.5l5 .5-1.5 8z" />,
  truck: <><path d="M2 6h11v10H2zM13 9h4l4 4v3h-8z" /><circle cx="6" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
  home: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10M10 20v-5h4v5" /></>,
  check: <path d="m5 12 5 5 9-10" />,
};

function iconFor(label) {
  const l = label.toLowerCase();
  if (/deliver(ed|y)$|^delivered/.test(l) && !/out for/.test(l)) return 'home';
  if (/out for|dispatch/.test(l)) return 'truck';
  if (/transit|flight|depart/.test(l)) return 'plane';
  if (/hub|facility|warehouse|arriv/.test(l)) return 'hub';
  return 'info';
}

export default function ShipmentProgress({ steps }) {
  if (!steps?.length) return null;
  const currentIndex = steps.findIndex((s) => s.state === 'current');
  const reached = currentIndex >= 0 ? currentIndex : steps.filter((s) => s.state === 'done').length - 1;
  const fill = steps.length > 1 ? Math.max(0, reached) / (steps.length - 1) : 1;

  return (
    <div className="journey mt-8" style={{ '--n': steps.length, '--fill': fill }}>
      <ol aria-label="Shipment progress" className="relative grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        <span className="journey-track" aria-hidden="true" />
        <span className="journey-fill" aria-hidden="true" />
        {steps.map((s, i) => (
          <li key={s.label} aria-current={s.state === 'current' ? 'step' : undefined} className="relative flex flex-col items-center text-center" style={{ '--i': i }}>
            <span className={`journey-dot is-${s.state}`} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {ICONS[s.state === 'done' ? 'check' : iconFor(s.label)]}
              </svg>
            </span>
            <span
              className={`mt-3 px-1 text-[0.68rem] leading-tight sm:text-sm ${
                s.state === 'current' ? 'font-bold text-[#e8590c]' : s.state === 'done' ? 'font-semibold text-ink' : 'text-muted'
              } ${s.state === 'current' ? '' : 'max-sm:sr-only'}`}
            >
              {s.label}
            </span>
            <span className="sr-only">, {STATE_TEXT[s.state]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
