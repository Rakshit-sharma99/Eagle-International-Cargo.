// Precomputes the dotted-map data used by the globe, intro and footer maps.
// Run after changing spacing:  node scripts/build-geo.mjs
// Output: public/geo/*.bin — Int16 pairs of [lon*100, lat*100].
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const topo = require('world-atlas/land-110m.json');
const land = feature(topo, topo.objects.land);
const geoms = land.type === 'FeatureCollection' ? land.features.map((f) => f.geometry) : [land.geometry];
const polys = [];
for (const g of geoms) {
  for (const rings of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
    let [minX, maxX, minY, maxY] = [180, -180, 90, -90];
    for (const [x, y] of rings[0]) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    polys.push({ rings, minX, maxX, minY, maxY });
  }
}
const inRing = (x, y, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const isLand = (lon, lat) =>
  polys.some((p) => lon >= p.minX && lon <= p.maxX && lat >= p.minY && lat <= p.maxY && inRing(lon, lat, p.rings[0]) && !p.rings.slice(1).some((r) => inRing(lon, lat, r)));

const write = (name, pts) => {
  const a = new Int16Array(pts.length * 2);
  pts.forEach(([lon, lat], i) => {
    a[i * 2] = Math.round(lon * 100);
    a[i * 2 + 1] = Math.round(lat * 100);
  });
  fs.writeFileSync(`public/geo/${name}.bin`, Buffer.from(a.buffer));
  console.log(name, pts.length, 'dots', a.byteLength, 'bytes');
};

// globe: golden-spiral sampling (even spacing, no pole rings)
const golden = Math.PI * (3 - Math.sqrt(5));
const N = 30000;
const sphere = [];
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2;
  const lat = (Math.asin(y) * 180) / Math.PI;
  if (lat < -56 || lat > 80) continue;
  let lon = ((i * golden * 180) / Math.PI) % 360;
  if (lon > 180) lon -= 360;
  if (isLand(lon, lat)) sphere.push([lon, lat]);
}
write('globe', sphere);

// flat maps: regular grids
for (const step of [1.8, 2.2]) {
  const flat = [];
  for (let lat = -56; lat <= 80; lat += step) for (let lon = -180; lon < 180; lon += step) if (isLand(lon, lat)) flat.push([lon, lat]);
  write(`flat-${step}`, flat);
}
