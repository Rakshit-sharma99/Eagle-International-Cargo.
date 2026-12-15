import { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AWB_PATTERN, cleanAwb } from '../../utils/format.js';
import { RingLight } from '../../motion/Motion.jsx';

// The AWB search: one big pill-shaped field with the button inside it. No
// carrier choice: the server works out which courier the number belongs to.
export default function TrackingSearch({ initialAwb = '', size = 'hero', autoFocus = false, tone = 'light' }) {
  const navigate = useNavigate();
  const id = useId();
  const [awb, setAwb] = useState(initialAwb);
  const [error, setError] = useState('');

  useEffect(() => setAwb(initialAwb), [initialAwb]);

  function submit(e) {
    e.preventDefault();
    const value = cleanAwb(awb);
    if (!AWB_PATTERN.test(value)) {
      setError('Enter the AWB number from your receipt: letters and digits only, 4 to 30 characters.');
      return;
    }
    setError('');
    navigate(`/track?${new URLSearchParams({ awb: value })}`);
  }

  const hero = size === 'hero';
  const dark = tone === 'dark';

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <label htmlFor={`${id}-awb`} className={`label block mb-3 ${dark ? 'text-white/60' : 'text-muted'}`}>
        AWB or consignment number
      </label>
      <RingLight className={`rounded-full ${dark ? '' : 'neon'} ${error ? 'ring-error' : ''}`}>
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
    </form>
  );
}
