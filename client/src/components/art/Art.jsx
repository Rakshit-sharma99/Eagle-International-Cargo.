// Hand-drawn SVG illustrations for the home page. Moving parts read the CSS
// variable --p (scroll progress 0..1) from the nearest scroll section.

const CONTAINER_COLORS = ['#1f43a8', '#d9542b', '#e8eaed', '#2f7d4f', '#f2b200', '#3b6fd8', '#c2185b', '#7a8590'];

function Ribs({ x, y, w, h, step = 9, color = 'rgba(0,0,0,.14)', vertical = true }) {
  const lines = [];
  if (vertical) {
    for (let i = x + step; i < x + w - 2; i += step) lines.push(<line key={i} x1={i} y1={y + 3} x2={i} y2={y + h - 3} />);
  } else {
    for (let i = y + step; i < y + h - 2; i += step) lines.push(<line key={i} x1={x + 3} y1={i} x2={x + w - 3} y2={i} />);
  }
  return (
    <g stroke={color} strokeWidth="2">
      {lines}
    </g>
  );
}

export function Container({ x, y, w, h, fill, label }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="2" fill={fill} />
      <Ribs x={x} y={y} w={w} h={h} />
      <rect x={x} y={y} width={w} height={h} rx="2" fill="none" stroke="rgba(0,0,0,.35)" strokeWidth="2" />
      <rect x={x} y={y} width="6" height={h} fill="rgba(0,0,0,.18)" />
      <rect x={x + w - 6} y={y} width="6" height={h} fill="rgba(0,0,0,.18)" />
      {label && (
        <text x={x + 16} y={y + 22} fontFamily="IBM Plex Mono, monospace" fontSize="12" fontWeight="600" fill="rgba(255,255,255,.85)">
          {label}
        </text>
      )}
    </g>
  );
}

function Wheel({ cx, cy, r }) {
  return (
    <g className="wheel" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle cx={cx} cy={cy} r={r} fill="#15171a" />
      <circle cx={cx} cy={cy} r={r * 0.55} fill="#8e969f" />
      <circle cx={cx} cy={cy} r={r * 0.18} fill="#15171a" />
      {[0, 60, 120].map((a) => (
        <line
          key={a}
          x1={cx - r * 0.5}
          y1={cy}
          x2={cx + r * 0.5}
          y2={cy}
          stroke="#15171a"
          strokeWidth="2.5"
          transform={`rotate(${a} ${cx} ${cy})`}
        />
      ))}
    </g>
  );
}

// Side view, facing right. Wheels spin with scroll via the .wheel class.
export function TruckSide({ className = '', loaded = true, asGroup = false, style }) {
  const parts = (
    <>
      {loaded && <TruckLoad />}
      <TruckChassis />
    </>
  );
  if (asGroup) return <g className={className} style={style}>{parts}</g>;
  return (
    <svg viewBox="0 0 600 150" className={className} style={style} role="img" aria-label="Eagle container truck">
      {parts}
    </svg>
  );
}

function TruckLoad() {
  return (
    <>
      <Container x={8} y={8} w={410} h={92} fill="#dfe2e6" />
      <text x="40" y="66" fontFamily="Archivo, sans-serif" fontSize="30" fontWeight="800" fill="#1f43a8" style={{ fontStretch: '125%' }}>
        EAGLE
      </text>
      <text x="40" y="84" fontFamily="IBM Plex Mono, monospace" fontSize="11" fill="#4b5563">
        INTERNATIONAL &amp; CARGO
      </text>
    </>
  );
}

// Trailer chassis and cab (no container), facing right.
function TruckChassis() {
  return (
    <>
      <rect x="4" y="100" width="440" height="10" fill="#22262b" />
      <rect x="170" y="110" width="110" height="10" fill="#3a3f46" />
      <Wheel cx={52} cy={124} r={17} />
      <Wheel cx={92} cy={124} r={17} />
      <Wheel cx={132} cy={124} r={17} />
      {/* cab */}
      <path d="M446 108 V30 Q446 18 458 18 H540 Q556 18 560 34 L572 82 Q576 96 576 108 Z" fill="#1c1f24" />
      <path d="M520 30 H542 Q550 30 553 40 L562 72 H520 Z" fill="#9fb3c8" />
      <rect x="460" y="30" width="48" height="40" rx="3" fill="#2a2e34" />
      <rect x="446" y="86" width="130" height="6" fill="#1f43a8" />
      <rect x="566" y="92" width="14" height="14" rx="2" fill="#f2b200" />
      <rect x="470" y="100" width="40" height="14" rx="3" fill="#3a3f46" />
      <Wheel cx={478} cy={124} r={17} />
      <Wheel cx={548} cy={124} r={17} />
    </>
  );
}

// Loose 40ft container in the same scale as TruckSide's load.
export function ContainerLoad() {
  return <TruckLoad />;
}

// Reach stacker lifting a container next to a stack. The boom angle follows --p.
export function ReachStacker({ className = '' }) {
  return (
    <svg viewBox="0 0 900 330" className={className} role="img" aria-label="Reach stacker lifting a shipping container">
      {/* container stack */}
      <Container x={560} y={233} w={150} h={76} fill="#1f43a8" label="EAG 204118" />
      <Container x={714} y={233} w={150} h={76} fill="#d9542b" label="EAG 310442" />
      <Container x={560} y={155} w={150} h={76} fill="#e8eaed" />

      {/* boom (rotates around the pivot) */}
      <g className="boom" style={{ transformOrigin: '110px 232px' }}>
        <rect x="96" y="222" width="330" height="22" rx="4" fill="#1c1f24" />
        <rect x="110" y="226" width="300" height="4" fill="#1f43a8" />
        <text x="190" y="240" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#9aa3ad">
          EAGLE LIFT 45T
        </text>
        {/* load stays level: counter-rotate at the boom tip */}
        <g className="boom-load" style={{ transformOrigin: '420px 233px' }}>
          <rect x="414" y="238" width="10" height="16" fill="#1c1f24" />
          <rect x="350" y="252" width="140" height="10" fill="#f2b200" />
          <g stroke="#1c1f24" strokeWidth="4">
            {[358, 378, 398, 418, 438, 458, 478].map((x) => (
              <line key={x} x1={x} y1="253" x2={x + 8} y2="261" />
            ))}
          </g>
          <Container x={345} y={262} w={150} h={76} fill="#c8ccd2" label="EAG 118207" />
        </g>
      </g>
      {/* hydraulic arm */}
      <g className="boom-ram" style={{ transformOrigin: '192px 282px' }}>
        <rect x="186" y="200" width="12" height="82" rx="3" fill="#4b5563" />
      </g>

      {/* body */}
      <rect x="34" y="232" width="236" height="44" rx="8" fill="#1f6f8b" />
      <rect x="18" y="218" width="64" height="58" rx="6" fill="#165266" />
      <path d="M150 232 V176 Q150 168 158 168 H206 Q214 168 214 176 V232 Z" fill="#1f6f8b" />
      <rect x="160" y="178" width="44" height="44" rx="3" fill="#9fb3c8" />
      <rect x="160" y="178" width="44" height="6" fill="#1c1f24" opacity=".5" />
      <rect x="34" y="262" width="236" height="6" fill="#165266" />
      <Wheel cx={86} cy={284} r={28} />
      <Wheel cx={228} cy={284} r={28} />
    </svg>
  );
}

// Top-down truck facing down the page.
export function TruckTop({ className = '', ...rest }) {
  const ribs = [];
  for (let y = 10; y < 188; y += 8) ribs.push(<line key={y} x1="10" y1={y} x2="50" y2={y} />);
  return (
    <svg viewBox="0 0 60 262" className={className} aria-hidden="true" {...rest}>
      <rect x="6" y="2" width="48" height="190" rx="2" fill="#e3e6ea" />
      <g stroke="rgba(0,0,0,.14)" strokeWidth="2">{ribs}</g>
      <rect x="6" y="2" width="48" height="190" rx="2" fill="none" stroke="rgba(0,0,0,.3)" strokeWidth="2" />
      <rect x="24" y="60" width="12" height="70" fill="#1f43a8" opacity=".85" />
      <rect x="27" y="192" width="6" height="8" fill="#22262b" />
      <rect x="7" y="200" width="46" height="56" rx="6" fill="#1c1f24" />
      <rect x="11" y="238" width="38" height="14" rx="3" fill="#9fb3c8" />
      <rect x="3" y="226" width="4" height="8" rx="1" fill="#1c1f24" />
      <rect x="53" y="226" width="4" height="8" rx="1" fill="#1c1f24" />
    </svg>
  );
}

// Top-down container ship heading up the page.
export function ShipTop({ className = '' }) {
  const bays = [];
  let n = 0;
  for (let y = 150; y < 560; y += 46) {
    for (let c = 0; c < 5; c++) {
      n = (n * 7 + 3 + c * 5 + y) % CONTAINER_COLORS.length;
      bays.push(<rect key={`${y}-${c}`} x={24 + c * 19} y={y} width="17" height="40" fill={CONTAINER_COLORS[n]} />);
    }
    bays.push(<rect key={`b${y}`} x="20" y={y + 41} width="100" height="4" fill="#20324f" />);
  }
  return (
    <svg viewBox="0 0 140 700" className={className} aria-hidden="true">
      <path d="M70 0 C118 44 130 96 130 150 L130 656 Q130 698 96 698 L44 698 Q10 698 10 656 L10 150 C10 96 22 44 70 0 Z" fill="#26344d" />
      <path d="M70 14 C110 52 120 98 120 146 L20 146 C20 98 30 52 70 14 Z" fill="#33445f" />
      <circle cx="70" cy="90" r="6" fill="#6b7a90" />
      {bays}
      <rect x="22" y="590" width="96" height="58" rx="4" fill="#f4f5f7" />
      <rect x="30" y="600" width="80" height="10" fill="#9fb3c8" />
      <rect x="56" y="656" width="28" height="24" rx="3" fill="#d9542b" />
    </svg>
  );
}

// Top-down passenger/cargo plane flying up the page (nose at top).
export function PlaneTop({ className = '' }) {
  return (
    <svg viewBox="0 0 400 420" className={className} aria-hidden="true">
      {/* wings */}
      <path d="M200 150 L392 238 Q398 246 390 250 L214 226 Z" fill="#eef0f3" />
      <path d="M200 150 L8 238 Q2 246 10 250 L186 226 Z" fill="#e4e7eb" />
      <path d="M360 224 L392 238 Q398 246 390 250 L368 247 Z" fill="#1f43a8" />
      <path d="M40 224 L8 238 Q2 246 10 250 L32 247 Z" fill="#1f43a8" />
      {/* engines */}
      <rect x="262" y="190" width="18" height="44" rx="8" fill="#c9ced6" />
      <rect x="120" y="190" width="18" height="44" rx="8" fill="#c9ced6" />
      {/* tailplane */}
      <path d="M200 340 L280 382 Q284 390 276 391 L206 380 Z" fill="#e4e7eb" />
      <path d="M200 340 L120 382 Q116 390 124 391 L194 380 Z" fill="#dde1e6" />
      {/* fuselage */}
      <path d="M200 6 C218 6 226 40 226 80 L226 360 Q226 404 200 414 Q174 404 174 360 L174 80 C174 40 182 6 200 6 Z" fill="#f7f8fa" />
      <path d="M200 6 C218 6 226 40 226 80 L226 360 Q226 404 200 414 Z" fill="#000" opacity=".06" />
      <path d="M192 26 Q200 18 208 26 L206 36 H194 Z" fill="#1c2330" />
      <rect x="196" y="330" width="8" height="84" rx="3" fill="#1f43a8" />
    </svg>
  );
}
