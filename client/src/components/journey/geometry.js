// Geometry and timeline for the one-take journey: pickup → services → road →
// reliability → ship → sky. Everything is driven by a single scroll value.

// Timeline, measured in "screens" of scrolling.
export const SEG = {
  pickup: [0, 2.6], // reach stacker loads the truck
  pan: [2.6, 3.6], // camera drops, ground becomes the services band
  services: [3.6, 6.8], // truck drives, service cards slide past
  tilt: [6.8, 7.8], // camera swings overhead, band becomes the road
  curve: [7.8, 10.0], // zoom out, truck takes the bend
  reliable: [10.0, 13.4], // truck drives down the road
  port: [13.4, 15.0], // road meets the ship, container drops into its slot
  ocean: [15.0, 17.6], // camera pulls back over the ship
  sky: [17.6, 18.7], // clouds roll in, a plane crosses in one sweep
};
export const TOTAL = 18.7;

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (x, [a, b]) => clamp01((x - a) / (b - a));
export const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const out = (t) => 1 - Math.pow(1 - t, 3);
export const inn = (t) => t * t;
// Opacity window: fades in over [a, a+f], out over [b-f, b] (in screens).
export const win = (x, a, b, f = 0.3) => Math.min(clamp01((x - a) / f), clamp01((b - x) / f));

// ---- Pickup scene (side view, scene units; ground at y = 540) ----
export const PIVOT = { x: 300, y: 430 };
export const BOOM = 531;
export const TS_SIDE = 1.45; // side truck scale inside the scene
export const TRUCK_Y = 540 - 141 * TS_SIDE;
export const TRUCK_STOP = 511;
export const TRUCK_MID = 300 * TS_SIDE; // truck centre, from its left edge
const A_GROUND = 5.3;
const A_LIFT = 28;
const A_LOAD = 11.8;
const A_RELEASE = 19;

export function pickupAt(t, drive) {
  let a;
  if (t < 0.3) a = A_GROUND + (A_LIFT - A_GROUND) * inOut(seg(t, [0.04, 0.3]));
  else if (t < 0.55) a = A_LIFT;
  else if (t < 0.74) a = A_LIFT + (A_LOAD - A_LIFT) * inOut(seg(t, [0.55, 0.74]));
  else a = A_LOAD + (A_RELEASE - A_LOAD) * inOut(seg(t, [0.74, 0.86]));
  const tx = t < 0.55 ? lerp(1850, TRUCK_STOP, out(seg(t, [0.22, 0.55]))) : TRUCK_STOP + drive;
  const rad = (a * Math.PI) / 180;
  const tip = { x: PIVOT.x + BOOM * Math.cos(rad), y: PIVOT.y - BOOM * Math.sin(rad) };
  const onTruck = t >= 0.74;
  const box = onTruck ? { x: tx, y: TRUCK_Y } : { x: tip.x - 213 * TS_SIDE, y: tip.y + 26 - 8 * TS_SIDE };
  return { a, rad, tip, tx, box, step: t < 0.42 ? 0 : t < 0.8 ? 1 : 2 };
}

// ---- Everything that depends on the viewport ----
export const TS_TOP = 0.95; // top-view truck scale in world units
export const TOP_LEN = 262 * TS_TOP;
export const ROAD = 170; // road width in world units
export const SHIP_K = 2.28; // ship scale: one ship column = one truck container

export function makeGeometry(W, H) {
  const mobile = W < 768;
  const sA = Math.min(W / 1600, (0.56 * H) / 540);
  const sB = Math.min(sA * 0.9, ((mobile ? 0.9 : 0.58) * W) / 870);
  const groundA = H * 0.9;
  const groundB = H * (mobile ? 0.4 : 0.42);
  const truckX_A = (W - 1600 * sA) / 2 + (TRUCK_STOP + TRUCK_MID) * sA; // truck centre on screen in pickup
  const truckX_B = W * (mobile ? 0.5 : 0.36);
  const sideLen = 870 * sB;

  // overhead road world
  const z0 = sideLen / TOP_LEN; // zoom at the moment we switch to the overhead view
  const roadW0 = ROAD * z0; // road width on screen at that moment
  const z1 = mobile ? 0.5 : 1; // zoom once the bend is in view
  const cx = (mobile ? W * 0.2 : W / 2) / z1; // vertical road x (world)
  const Y0 = ((mobile ? 0.24 : 0.3) * H) / z1; // horizontal road y (world)
  const R = mobile ? 200 : Math.min(0.22 * W, 280);
  const X0 = -9000;
  const hLen = cx - R - X0;
  const arcLen = (Math.PI * R) / 2;
  const sE0 = cx - R - (mobile ? 1.6 : 1.05) * (W / z1) - X0;
  const sE1 = hLen + arcLen + (0.16 * H) / z1;
  const sF1 = sE1 + (2.4 * H) / z1;
  const Yend = Y0 + R + (sF1 - hLen - arcLen) + (0.62 * H) / z1;
  const shipTop = Yend - 26;
  const slotCy = shipTop + 69 * SHIP_K;
  const anchorEnd = slotCy + (131 - 97) * TS_TOP; // truck anchor when its container sits in the slot
  const sG1 = hLen + arcLen + (anchorEnd - (Y0 + R));
  const shipCy = shipTop + 385 * SHIP_K;
  const zH = mobile ? 0.3 : 0.42;

  const g = {
    W, H, mobile, sA, sB, groundA, groundB, truckX_A, truckX_B, sideLen,
    z0, roadW0, z1, cx, Y0, R, X0, hLen, arcLen, sE0, sE1, sF1, Yend, shipTop, slotCy, sG1, shipCy, zH,
  };
  g.road = `M ${X0} ${Y0} L ${cx - R} ${Y0} A ${R} ${R} 0 0 1 ${cx} ${Y0 + R} L ${cx} ${Yend}`;
  const p0 = pointAt(g, sE0);
  g.b0 = { x: truckX_B - z0 * p0.x, y: H * 0.5 - z0 * p0.y };
  return g;
}

// Point and heading (deg, 0 = right, 90 = down) at distance s along the road.
export function pointAt(g, s) {
  if (s <= g.hLen) return { x: g.X0 + s, y: g.Y0, a: 0 };
  if (s <= g.hLen + g.arcLen) {
    const th = (s - g.hLen) / g.R;
    return { x: g.cx - g.R + g.R * Math.sin(th), y: g.Y0 + g.R - g.R * Math.cos(th), a: (th * 180) / Math.PI };
  }
  return { x: g.cx, y: g.Y0 + g.R + (s - g.hLen - g.arcLen), a: 90 };
}

// Camera + truck for the overhead part (tilt → sky). x is in screens.
export function overheadAt(g, x) {
  const tE = seg(x, SEG.curve);
  const tF = seg(x, SEG.reliable);
  const tG = seg(x, SEG.port);
  const tH = seg(x, SEG.ocean);

  let s;
  let z;
  let b;
  if (x < SEG.reliable[0]) {
    // zoom out while keeping the truck framed: its screen position glides from
    // where the tilt left it to where it sits once the bend is in view
    const e = inOut(tE);
    s = lerp(g.sE0, g.sE1, inOut(tE));
    z = lerp(g.z0, g.z1, e);
    const pt = pointAt(g, s);
    const end = pointAt(g, g.sE1);
    const scr = { x: lerp(g.truckX_B, g.z1 * end.x, e), y: lerp(g.H * 0.5, g.z1 * end.y, e) };
    b = { x: scr.x - z * pt.x, y: scr.y - z * pt.y };
  } else if (x < SEG.port[0]) {
    s = lerp(g.sE1, g.sF1, tF);
    z = g.z1;
    // camera eases the truck to ~42% down the screen, then follows it
    const yStart = g.z1 * pointAt(g, g.sE1).y;
    const yTruck = lerp(yStart, g.H * 0.42, inOut(clamp01(tF / 0.3)));
    b = { x: 0, y: yTruck - g.z1 * pointAt(g, s).y };
  } else {
    const fEnd = g.H * 0.42 - g.z1 * pointAt(g, g.sF1).y;
    const e = inOut(tG);
    s = lerp(g.sF1, g.sG1, out(tG));
    const bx1 = g.W / 2 - g.z1 * g.cx;
    const by1 = g.H * 0.45 - g.z1 * g.slotCy;
    z = g.z1;
    b = { x: lerp(0, bx1, e), y: lerp(fEnd, by1, e) };
    if (x >= SEG.ocean[0]) {
      // pull back from the slot to the whole ship
      const eh = inOut(tH);
      z = lerp(g.z1, g.zH, eh);
      const sail = tH * 520;
      const ax = g.cx;
      const ay = lerp(g.slotCy, g.shipCy, eh) + sail;
      const sy = lerp(g.H * 0.45, g.H * 0.5, eh);
      b = { x: g.W / 2 - z * ax, y: sy - z * ay };
    }
  }
  const p = pointAt(g, s);
  const sail = tH * 520;
  return { s, p, z, b, sail, tE, tF, tG, tH };
}
