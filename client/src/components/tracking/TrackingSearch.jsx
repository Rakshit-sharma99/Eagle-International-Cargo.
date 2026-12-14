import { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCarriers } from '../../hooks/useCarriers.js';
import { AWB_PATTERN, cleanAwb } from '../../utils/format.js';
import { RingLight } from '../../motion/Motion.jsx';

// The AWB search: one big pill-shaped field with the button inside it, and the
// carrier choice as a row of chips underneath.
export default function TrackingSearch({ initialAwb = '', initialCarrier = '', size = 'hero', autoFocus = false, tone = 'light' }) {
  const navigate = useNavigate();
  const carriers = useCarriers();
  const id = useId();
  const [awb, setAwb] = useState(initialAwb);
  const [carrier, setCarrier] = useState(initialCarrier);
  const [error, setError] = useState('');

  useEffect(() => setAwb(initialAwb), [initialAwb]);
  useEffect(() => setCarrier(initialCarrier), [initialCarrier]);

  function submit(e) {
    e.preventDefault();
    const value = cleanAwb(awb);
    if (!AWB_PATTERN.test(value)) {
      setError('Enter the AWB number from your receipt: letters and digits only, 4 to 30 characters.');
      return;
    }
    setError('');
    const params = new URLSearchParams({ awb: value });
    if (carrier) params.set('carrier', carrier);
    navigate(`/track?${params}`);
  }

  const hero = size === 'hero';
  const dark = tone === 'dark';
  const chips = [{ id: '', name: 'Booked with Eagle / not sure' }, ...carriers];

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <label htmlFor={`${id}-awb`} className={`label block mb-3 ${dark ? 'text-white/60' : 'text-muted'}`}>
        AWB or consignment number
      </label>
      <RingLight className={`rounded-full ${error ? 'ring-error' : ''}`}>
      <div
        className={`track-field group relative flex items-center gap-2 rounded-full pl-6 pr-2 ${
          dark ? 'bg-[#0b0c10]' : 'bg-white'
        }`}
      >
        <svg viewBox="0 0 24 24" className={`h-6 w-6 shrink-0 ${dark ? 'text-white/50' : 'text-ink/40'}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
          <path d="M3 7.5 12 12l9-4.5M12 12v9" />
        </svg>
        <input
          id={`${id}-awb`}
          value={awb}
          onChange={(e) => setAwb(e.target.value)}
          autoFocus={autoFocus}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck="false"
          enterKeyHint="search"
          placeholder="e.g. 44872002"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`display w-0 min-w-0 flex-1 bg-transparent tracking-wide outline-none placeholder:font-extrabold ${
            dark ? 'text-white placeholder:text-white/20' : 'text-ink placeholder:text-ink/15'
          } ${hero ? 'py-4 sm:py-5 text-2xl sm:text-4xl' : 'py-3 text-xl sm:text-2xl'}`}
        />
        <button
          type="submit"
          className={`track-btn inline-flex shrink-0 items-center gap-2 rounded-full font-bold transition-colors ${
            dark ? 'bg-white text-black hover:bg-[#ff7a1a] hover:text-white' : 'bg-ink text-white hover:bg-eagle'
          } ${hero ? 'px-5 sm:px-8 py-3.5 sm:py-4' : 'px-5 py-3'}`}
        >
          <span className="hidden sm:inline">Track</span>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 12h15M13 6l6 6-6 6" />
          </svg>
          <span className="sr-only sm:hidden">Track shipment</span>
        </button>
      </div>
      </RingLight>
      {error && (
        <p id={`${id}-error`} role="alert" className={`mt-3 pl-6 text-sm font-semibold ${dark ? 'text-[#ff9b8f]' : 'text-alert'}`}>
          {error}
        </p>
      )}
      {carriers.length > 0 && (
        <fieldset className="mt-4">
          <legend className={`label mb-2 ${dark ? 'text-white/50' : 'text-muted'}`}>Carrier</legend>
          <div className="flex flex-wrap gap-2">
            {chips.map((c) => {
              const on = carrier === c.id;
              return (
                <label
                  key={c.id || 'auto'}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-signal ${
                    on
                      ? dark
                        ? 'border-white bg-white text-black'
                        : 'border-ink bg-ink text-white'
                      : dark
                        ? 'border-white/20 text-white/75 hover:border-white/60'
                        : 'border-ink/15 text-ink/75 hover:border-ink/50'
                  }`}
                >
                  <input type="radio" name={`${id}-carrier`} value={c.id} checked={on} onChange={() => setCarrier(c.id)} className="sr-only" />
                  {c.name}
                  {c.mode === 'live' && (
                    <>
                      <span className={`ml-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle ${on ? 'bg-[#ff7a1a]' : 'bg-ok'}`} aria-hidden="true" />
                      <span className="sr-only">, live tracking</span>
                    </>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
    </form>
  );
}
