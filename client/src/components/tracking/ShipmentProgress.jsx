// Mirrors the carrier's own progress bar (e.g. M5C: Information Received → At Hub →
// In Transit → Out for Delivery → Delivered). Only shown when the carrier provides it.
// Phones show the bar plus one line ("Step 2 of 5: At Hub"); wider screens label every step.
const STATE_TEXT = { done: 'completed', current: 'current step', pending: 'not reached yet' };

export default function ShipmentProgress({ steps }) {
  if (!steps?.length) return null;
  const currentIndex = steps.findIndex((s) => s.state === 'current');
  return (
    <div className="mt-7">
      <ol
        aria-label="Shipment progress"
        className="grid gap-x-1.5 sm:gap-x-2"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((s) => (
          <li key={s.label} aria-current={s.state === 'current' ? 'step' : undefined}>
            <div
              className={`h-1.5 rounded-full ${s.state === 'done' ? 'bg-ink' : s.state === 'current' ? 'bg-[#ff7a1a]' : 'bg-line'}`}
            />
            <p
              className={`hidden sm:block mt-2 text-sm leading-tight ${
                s.state === 'pending' ? 'text-muted' : 'font-semibold text-ink'
              }`}
            >
              {s.label}
            </p>
            <span className="sr-only sm:hidden">
              {s.label}, {STATE_TEXT[s.state]}
            </span>
          </li>
        ))}
      </ol>
      {currentIndex >= 0 && (
        <p className="sm:hidden mt-2 text-sm" aria-hidden="true">
          <span className="text-muted">
            Step {currentIndex + 1} of {steps.length}:
          </span>{' '}
          <span className="font-semibold">{steps[currentIndex].label}</span>
        </p>
      )}
    </div>
  );
}
