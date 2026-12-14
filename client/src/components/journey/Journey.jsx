import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, ContainerLoad, TruckSide } from '../art/Art.jsx';
import Plane3D, { planeTailFrac } from './Plane3D.jsx';
import { AudiencesBody } from '../home/Audiences.jsx';
import Icon from '../art/Icon.jsx';
import { useScrollProgress } from '../../hooks/useScrollProgress.js';
import { services, values, whyChoose } from '../../content/company.js';
import {
  BOOM, PIVOT, ROAD, SEG, SHIP_K, TOTAL, TRUCK_MID, TRUCK_Y, TS_SIDE, TS_TOP,
  clamp01, inOut, inn, lerp, makeGeometry, overheadAt, pickupAt, seg, win,
} from './geometry.js';

const pickupSteps = [
  { n: '01', title: 'Pickup', text: 'A parcel, a document or a full consignment.' },
  { n: '02', title: 'Careful handling', text: 'Every shipment treated with care.' },
  { n: '03', title: 'On its way', text: 'Moving through trusted delivery networks.' },
];

const SHIP_COLORS = ['#1f43a8', '#d9542b', '#e8eaed', '#2f7d4f', '#f2b200', '#3b6fd8', '#c2185b', '#e53935', '#26a0da'];

function readSize() {
  if (typeof window === 'undefined') return { W: 1440, H: 900 };
  return { W: document.documentElement.clientWidth, H: window.innerHeight };
}

// One continuous, scroll-driven take. A single camera follows one truck from the
// quay, along the road, onto a ship and out over the ocean.
export default function Journey() {
  const [size, setSize] = useState(readSize);
  const g = useMemo(() => makeGeometry(size.W, size.H), [size]);
  const [step, setStep] = useState(0);
  const [planeOn, setPlaneOn] = useState(false);
  const planeApi = useRef(null);
  const lastP = useRef(0);
  const r = useRef({}); // element refs by name
  const el = (name) => (node) => {
    r.current[name] = node;
  };
  const dims = useRef({ wordW: 1000, wordH: 200, dist: 0 });

  useEffect(() => {
    let t = 0;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => setSize(readSize()), 120);
    };
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // measure text-driven sizes after layout and fonts
  useEffect(() => {
    const measure = () => {
      const { word, track } = r.current;
      if (word) {
        dims.current.wordW = word.scrollWidth;
        dims.current.wordH = word.offsetHeight;
      }
      if (track) dims.current.dist = Math.max(0, track.scrollWidth - size.W + 24);
      update(lastP.current);
    };
    measure();
    document.fonts?.ready.then(measure);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g]);

  function update(p) {
    lastP.current = p;
    const R = r.current;
    const { W, H } = g;
    const x = p * TOTAL;
    const last = lastWrite.current;
    const set = (name, prop, value) => {
      const n = R[name];
      const k = `${name}.${prop}`;
      if (!n || last.get(k) === value) return;
      last.set(k, value);
      n.style[prop] = value;
    };
    const attr = (name, a, value) => {
      const n = R[name];
      const k = `${name}@${a}`;
      if (!n || last.get(k) === value) return;
      last.set(k, value);
      n.setAttribute(a, value);
    };
    const px = (v) => `${v.toFixed(1)}px`;

    // ---------------- side view: pickup → pan → services → tilt ----------------
    const tA = seg(x, SEG.pickup);
    const tB = seg(x, SEG.pan);
    const tC = seg(x, SEG.services);
    const tD = seg(x, SEG.tilt);
    const eB = inOut(tB);
    const eD = inOut(tD);
    const drive = 700 * inn(tB) + tC * 4480 + tD * 1400;
    const pk = pickupAt(tA, drive);
    const s = lerp(g.sA, g.sB, eB);
    const groundY = lerp(g.groundA, g.groundB, eB);
    const sxA = (W - 1600 * g.sA) / 2;
    const follow = lerp(g.truckX_A, g.truckX_B, eB) - (pk.tx + TRUCK_MID) * s;
    const sx = lerp(sxA, follow, eB);
    const sy = groundY - 540 * s;
    set('scene', 'transform', `translate3d(${px(sx)},${px(sy)},0) scale(${s.toFixed(4)})`);
    attr('boom', 'transform', `rotate(${(-pk.a).toFixed(2)} ${PIVOT.x} ${PIVOT.y})`);
    attr('ram', 'x2', (PIVOT.x + 150 * Math.cos(pk.rad)).toFixed(1));
    attr('ram', 'y2', (PIVOT.y - 150 * Math.sin(pk.rad)).toFixed(1));
    set('spreader', 'transform', `translate3d(${px(pk.tip.x)},${px(pk.tip.y)},0)`);
    set('box', 'transform', `translate3d(${px(pk.box.x)},${px(pk.box.y)},0) scale(${TS_SIDE})`);
    set('truck', 'transform', `translate3d(${px(pk.tx)},${px(TRUCK_Y)},0) scale(${TS_SIDE})`);
    if (x < SEG.tilt[1]) R.truck?.style.setProperty('--spin', `${((pk.tx / (17 * TS_SIDE)) * 57.3).toFixed(0)}deg`);
    if (pk.step !== stepRef.current) {
      stepRef.current = pk.step;
      setStep(pk.step);
    }

    // ground band → road band
    const bandTop = lerp(groundY, H * 0.5 - g.roadW0 / 2, eD);
    const bandBottom = lerp(H, H * 0.5 + g.roadW0 / 2, eD);
    const bandOn = x >= SEG.tilt[1] ? '0' : '1';
    set('band', 'transform', `translate3d(0,${px(bandTop)},0)`);
    set('band', 'opacity', bandOn);
    set('bandCover', 'transform', `translate3d(0,${px(bandBottom)},0)`);
    set('bandCover', 'opacity', bandOn);
    set('bandLines', 'opacity', (x >= SEG.tilt[1] ? 0 : eD).toFixed(3));
    if (eD > 0 && eD < 1) set('bandDash', 'transform', `translate3d(${px(-((drive * s * 0.6) % (76 * g.z0)))},0,0)`);

    // side gpu-layer flattens away as the camera swings overhead
    const truckCy = groundY - 102 * s;
    set('side', 'transformOrigin', `${g.truckX_B}px ${truckCy}px`);
    set('side', 'transform', `translateY(${((H * 0.5 - truckCy) * eD).toFixed(1)}px) scaleY(${(1 - 0.8 * eD).toFixed(3)})`);
    set('side', 'opacity', clamp01(1 - eD * 1.5).toFixed(3));

    // ---------------- overhead: curve → road → ship → ocean ----------------
    const o = overheadAt(g, Math.max(x, SEG.curve[0]));
    set('overhead', 'opacity', x >= SEG.tilt[0] ? '1' : '0');
    set('topWrap', 'opacity', x >= SEG.tilt[0] ? clamp01((eD - 0.25) / 0.6).toFixed(3) : '0');
    if (x >= SEG.tilt[0]) {
      attr('cam', 'transform', `translate(${Math.round(o.b.x)} ${Math.round(o.b.y)}) scale(${o.z.toFixed(4)})`);
      attr('roadG', 'opacity', x >= SEG.tilt[1] ? '1' : '0');
      attr('lanes', 'stroke-dashoffset', (-o.s * 0.15).toFixed(0));
      const X = o.b.x + o.z * o.p.x;
      const Y = o.b.y + o.z * o.p.y;
      const flat = lerp(0.3, 1, eD);
      set('topWrap', 'transform', `translate3d(${px(X)},${px(Y)},0) scale(1,${flat.toFixed(3)}) translate3d(${px(-X)},${px(-Y)},0)`);
      set('topTruck', 'transform', `translate3d(${px(X)},${px(Y)},0) rotate(${(o.p.a - 90).toFixed(2)}deg) scale(${(o.z * TS_TOP).toFixed(4)}) translate3d(-30px,-131px,0)`);
      const dropped = o.tG > 0.985;
      attr('topBox', 'opacity', dropped ? '0' : '1');
      attr('slot', 'opacity', dropped ? '1' : '0');
      attr('cab', 'opacity', clamp01(1 - (o.tG - 0.72) / 0.22).toFixed(2));
      attr('lights', 'opacity', clamp01(1 - (o.tG - 0.6) / 0.3).toFixed(2));
      const shipX = o.b.x + o.z * (g.cx - 70 * SHIP_K);
      const shipY = o.b.y + o.z * (g.shipTop + o.sail);
      set('ship', 'transform', `translate3d(${px(shipX)},${px(shipY)},0) scale(${(o.z * SHIP_K).toFixed(4)})`);
      set('wake', 'opacity', clamp01(o.tH * 2).toFixed(3));
      set('wake', 'transform', `scaleY(${Math.min(1, (26 + o.sail) / SHIP_K / 900).toFixed(4)})`);
    }

    const oceanTop = o.z * g.Yend + o.b.y;
    set('ocean', 'transform', `translate3d(0,${Math.min(H + 2, Math.max(-H, oceanTop)).toFixed(1)}px,0)`);
    set('oceanTex', 'transform', `translate3d(0,${(-o.sail * 0.35 * o.z).toFixed(1)}px,0) scale(${Math.max(0.5, o.z / g.z1).toFixed(3)})`);

    // ---------------- sky ----------------
    const tI = seg(x, SEG.sky);
    set('clouds', 'opacity', clamp01((x - SEG.ocean[0] - 1.6) / 1.4).toFixed(3));
    set('clouds', 'transform', `translateY(${lerp(H * 0.5, -H * 0.6, seg(x, [SEG.ocean[0] + 1.4, SEG.sky[1]])).toFixed(1)}px)`);
    set('skyTint', 'opacity', (clamp01(tI * 1.8) * 0.9).toFixed(3));
    if (x > SEG.curve[0] && !planeOnRef.current) {
      planeOnRef.current = true;
      setPlaneOn(true);
    }
    const planeT = clamp01((tI - 0.05) / 0.85);
    planeApi.current?.set(planeT);
    // the next page arrives behind the plane, left to right
    const tail = x >= SEG.sky[0] ? planeTailFrac(planeT) * 100 : -10;
    const tailPx = Math.min(W + 2, Math.max(0, (tail / 100) * W));
    set('white', 'transform', `translate3d(${px(tailPx - W - 2)},0,0)`);
    set('whiteInner', 'transform', `translate3d(${px(W + 2 - tailPx)},0,0)`);
    set('whiteEdge', 'transform', `translate3d(${px(tailPx - 2)},0,0)`);
    set('whiteEdge', 'opacity', tail > 0 && tail < 104 ? '1' : '0');
    // once the page is fully across, hide everything underneath so no edge bleeds through
    const covered = tail > 104 ? 'hidden' : 'visible';
    ['ocean', 'overhead', 'topWrap', 'clouds', 'skyTint', 'side', 'band', 'bandCover', 'planeWrap'].forEach((n) => set(n, 'visibility', covered));

    // ---------------- overlays ----------------
    set('ovPickup', 'opacity', win(x, -1, SEG.pan[0] + 0.5, 0.4).toFixed(3));
    const wordT = seg(x, [SEG.pan[0] + 0.3, SEG.tilt[0] + 0.2]);
    set('word', 'opacity', win(x, SEG.pan[0] + 0.3, SEG.tilt[0] + 0.4, 0.4).toFixed(3));
    set('word', 'transform', `translate3d(${lerp(W * 0.3, -dims.current.wordW - W * 0.05, wordT).toFixed(1)}px, ${(groundY - dims.current.wordH * 0.92).toFixed(1)}px,0)`);
    set('cards', 'opacity', win(x, SEG.pan[0] + 0.5, SEG.tilt[0] + 0.35, 0.35).toFixed(3));
    set('cards', 'transform', `translate3d(0,${px(groundY)},0)`);
    const shift = dims.current.dist * inOut(seg(x, [SEG.services[0] + 0.55, SEG.services[1] - 0.15]));
    set('track', 'transform', `translate3d(${px(-shift)},0,0)`);
    R.svcIntro?.style.setProperty('--f', seg(x, [SEG.pan[0] + 0.55, SEG.services[0] + 0.45]).toFixed(3));
    for (let i = 0; i < services.length; i++) {
      const card = R[`svc${i}`];
      if (!card) continue;
      const left = card.offsetLeft - shift;
      card.style.setProperty('--c', clamp01((W * 0.95 - left) / (W * 0.38)).toFixed(3));
    }
    set('ovRoad', 'opacity', win(x, SEG.curve[0] + 0.6, SEG.curve[1] - 0.05, 0.35).toFixed(3));
    set('ovReliable', 'opacity', win(x, SEG.reliable[0] + 0.55, SEG.port[0] + 0.5, 0.4).toFixed(3));
    // reveal items one by one with class toggles (no per-frame style work on text)
    R.ovReliable?.style.setProperty('--f', seg(x, [SEG.reliable[0] + 0.5, SEG.reliable[1] - 0.3]).toFixed(3));
    set('ovValues', 'opacity', win(x, SEG.ocean[0] + 0.7, SEG.ocean[1] + 0.15, 0.4).toFixed(3));
    R.ovValues?.style.setProperty('--f', seg(x, [SEG.ocean[0] + 0.7, SEG.ocean[1] - 0.2]).toFixed(3));
    set('ovSky', 'opacity', win(x, SEG.ocean[1] + 0.15, SEG.sky[0] + 0.75, 0.3).toFixed(3));
  }

  const stepRef = useRef(0);
  const lastWrite = useRef(new Map());
  const planeOnRef = useRef(false);
  const sectionRef = useScrollProgress((p) => update(p));

  const at = (screens) => `${screens * 100}svh`;

  return (
    <section ref={sectionRef} className="journey relative z-10 bg-white" style={{ height: `${(TOTAL + 1) * 100}svh` }} aria-label="The journey of a shipment">
      {/* anchors for the menu */}
      <span id="pickup" className="absolute left-0" style={{ top: at(0) }} />
      <span id="services" className="absolute left-0" style={{ top: at(SEG.services[0]) }} />
      <span id="why-us" className="absolute left-0" style={{ top: at(SEG.reliable[0]) }} />
      <span id="values" className="absolute left-0" style={{ top: at(SEG.ocean[0] + 0.8) }} />

      <div className="sticky top-0 h-svh overflow-hidden bg-white">
        {/* ocean (moves with the overhead camera) */}
        <div ref={el('ocean')} className="absolute inset-x-0 top-0 overflow-hidden bg-ocean will-change-transform" style={{ height: `${g.H * 2}px` }} aria-hidden="true">
          <div ref={el('oceanTex')} className="ocean-tex absolute -inset-[60%] will-change-transform" />
        </div>

        {/* overhead world: SVG road under a camera, ship and truck as GPU layers */}
        <div ref={el('overhead')} className="absolute inset-0" style={{ opacity: 0 }} aria-hidden="true">
          <svg viewBox={`0 0 ${g.W} ${g.H}`} className="absolute inset-0 h-full w-full">
            <g ref={el('cam')}>
              <g ref={el('roadG')} opacity="0">
                <path d={g.road} fill="none" stroke="#131416" strokeWidth={ROAD} />
                <path d={g.road} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth={ROAD - 22} />
                <path d={g.road} fill="none" stroke="#131416" strokeWidth={ROAD - 26} />
                <path ref={el('lanes')} d={g.road} fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="3" strokeDasharray="42 34" />
              </g>
            </g>
          </svg>
          <div ref={el('ship')} className="gpu-layer" style={{ width: 140, height: 772 }}>
            <div ref={el('wake')} className="absolute origin-bottom" style={{ left: -300, top: -920, width: 760, height: 920, opacity: 0 }}>
              <svg viewBox="-300 -920 760 920" width="760" height="920" className="block">
                <defs>
                  <linearGradient id="wakeGrad" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0" stopColor="#fff" stopOpacity=".75" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M14 8 L-260 -900 L-200 -900 L22 12 Z" fill="url(#wakeGrad)" />
                <path d="M126 8 L400 -900 L340 -900 L118 12 Z" fill="url(#wakeGrad)" />
                <rect x="18" y="-500" width="104" height="510" fill="url(#wakeGrad)" opacity=".3" />
              </svg>
            </div>
            <svg viewBox="0 0 140 772" width="140" height="772" className="relative block overflow-visible">
              <ShipDeck slotRef={el('slot')} />
            </svg>
          </div>
        </div>

        {/* ground band that becomes the road (only ever moved, never resized) */}
        <div ref={el('band')} className="gpu-layer inset-x-0 bg-[#131416]" style={{ height: g.H * 1.1 }} aria-hidden="true" />
        <div ref={el('bandCover')} className="gpu-layer inset-x-0 bg-white" style={{ height: g.H, transform: `translate3d(0,${g.H}px,0)` }} aria-hidden="true" />
        <div
          ref={el('bandLines')}
          className="absolute inset-x-0 overflow-hidden"
          style={{ top: g.H * 0.5 - g.roadW0 / 2, height: g.roadW0, opacity: 0 }}
          aria-hidden="true"
        >
          <div className="absolute inset-x-0 top-[6.5%] h-[1.2%] bg-white/20" />
          <div className="absolute inset-x-0 bottom-[6.5%] h-[1.2%] bg-white/20" />
          <div
            ref={el('bandDash')}
            className="absolute -inset-x-[200px] top-1/2 will-change-transform"
            style={{
              height: `${3 * g.z0}px`,
              marginTop: `${-1.5 * g.z0}px`,
              backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,.5) 0 55%, transparent 55% 100%)',
              backgroundSize: `${76 * g.z0}px 100%`,
            }}
          />
        </div>

        {/* overhead truck sits above the band so it shows during the tilt */}
        <div ref={el('topWrap')} className="gpu-layer inset-0" style={{ opacity: 0 }}>
          <div ref={el('topTruck')} className="gpu-layer" style={{ width: 60, height: 262 }}>
            <svg viewBox="-30 0 120 420" width="120" height="420" className="absolute block overflow-visible" style={{ left: -30, top: 0 }}>
              <TopTruck boxRef={el('topBox')} cabRef={el('cab')} lightsRef={el('lights')} />
            </svg>
          </div>
        </div>

        {/* "OUR SERVICES" behind the truck */}
        <p ref={el('word')} className="display gpu-layer whitespace-nowrap text-[clamp(7rem,24vw,22rem)] leading-[0.76] text-[#e7e9ec] select-none" style={{ opacity: 0 }} aria-hidden="true">
          Our Services
        </p>

        {/* side-view scene: each moving part is its own GPU gpu-layer */}
        <div ref={el('side')} className="absolute inset-0" aria-hidden="true">
          <div ref={el('scene')} className="gpu-layer" style={{ width: 1600, height: 540 }}>
            <svg viewBox="0 0 1600 540" width="1600" height="540" className="absolute inset-0 overflow-visible">
              <g opacity="0.35">
                <Container x={1180} y={407} w={200} h={133} fill="#9aa3ad" />
                <Container x={1385} y={407} w={200} h={133} fill="#b9c0c8" />
                <Container x={1280} y={272} w={200} h={133} fill="#c9ced4" />
              </g>
            </svg>
            <svg viewBox="0 0 1600 540" width="1600" height="540" className="absolute inset-0 overflow-visible">
              <Stacker ramRef={el('ram')} boomRef={el('boom')} />
            </svg>
            <div ref={el('truck')} className="gpu-layer" style={{ width: 600, height: 150, transform: `translate3d(1850px,${TRUCK_Y}px,0) scale(${TS_SIDE})` }}>
              <svg viewBox="0 0 600 150" width="600" height="150" className="block overflow-visible">
                <TruckSide asGroup loaded={false} />
              </svg>
            </div>
            <div ref={el('box')} className="gpu-layer" style={{ width: 600, height: 150 }}>
              <svg viewBox="0 0 600 150" width="600" height="150" className="block overflow-visible">
                <ContainerLoad />
              </svg>
            </div>
            <div ref={el('spreader')} className="gpu-layer" style={{ width: 1, height: 1 }}>
              <svg viewBox="-310 -2 620 32" width="620" height="32" className="absolute block" style={{ left: -310, top: -2 }}>
                <rect x="-6" y="0" width="12" height="14" fill="#1c1f24" />
                <rect x={-300} y="12" width="600" height="14" fill="#f2b200" />
                <g stroke="#1c1f24" strokeWidth="5">
                  {Array.from({ length: 15 }, (_, i) => -280 + i * 40).map((v) => (
                    <line key={v} x1={v} y1="13" x2={v + 12} y2="25" />
                  ))}
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* sky: clouds, tint, plane, white-out */}
        <div ref={el('clouds')} className="pointer-events-none absolute inset-0" style={{ opacity: 0 }} aria-hidden="true">
          <div className="sky-cloud left-[-20%] top-[10%] h-[70%] w-[80%]" />
          <div className="sky-cloud right-[-25%] top-[40%] h-[80%] w-[85%]" />
          <div className="sky-cloud left-[10%] top-[80%] h-[70%] w-[90%]" />
          <div className="sky-cloud right-[0%] top-[120%] h-[60%] w-[70%]" />
        </div>
        <div ref={el('skyTint')} className="pointer-events-none absolute inset-0 sky-tint" style={{ opacity: 0 }} aria-hidden="true" />
        <div ref={el('planeWrap')} className="pointer-events-none absolute inset-0 z-30">
          <Plane3D apiRef={planeApi} active={planeOn} className="h-full w-full" />
        </div>

        {/* ---------- text overlays ---------- */}
        <div ref={el('ovPickup')} className="absolute inset-x-0 top-0 z-10 px-5 sm:px-8 lg:px-[6vw] pt-[13svh] grid gap-6 md:grid-cols-[1fr_auto] md:items-start">
          <div>
            <p className="label text-muted">Chapter 01 — The pickup</p>
            <h2 className="display mt-4 text-[clamp(1.8rem,3.6vw,3.4rem)]">
              <span className="block text-ghost">Every shipment</span>
              <span className="block">matters.</span>
            </h2>
          </div>
          <ol className="grid gap-3 md:w-[340px]" aria-label="How a shipment starts">
            {pickupSteps.map((st, i) => (
              <li key={st.n} className={`step-card ${i === step ? 'is-active' : ''}`}>
                <p className="label">
                  {st.n} — {st.title}
                </p>
                <p className="step-text mt-1 text-sm text-muted leading-relaxed">{st.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div ref={el('cards')} className="gpu-layer inset-x-0 z-10 overflow-hidden text-white" style={{ opacity: 0, height: g.H - g.groundB }}>
          <div ref={el('track')} className="absolute inset-y-0 left-0 flex items-stretch will-change-transform">
            <div ref={el('svcIntro')} className="svc-intro shrink-0 w-screen flex items-center pl-5 sm:pl-8 md:pl-[40vw] pr-8">
              <div>
                <p className="label text-white/45">Chapter 02 — Our services</p>
                <h2 className="display mt-5 text-[clamp(1.9rem,min(4.2vw,7.5svh),5rem)] leading-[1.02]">
                  <span className="sweep sweep-light block w-fit" style={{ '--i': 0 }}>Every shipment.</span>
                  <span className="sweep sweep-light block w-fit" style={{ '--i': 1 }}>Every border.</span>
                  <span className="sweep sweep-light-dim block w-fit" style={{ '--i': 2 }}>One trusted partner.</span>
                </h2>
              </div>
            </div>
            {services.map((sv, i) => (
              <article
                key={sv.title}
                ref={(node) => {
                  r.current[`svc${i}`] = node;
                }}
                className="svc-card shrink-0 w-[80vw] sm:w-[46vw] lg:w-[30vw] border-l border-white/12 px-8 lg:px-[3vw] flex flex-col justify-center"
              >
                <Icon name={sv.icon} className="svc-icon h-11 w-11 text-white" />
                <h3 className="svc-title sweep sweep-light display mt-8 w-fit text-[clamp(1.3rem,1.5vw,1.9rem)] leading-[1.08]">{sv.title}</h3>
                <p className="svc-text sweep sweep-light-muted mt-4 max-w-[26rem] text-[clamp(1rem,1.05vw,1.25rem)] leading-snug">{sv.text}</p>
              </article>
            ))}
            <div className="shrink-0 w-[8vw]" />
          </div>
          <div className="absolute inset-x-0 bottom-[7%] flex justify-center">
            <Link to="/track" className="label pointer-events-auto rounded-full border border-white/25 px-7 py-4 text-white hover:bg-white hover:text-black transition-colors">
              Track a shipment
            </Link>
          </div>
        </div>

        <div ref={el('ovRoad')} className="absolute z-10 left-[34vw] right-4 md:right-auto md:left-8 lg:left-[6vw] bottom-[8svh] md:max-w-[38rem]" style={{ opacity: 0 }}>
          <p className="label text-muted">Chapter 03 — On the road</p>
          <h2 className="display mt-3 text-[clamp(1.6rem,3.4vw,3.2rem)]">
            <span className="block text-ghost">Simpler. Faster.</span>
            <span className="block">More reliable.</span>
          </h2>
        </div>

        <div ref={el('ovReliable')} className="absolute inset-0 z-10 pointer-events-none" style={{ opacity: 0 }}>
          <div className="absolute left-5 sm:left-8 lg:left-[6vw] top-[14svh] w-[min(30vw,26rem)] hidden md:block">
            <p className="label text-muted">Chapter 04 — Why Eagle</p>
            <h2 className="display mt-4 text-[clamp(2rem,4vw,4.2rem)]">
              <span className="block text-ghost">Reliability</span>
              <span className="block">at every stage</span>
            </h2>
          </div>
          <ol className="absolute right-4 sm:right-8 lg:right-[5vw] top-[10svh] bottom-[5svh] w-[58vw] md:w-[min(37vw,34rem)] flex flex-col justify-center gap-3 md:gap-4">
            <li className="md:hidden">
              <p className="label text-muted">Chapter 04 — Why Eagle</p>
            </li>
            {whyChoose.points.map((pt, i) => (
              <li key={pt.title} className="reliable-item" style={{ '--i': i }}>
                <div className="flex items-baseline gap-3">
                  <span className="label text-[#e0640a]">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="display sweep text-base md:text-[1.45rem] leading-tight">{pt.title}</h3>
                </div>
                <p className="sweep sweep-muted mt-1 pl-8 text-sm md:text-[1.1rem] leading-snug">{pt.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div ref={el('ovValues')} className="absolute inset-0 z-10 text-white pointer-events-none" style={{ opacity: 0 }}>
          <p className="label absolute left-5 sm:left-8 lg:left-[6vw] top-[12svh] text-white/60">Chapter 05 — Our core values</p>
          <div className="absolute inset-x-4 sm:inset-x-8 lg:inset-x-[6vw] top-[19svh] bottom-[8svh] grid grid-cols-[1fr_22vw_1fr] md:grid-cols-[1fr_minmax(180px,24vw)_1fr] gap-2">
            {[values.slice(0, 3), null, values.slice(3)].map((col, ci) =>
              col ? (
                <div key={ci} className={`flex flex-col justify-between ${ci === 2 ? 'items-end text-right' : ''}`}>
                  {col.map((v, j) => {
                    const i = ci === 0 ? j : j + 3;
                    return (
                      <div key={v.title} className="value-item max-w-[19rem]" style={{ '--i': i }}>
                        <Icon name={v.icon} className={`h-6 w-6 md:h-8 md:w-8 text-white ${ci === 2 ? 'ml-auto' : ''}`} />
                        <h3 className="display sweep sweep-light mt-2 text-sm md:text-2xl leading-tight">{v.title}</h3>
                        <p className="sweep sweep-light-muted mt-2 hidden md:block text-sm leading-relaxed">{v.text}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div key="gap" />
              ),
            )}
          </div>
        </div>

        <div ref={el('ovSky')} className="absolute z-10 left-5 sm:left-8 lg:left-[6vw] bottom-[10svh] max-w-xl text-white" style={{ opacity: 0 }}>
          <p className="label text-white/70">Chapter 06 — Global connections</p>
          <h2 className="display mt-3 text-[clamp(2rem,5vw,4.8rem)]">
            <span className="block">Beyond</span>
            <span className="block text-white/60">borders</span>
          </h2>
          <p className="mt-3 max-w-sm text-white/80 leading-relaxed">
            Connecting people, businesses and opportunities across the world.
          </p>
        </div>

        {/* next page, wiped in behind the plane */}
        <div ref={el('white')} className="pointer-events-none gpu-layer inset-0 z-20 overflow-hidden" style={{ transform: 'translate3d(-110%,0,0)' }} aria-hidden="true">
          <div ref={el('whiteInner')} className="gpu-layer inset-0 bg-white" style={{ transform: 'translate3d(110%,0,0)' }}>
            <AudiencesBody clone />
          </div>
        </div>
        <div ref={el('whiteEdge')} className="pointer-events-none gpu-layer inset-y-0 z-20 w-28 bg-gradient-to-r from-white to-white/0" style={{ opacity: 0 }} aria-hidden="true" />
      </div>
    </section>
  );
}

function Stacker({ ramRef, boomRef }) {
  return (
    <>
      <line ref={ramRef} x1="380" y1="482" x2="450" y2="400" stroke="#4b5563" strokeWidth="16" strokeLinecap="round" />
      <g ref={boomRef}>
        <rect x={PIVOT.x - 46} y={PIVOT.y - 18} width={BOOM + 60} height="36" rx="6" fill="#1c1f24" />
        <rect x={PIVOT.x + 30} y={PIVOT.y - 11} width={BOOM - 60} height="6" fill="#f2b200" />
        <text x={PIVOT.x + 70} y={PIVOT.y + 12} fontFamily="IBM Plex Mono, monospace" fontSize="15" fill="#9aa3ad">
          EAGLE LIFT 45T
        </text>
        <rect x={PIVOT.x + BOOM - 18} y={PIVOT.y - 22} width="34" height="44" rx="4" fill="#2a2e34" />
      </g>
      <rect x="30" y="418" width="96" height="92" rx="10" fill="#c48f00" />
      <rect x="60" y="452" width="420" height="58" rx="12" fill="#f2b200" />
      <path d="M330 452 V372 Q330 360 342 360 H412 Q424 360 424 372 V452 Z" fill="#f2b200" />
      <rect x="342" y="372" width="70" height="60" rx="4" fill="#9fb3c8" />
      <rect x="342" y="372" width="70" height="8" fill="#1c1f24" opacity=".45" />
      <rect x="60" y="494" width="420" height="10" fill="#c48f00" />
      <text x="160" y="488" fontFamily="Archivo, sans-serif" fontWeight="800" fontSize="22" fill="#1c1f24" style={{ fontStretch: '125%' }}>
        EAGLE
      </text>
      <circle cx={PIVOT.x} cy={PIVOT.y} r="16" fill="#1c1f24" />
      {[130, 400].map((c) => (
        <g key={c}>
          <circle cx={c} cy="505" r="35" fill="#15171a" />
          <circle cx={c} cy="505" r="17" fill="#8e969f" />
          <circle cx={c} cy="505" r="6" fill="#15171a" />
        </g>
      ))}
    </>
  );
}

// Overhead truck (faces down the page). The container and cab can be faded separately.
function TopTruck({ boxRef, cabRef, lightsRef }) {
  const ribs = [];
  for (let y = 10; y < 188; y += 8) ribs.push(<line key={y} x1="10" y1={y} x2="50" y2={y} />);
  return (
    <>
      <g ref={lightsRef}>
        <path d="M14 256 L-30 420 L90 420 L46 256 Z" fill="url(#beam)" opacity=".55" />
        <defs>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff3c4" stopOpacity=".9" />
            <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
          </linearGradient>
        </defs>
      </g>
      <g ref={boxRef}>
        <rect x="6" y="2" width="48" height="190" rx="2" fill="#e3e6ea" />
        <g stroke="rgba(0,0,0,.14)" strokeWidth="2">{ribs}</g>
        <rect x="6" y="2" width="48" height="190" rx="2" fill="none" stroke="rgba(0,0,0,.3)" strokeWidth="2" />
        <rect x="24" y="60" width="12" height="70" fill="#1f43a8" opacity=".85" />
      </g>
      <g ref={cabRef}>
        <rect x="27" y="192" width="6" height="8" fill="#22262b" />
        <rect x="7" y="200" width="46" height="56" rx="6" fill="#1c1f24" />
        <rect x="11" y="238" width="38" height="14" rx="3" fill="#9fb3c8" />
        <rect x="3" y="226" width="4" height="8" rx="1" fill="#1c1f24" />
        <rect x="53" y="226" width="4" height="8" rx="1" fill="#1c1f24" />
      </g>
    </>
  );
}

// Overhead container ship, stern at the top, bow pointing down the page.
// Column 2 of the first bay is left empty for the truck's container.
function ShipDeck({ slotRef }) {
  const boxes = [];
  let n = 3;
  for (let b = 0; b < 7; b++) {
    const y = 30 + b * 84;
    for (let c = 0; c < 5; c++) {
      const x = 16 + c * 22;
      if (b === 0 && c === 2) continue;
      n = (n * 5 + 7 + b + c) % SHIP_COLORS.length;
      boxes.push(
        <g key={`${b}-${c}`}>
          <rect x={x} y={y} width="20" height="78" fill={SHIP_COLORS[n]} />
          <rect x={x} y={y} width="20" height="78" fill="url(#ribs)" />
        </g>,
      );
    }
    boxes.push(<rect key={`h${b}`} x="12" y={y + 78} width="116" height="6" fill="#1b2a45" />);
  }
  return (
    <>
      <defs>
        <pattern id="ribs" width="20" height="4" patternUnits="userSpaceOnUse">
          <rect width="20" height="1.2" fill="rgba(0,0,0,.18)" />
        </pattern>
      </defs>
      <path d="M8 22 Q8 2 28 2 H112 Q132 2 132 22 L132 600 C132 690 98 745 70 772 C42 745 8 690 8 600 Z" fill="#24508f" />
      <path d="M8 22 Q8 2 28 2 H112 Q132 2 132 22 L132 600 C132 690 98 745 70 772 C42 745 8 690 8 600 Z" fill="none" stroke="#163563" strokeWidth="3" />
      <rect x="12" y="24" width="116" height="6" fill="#1b2a45" />
      {boxes}
      <g ref={slotRef} opacity="0">
        <rect x="60" y="30" width="20" height="78" fill="#e3e6ea" />
        <rect x="60" y="30" width="20" height="78" fill="url(#ribs)" />
        <rect x="67" y="49" width="5" height="29" fill="#1f43a8" opacity=".85" />
      </g>
      <rect x="20" y="628" width="100" height="44" rx="4" fill="#f4f5f7" />
      <rect x="28" y="636" width="84" height="9" fill="#9fb3c8" />
      <circle cx="70" cy="700" r="6" fill="#163563" />
    </>
  );
}
