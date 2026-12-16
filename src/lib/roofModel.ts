// Turns a height raster plus roof planes into a compact 3D house model.
// Used on the server with Google Solar API data and in the browser for the example house,
// so both go through exactly the same geometry code. No Node or DOM APIs in here.
//
// Axes: x = metres east of the house, z = metres south of it, y = metres above ground.

export interface RoofSegment {
  x: number;
  z: number;
  /** Plane height at (x, z), in the same vertical datum as the raster. */
  height: number;
  pitch: number;
  /** Compass direction the plane faces, degrees clockwise from north. */
  azimuth: number;
  bbox?: { x0: number; z0: number; x1: number; z1: number };
}

export interface RoofPanel { x: number; y: number; z: number; azimuth: number; pitch: number; portrait: boolean; kwh: number }

/** Position, height and crown radius in metres, and the colour seen from above. */
export interface Tree { x: number; z: number; h: number; r: number; c: [number, number, number] }

export interface RoofModel {
  example: boolean;
  /** An example commercial building with a flat roof, rather than a house. */
  flat?: boolean;
  w: number;
  h: number;
  res: number;
  /** Roof heights in centimetres above ground, base64 little-endian Int16; -1 = no roof here. */
  heights: string;
  outline: [number, number][];
  /** Aerial photo covering the same square as the raster. */
  texture?: string;
  /** Neighbouring buildings (an n x n grid of heights in centimetres, base64 Int16, -1 = none) and trees. */
  around?: { n: number; cell: number; heights: string; trees: Tree[] };
  panels: RoofPanel[];
  panelW: number;
  panelH: number;
  panelWatts: number;
  /** Where the model sits on the globe: ellipsoid height of y = 0, and degrees from map-grid to true north. */
  geo?: { lat: number; lng: number; height: number; turn: number };
}

export interface Raster { w: number; h: number; res: number; heights: Float32Array; mask: Uint8Array }

const rad = (d: number) => (d * Math.PI) / 180;
export const DC_TO_AC = 0.86;

export function planeHeight(s: RoofSegment, x: number, z: number) {
  const a = rad(s.azimuth);
  // Distance travelled in the downhill direction; north is -z.
  const down = (x - s.x) * Math.sin(a) - (z - s.z) * Math.cos(a);
  return s.height - down * Math.tan(rad(s.pitch));
}

const cellX = (r: { w: number; res: number }, i: number) => (i + 0.5 - r.w / 2) * r.res;
const cellZ = (r: { h: number; res: number }, j: number) => (j + 0.5 - r.h / 2) * r.res;

/** Keep only the building at the centre; neighbours in the photo stay flat. */
function centreBuilding(r: Raster, near: [number, number][]) {
  const { w, h, mask } = r;
  const pts = near.length ? near : ([[0, 0]] as [number, number][]);
  const votes = new Map<number, number>();
  const comp = new Int32Array(w * h);
  const sizes: number[] = [0];
  const stack: number[] = [];
  for (let k = 0; k < comp.length; k++) {
    if (!mask[k] || comp[k]) continue;
    const id = sizes.length;
    let n = 0;
    stack.push(k);
    comp[k] = id;
    while (stack.length) {
      const c = stack.pop() as number;
      n++;
      const i = c % w;
      for (const d of [i > 0 ? -1 : 0, i < w - 1 ? 1 : 0, -w, w]) {
        const q = c + d;
        if (d && q >= 0 && q < comp.length && mask[q] && !comp[q]) {
          comp[q] = id;
          stack.push(q);
        }
      }
    }
    sizes.push(n);
  }
  for (const [x, z] of pts) {
    let best = 0;
    let bd = Infinity;
    for (let k = 0; k < comp.length; k++) {
      if (!comp[k] || sizes[comp[k]] * r.res * r.res < 12) continue;
      const d = (cellX(r, k % w) - x) ** 2 + (cellZ(r, Math.floor(k / w)) - z) ** 2;
      if (d < bd) {
        bd = d;
        best = comp[k];
      }
    }
    if (best) votes.set(best, (votes.get(best) ?? 0) + 1);
  }
  const id = [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
  const out = new Uint8Array(w * h);
  if (id) for (let k = 0; k < out.length; k++) out[k] = comp[k] === id ? 1 : 0;
  // Fill pinholes and shave single-cell whiskers.
  for (let pass = 0; pass < 2; pass++) {
    const prev = out.slice();
    for (let j = 1; j < h - 1; j++)
      for (let i = 1; i < w - 1; i++) {
        let n = 0;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) n += prev[(j + dj) * w + i + di];
        out[j * w + i] = n >= (prev[j * w + i] ? 4 : 6) ? 1 : 0;
      }
  }
  return out;
}

/** Which roof plane each cell belongs to, smoothed, then extended a little past the eaves. */
function labelPlanes(r: Raster, inside: Uint8Array, segs: RoofSegment[]) {
  const { w, h } = r;
  let lab = new Int16Array(w * h).fill(-1);
  for (let k = 0; k < lab.length; k++) {
    if (!inside[k]) continue;
    const x = cellX(r, k % w);
    const z = cellZ(r, Math.floor(k / w));
    let best = Infinity;
    segs.forEach((s, n) => {
      const b = s.bbox;
      const out = b && (x < b.x0 - 0.6 || x > b.x1 + 0.6 || z < b.z0 - 0.6 || z > b.z1 + 0.6);
      const cost = Math.abs(r.heights[k] - planeHeight(s, x, z)) + (out ? 0.4 : 0);
      if (cost < best) {
        best = cost;
        lab[k] = n;
      }
    });
  }
  const counts = new Uint8Array(Math.max(1, segs.length));
  for (let pass = 0; pass < 3; pass++) {
    const next = lab.slice();
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = j * w + i;
        if (lab[k] < 0) continue;
        counts.fill(0);
        let top = lab[k];
        for (let dj = -2; dj <= 2; dj++)
          for (let di = -2; di <= 2; di++) {
            const a = i + di;
            const b = j + dj;
            if (a < 0 || b < 0 || a >= w || b >= h) continue;
            const l = lab[b * w + a];
            if (l >= 0 && ++counts[l] > counts[top]) top = l;
          }
        next[k] = top;
      }
    lab = next;
  }
  return lab;
}

type Pt = [number, number];

function simplify(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
  let far = 0;
  let at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs((b[0] - a[0]) * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * (b[1] - a[1])) / len;
    if (d > far) {
      far = d;
      at = i;
    }
  }
  if (far <= tol) return [a, b];
  return [...simplify(pts.slice(0, at + 1), tol).slice(0, -1), ...simplify(pts.slice(at), tol)];
}

/** Outer footprint as a clean polygon instead of a staircase of cells. */
function footprint(r: Raster, inside: Uint8Array): Pt[] {
  const { w, h, res } = r;
  const at = (i: number, j: number) => i >= 0 && j >= 0 && i < w && j < h && inside[j * w + i] === 1;
  const next = new Map<string, Pt[]>();
  const add = (a: Pt, b: Pt) => {
    const k = a.join();
    next.set(k, [...(next.get(k) ?? []), b]);
  };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      if (!at(i, j)) continue;
      if (!at(i, j - 1)) add([i, j], [i + 1, j]);
      if (!at(i + 1, j)) add([i + 1, j], [i + 1, j + 1]);
      if (!at(i, j + 1)) add([i + 1, j + 1], [i, j + 1]);
      if (!at(i - 1, j)) add([i, j + 1], [i, j]);
    }
  let best: Pt[] = [];
  for (const start of [...next.keys()]) {
    const loop: Pt[] = [];
    let key = start;
    while (next.get(key)?.length) {
      const p = (next.get(key) as Pt[]).pop() as Pt;
      loop.push(p);
      key = p.join();
    }
    if (loop.length > best.length) best = loop;
  }
  if (best.length < 8) return [];
  // Split the closed loop at its two most distant corners, then simplify each half.
  const c: Pt = [best.reduce((s, p) => s + p[0], 0) / best.length, best.reduce((s, p) => s + p[1], 0) / best.length];
  const farFrom = (o: Pt) => best.reduce((m, p, i) => (Math.hypot(p[0] - o[0], p[1] - o[1]) > Math.hypot(best[m][0] - o[0], best[m][1] - o[1]) ? i : m), 0);
  const i0 = farFrom(c);
  const ring = [...best.slice(i0), ...best.slice(0, i0)];
  best = ring;
  const i1 = farFrom(ring[0]);
  const tol = 0.4 / res;
  const poly = [...simplify(ring.slice(0, i1 + 1), tol).slice(0, -1), ...simplify([...ring.slice(i1), ring[0]], tol).slice(0, -1)];
  return square(poly.map(([i, j]) => [(i - w / 2) * res, (j - h / 2) * res])).map(([x, z]) => [Math.round(x * 100) / 100, Math.round(z * 100) / 100]);
}

const area = (p: Pt[]) => Math.abs(p.reduce((s, [x, z], n) => s + x * p[(n + 1) % p.length][1] - p[(n + 1) % p.length][0] * z, 0)) / 2;

/** Straightens walls to the building's own two directions, keeping real diagonals such as bay windows. */
function square(poly: Pt[]): Pt[] {
  if (poly.length < 4) return poly;
  const edges = poly.map((a, n) => {
    const b = poly[(n + 1) % poly.length];
    return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]), dir: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  });
  // Averaging the angles four times over treats all four wall directions as one.
  const base = Math.atan2(edges.reduce((s, e) => s + e.len ** 2 * Math.sin(4 * e.dir), 0), edges.reduce((s, e) => s + e.len ** 2 * Math.cos(4 * e.dir), 0)) / 4;
  const [cos, sin] = [Math.cos(base), Math.sin(base)];
  const local = ([x, z]: Pt): Pt => [x * cos + z * sin, z * cos - x * sin];
  type Line = { type: "u" | "v" | "d"; at: number; len: number; a: Pt; b: Pt };
  const lines: Line[] = [];
  for (const e of edges) {
    const [a, b] = [local(e.a), local(e.b)];
    const lean = Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0]));
    const off = Math.min(lean, Math.PI - lean); // 0 along u, 90 degrees along v
    const type = e.len > 1.6 && off > 0.5 && off < 1.07 ? "d" : off < Math.PI / 4 ? "u" : "v";
    const at = type === "u" ? (a[1] + b[1]) / 2 : (a[0] + b[0]) / 2;
    const last = lines[lines.length - 1];
    if (last && type !== "d" && last.type === type) {
      if (Math.abs(last.at - at) < 0.7) {
        last.at = (last.at * last.len + at * e.len) / (last.len + e.len);
        last.len += e.len;
        last.b = b;
        continue;
      }
      lines.push({ type: type === "u" ? "v" : "u", at: type === "u" ? a[0] : a[1], len: 0.1, a, b: a });
    }
    lines.push({ type, at, len: e.len, a, b });
  }
  const meet = (p: Line, q: Line): Pt | null => {
    if (p.type === "d" && q.type === "d") return p.b;
    if (p.type === "d" || q.type === "d") {
      const [d, o] = p.type === "d" ? [p, q] : [q, p];
      const k = o.type === "u" ? (o.at - d.a[1]) / (d.b[1] - d.a[1]) : (o.at - d.a[0]) / (d.b[0] - d.a[0]);
      return [d.a[0] + (d.b[0] - d.a[0]) * k, d.a[1] + (d.b[1] - d.a[1]) * k];
    }
    if (p.type === q.type) return null;
    return p.type === "u" ? [q.at, p.at] : [p.at, q.at];
  };
  let out = lines.map((l, n) => meet(l, lines[(n + 1) % lines.length]) ?? l.b);
  // Drop jogs too small to see, and the needless points they leave on straight walls.
  for (let changed = true; changed && out.length > 4; ) {
    changed = false;
    for (let n = 0; n < out.length; n++) {
      const [a, b, c] = [out[(n + out.length - 1) % out.length], out[n], out[(n + 1) % out.length]];
      const long = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1e-9;
      if (Math.abs((c[0] - a[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (c[1] - a[1])) / long < 0.12 || Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.15) {
        out = out.filter((_, k) => k !== n);
        changed = true;
        break;
      }
    }
  }
  const back = out.map(([u, v]): Pt => [u * cos - v * sin, u * sin + v * cos]);
  const good = back.every(([x, z]) => Number.isFinite(x) && Number.isFinite(z) && poly.some((q) => Math.hypot(q[0] - x, q[1] - z) < 3));
  return back.length >= 4 && good && Math.abs(area(back) / area(poly) - 1) < 0.1 ? back : poly;
}

function groundLevel(r: Raster, inside: Uint8Array) {
  const { w, h } = r;
  const reach = Math.ceil(6 / r.res);
  let [i0, i1, j0, j1] = [w, 0, h, 0];
  for (let k = 0; k < inside.length; k++)
    if (inside[k]) {
      i0 = Math.min(i0, k % w);
      i1 = Math.max(i1, k % w);
      j0 = Math.min(j0, Math.floor(k / w));
      j1 = Math.max(j1, Math.floor(k / w));
    }
  const v: number[] = [];
  for (let j = Math.max(0, j0 - reach); j <= Math.min(h - 1, j1 + reach); j += 2)
    for (let i = Math.max(0, i0 - reach); i <= Math.min(w - 1, i1 + reach); i += 2) {
      const k = j * w + i;
      if (!r.mask[k] && Number.isFinite(r.heights[k]) && r.heights[k] > -500) v.push(r.heights[k]);
    }
  v.sort((a, b) => a - b);
  return v.length ? v[Math.floor(v.length * 0.25)] : 0; // low quartile ignores trees and cars
}

function toBase64(a: Int16Array) {
  const bytes = new Uint8Array(a.buffer);
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}

export function decodeHeights(b64: string) {
  const s = atob(b64);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return new Int16Array(bytes.buffer);
}

/** Neighbouring buildings and trees, measured from the same height data as the roof. */
function surroundings(r: Raster, inside: Uint8Array, ground: number, color?: (x: number, z: number) => [number, number, number]) {
  const step = Math.max(1, Math.round(Math.max(0.5, (r.w * r.res) / 180) / r.res));
  const n = Math.floor(r.w / step);
  const cell = step * r.res;
  const built = new Int16Array(n * n).fill(-1);
  const tall = new Float32Array(n * n);
  const ours = new Uint8Array(n * n);
  const v: number[] = [];
  for (let k = 0; k < n * n; k++) {
    v.length = 0;
    let roof = 0;
    for (let dj = 0; dj < step; dj++)
      for (let di = 0; di < step; di++) {
        const q = (Math.floor(k / n) * step + dj) * r.w + (k % n) * step + di;
        if (inside[q]) ours[k] = 1;
        roof += r.mask[q];
        if (r.heights[q] > -500) v.push(r.heights[q] - ground);
      }
    if (ours[k] || !v.length) continue;
    const mid = v.sort((p, q) => p - q)[v.length >> 1];
    if (roof > (step * step) / 2 && mid > 1.8) built[k] = Math.round(Math.min(60, mid) * 100);
    else if (!roof) tall[k] = mid;
  }
  // Smooth the neighbours' roofs a little and drop specks.
  for (let pass = 0; pass < 2; pass++) {
    const prev = built.slice();
    for (let j = 1; j < n - 1; j++)
      for (let i = 1; i < n - 1; i++) {
        const k = j * n + i;
        if (prev[k] < 0) continue;
        const around = [k - 1, k + 1, k - n, k + n, k - n - 1, k - n + 1, k + n - 1, k + n + 1].map((q) => prev[q]).filter((h) => h >= 0);
        built[k] = around.length < 4 ? -1 : [...around, prev[k]].sort((p, q) => p - q)[around.length >> 1];
      }
  }

  const trees: Tree[] = [];
  const order = [...tall.keys()].filter((k) => tall[k] > 3.2).sort((p, q) => tall[q] - tall[p]);
  const taken = new Uint8Array(n * n);
  const half = (n * cell) / 2;
  for (const k of order) {
    if (trees.length >= 90) break;
    if (taken[k]) continue;
    const [ci, cj] = [k % n, Math.floor(k / n)];
    const H = Math.min(26, tall[k]);
    // Grow the crown until it stops being mostly tall, or meets a building.
    let reach = 0;
    for (let rad = 1; rad * cell <= Math.min(5.5, H * 0.42); rad++) {
      let [all, leafy, wall] = [0, 0, false];
      for (let dj = -rad; dj <= rad; dj++)
        for (let di = -rad; di <= rad; di++) {
          if (Math.round(Math.hypot(di, dj)) !== rad) continue;
          const [i, j] = [ci + di, cj + dj];
          if (i < 0 || j < 0 || i >= n || j >= n) continue;
          const q = j * n + i;
          all++;
          if (ours[q] || built[q] >= 0) wall = true;
          if (tall[q] > H * 0.45) leafy++;
        }
      if (wall || leafy < all * 0.55) break;
      reach = rad;
    }
    const size = Math.max(reach, 1);
    for (let dj = -size; dj <= size; dj++)
      for (let di = -size; di <= size; di++) {
        const [i, j] = [ci + di, cj + dj];
        if (i >= 0 && j >= 0 && i < n && j < n && Math.hypot(di, dj) <= size * 0.95) taken[j * n + i] = 1;
      }
    if (reach * cell < 0.9) continue; // wires, poles and slivers
    const [x, z] = [(ci + 0.5) * cell - half, (cj + 0.5) * cell - half];
    if (Math.hypot(x, z) > half * 0.9) continue;
    const round = (m: number) => Math.round(m * 10) / 10;
    trees.push({ x: round(x), z: round(z), h: round(H), r: round(reach * cell + 0.3), c: color?.(x, z) ?? [95, 127, 75] });
  }
  return { n, cell, heights: toBase64(built), trees };
}

interface BuildInput {
  raster: Raster;
  segments: RoofSegment[];
  panels?: (Omit<RoofPanel, "y"> & { segment: number })[];
  panelW: number;
  panelH: number;
  panelWatts: number;
  texture?: string;
  /** Colour of the aerial photo at a point. */
  color?: (x: number, z: number) => [number, number, number];
  example?: boolean;
  /** Set to lay out panels ourselves (the example house). */
  layout?: { kwhPerKw: number };
  /** Finishes the globe position once the ground height above sea level is known. */
  locate?: (ground: number) => RoofModel["geo"];
}

export function buildRoofModel(o: BuildInput): RoofModel | null {
  const r = o.raster;
  const { w, h, res } = r;
  const inside = centreBuilding(r, (o.panels ?? []).slice(0, 24).map((p) => [p.x, p.z]));
  const outline = footprint(r, inside);
  if (outline.length < 3) return null;
  const ground = groundLevel(r, inside);
  const lab = labelPlanes(r, inside, o.segments);

  // Edge pixels often mix roof and ground heights, so only the inside of the roof is trusted and
  // each plane is then extended back out to the walls.
  const rim = Math.max(1, Math.round(0.6 / res));
  let core = inside.slice();
  for (let pass = 0; pass < rim; pass++) {
    const prev = core;
    core = prev.map((v, k) => (v && prev[k - 1] && prev[k + 1] && prev[k - w] && prev[k + w] ? 1 : 0));
  }
  const height = new Float32Array(w * h).fill(NaN);
  const near: number[] = [];
  const ridge: number[] = [];
  for (let k = 0; k < height.length; k++) {
    if (!core[k]) continue;
    near.length = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (inside[k + dj * w + di]) near.push(r.heights[k + dj * w + di]);
    const measured = near.sort((p, q) => p - q)[near.length >> 1];
    const plane = lab[k] >= 0 ? planeHeight(o.segments[lab[k]], cellX(r, k % w), cellZ(r, Math.floor(k / w))) : measured;
    // Snap to the fitted plane; keep the measured height for chimneys, dormers and lower roofs.
    const off = Math.abs(plane - measured) > 0.9;
    height[k] = off ? measured : plane;
    if (!off) ridge.push(plane);
  }
  // Branches hanging over the roof measure taller than the house. Anything above the ridge that is
  // too big to be a chimney goes back down to the roof plane under it.
  ridge.sort((p, q) => p - q);
  const solid = Array.from(height).filter((v) => !Number.isNaN(v)).sort((p, q) => p - q);
  const top = Math.min(ridge[Math.floor(ridge.length * 0.97)] ?? Infinity, (solid[Math.floor(solid.length * 0.92)] ?? Infinity) + 0.8);
  const seen = new Uint8Array(w * h);
  for (let k = 0; k < height.length; k++) {
    if (seen[k] || !(height[k] > top + 0.3)) continue;
    const blob = [k];
    seen[k] = 1;
    let highest = 0;
    for (let n = 0; n < blob.length; n++) {
      highest = Math.max(highest, height[blob[n]]);
      for (const q of [blob[n] - 1, blob[n] + 1, blob[n] - w, blob[n] + w])
        if (!seen[q] && height[q] > top + 0.3) {
          seen[q] = 1;
          blob.push(q);
        }
    }
    if (blob.length * res * res <= 2 && highest < top + 1.8) continue;
    for (const q of blob) height[q] = Math.min(top, lab[q] >= 0 ? planeHeight(o.segments[lab[q]], cellX(r, q % w), cellZ(r, Math.floor(q / w))) : top);
  }
  // Carry each plane a short way past the footprint so the clean outline can cut through it.
  const reach = rim + Math.ceil(1.5 / res);
  const flab = lab.slice();
  for (let pass = 0; pass < reach; pass++) {
    const prev = flab.slice();
    const ph = height.slice();
    for (let j = 1; j < h - 1; j++)
      for (let i = 1; i < w - 1; i++) {
        const k = j * w + i;
        if (!Number.isNaN(ph[k])) continue;
        for (const q of [k - 1, k + 1, k - w, k + w]) {
          if (Number.isNaN(ph[q])) continue;
          flab[k] = prev[q];
          height[k] = prev[q] >= 0 ? Math.min(ph[q] + 0.5, planeHeight(o.segments[prev[q]], cellX(r, i), cellZ(r, j))) : ph[q];
          break;
        }
      }
  }
  const out = new Int16Array(w * h);
  for (let k = 0; k < out.length; k++) out[k] = Number.isNaN(height[k]) ? -1 : Math.max(0, Math.min(32000, Math.round((height[k] - ground) * 100)));

  const placed = o.layout ? layOutPanels(r, inside, lab, o.segments, o) : (o.panels ?? []);
  const round = (n: number) => Math.round(n * 100) / 100;
  const panels: RoofPanel[] = placed.map((p) => ({
    x: round(p.x),
    z: round(p.z),
    y: round((o.segments[p.segment] ? planeHeight(o.segments[p.segment], p.x, p.z) : 0) - ground),
    azimuth: round(p.azimuth),
    pitch: round(p.pitch),
    portrait: p.portrait,
    kwh: round(p.kwh),
  }));
  return { example: Boolean(o.example), w, h, res, heights: toBase64(out), outline, texture: o.texture, around: o.texture ? surroundings(r, inside, ground, o.color) : undefined, panels, panelW: o.panelW, panelH: o.panelH, panelWatts: o.panelWatts, geo: o.locate?.(ground) };
}

/** Yearly output compared with a south-facing plane. */
const facing = (azimuth: number) => 0.81 + 0.19 * Math.cos(rad(azimuth - 180));

function layOutPanels(r: Raster, inside: Uint8Array, lab: Int16Array, segs: RoofSegment[], o: BuildInput) {
  const { w, h, res } = r;
  const edge = Math.round(0.4 / res);
  const ok = new Uint8Array(w * h);
  for (let j = edge; j < h - edge; j++)
    for (let i = edge; i < w - edge; i++) {
      const k = j * w + i;
      if (!inside[k]) continue;
      ok[k] = 1;
      for (const [di, dj] of [[edge, 0], [-edge, 0], [0, edge], [0, -edge]]) {
        const q = (j + dj) * w + i + di;
        if (!inside[q] || lab[q] !== lab[k]) ok[k] = 0;
      }
    }
  const free = (n: number, x: number, z: number) => {
    const i = Math.floor(x / res + w / 2);
    const j = Math.floor(z / res + h / 2);
    return i >= 0 && j >= 0 && i < w && j < h && ok[j * w + i] === 1 && lab[j * w + i] === n;
  };
  const all: (Omit<RoofPanel, "y"> & { segment: number })[] = [];
  segs.forEach((s, n) => {
    const a = rad(s.azimuth);
    const flat = Math.cos(rad(s.pitch));
    const down: Pt = [Math.sin(a), -Math.cos(a)];
    const across: Pt = [Math.cos(a), Math.sin(a)];
    let best: typeof all = [];
    for (const portrait of [true, false]) {
      const along = (portrait ? o.panelW : o.panelH) + 0.03;
      const slope = ((portrait ? o.panelH : o.panelW) + 0.03) * flat;
      for (const [ou, ov] of [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5], [0.25, 0.25], [0, 0.25], [0, 0.75]]) {
        const got: typeof all = [];
        for (let v = -14; v <= 14; v++)
          for (let u = -24; u <= 24; u++) {
            const cu = (u + ou) * along;
            const cv = (v + ov) * slope;
            let fits = true;
            for (const du of [-0.5, 0, 0.5])
              for (const dv of [-0.5, 0, 0.5]) {
                const pu = cu + du * along;
                const pv = cv + dv * slope;
                if (fits && !free(n, s.x + across[0] * pu + down[0] * pv, s.z + across[1] * pu + down[1] * pv)) fits = false;
              }
            if (fits) got.push({ x: s.x + across[0] * cu + down[0] * cv, z: s.z + across[1] * cu + down[1] * cv, azimuth: s.azimuth, pitch: s.pitch, portrait, kwh: 0, segment: n });
          }
        if (got.length > best.length) best = got;
      }
    }
    const kwh = (o.panelWatts / 1000) * (o.layout?.kwhPerKw ?? 1200) * facing(s.azimuth);
    all.push(...best.map((p) => ({ ...p, kwh })));
  });
  return all.sort((a, b) => b.kwh - a.kwh);
}

/**
 * A typical L-shaped home, used when there is no satellite roof data for an address.
 * `need` is the panel count the bill calls for; the house grows a little to make room.
 */
export function exampleRoof(kwhPerKw: number, need: number): RoofModel {
  let model: RoofModel | null = null;
  for (const k of [1, 1.2, 1.45, 1.75, 2.1]) {
    model = exampleAt(kwhPerKw, k);
    if (model.panels.length >= need * 1.15) break;
  }
  return model as RoofModel;
}

function exampleAt(kwhPerKw: number, k: number): RoofModel {
  const t30 = Math.tan(rad(30));
  const t22 = Math.tan(rad(22));
  const b = (x0: number, x1: number, z0: number, z1: number) => ({ x0: x0 * k, x1: x1 * k, z0: z0 * k, z1: z1 * k });
  const main = b(-8, 8, -4.5, 4.5);
  const wing = b(1.6, 8, 0, 9.4);
  const garage = b(-13.5, -8, -3.4, 3.4);
  const ridge = (c: number, half: number, eave: number, tan: number) => (v: number) => eave + (half - Math.abs(v - c)) * tan;
  const wx = (wing.x0 + wing.x1) / 2;
  const blocks = [
    { box: main, at: (_x: number, z: number) => ridge(0, main.z1, 3.3, t30)(z) },
    { box: wing, at: (x: number) => ridge(wx, (wing.x1 - wing.x0) / 2, 3.3, t30)(x) },
    { box: garage, at: (_x: number, z: number) => ridge(0, garage.z1, 2.7, t22)(z) },
  ];
  const seg = (box: ReturnType<typeof b>, azimuth: number, pitch: number, x: number, z: number, height: number): RoofSegment => ({ x, z, height, pitch, azimuth, bbox: box });
  const q = main.z1 / 2;
  const g = garage.z1 / 2;
  const ww = (wing.x1 - wing.x0) / 4;
  const segments = [
    seg({ ...main, z0: 0 }, 180, 30, -3 * k, q, 3.3 + q * t30),
    seg({ ...main, z1: 0 }, 0, 30, 0, -q, 3.3 + q * t30),
    seg({ ...wing, x1: wx }, 270, 30, wx - ww, 6 * k, 3.3 + ww * t30),
    seg({ ...wing, x0: wx }, 90, 30, wx + ww, 5 * k, 3.3 + ww * t30),
    seg({ ...garage, z0: 0 }, 180, 22, -10.75 * k, g, 2.7 + g * t22),
    seg({ ...garage, z1: 0 }, 0, 22, -10.75 * k, -g, 2.7 + g * t22),
  ];
  const size = 40 * k;
  const res = Math.max(0.2, size / 240);
  const n = Math.round(size / res);
  const raster: Raster = { w: n, h: n, res, heights: new Float32Array(n * n), mask: new Uint8Array(n * n) };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = cellX(raster, i);
      const z = cellZ(raster, j);
      for (const { box, at } of blocks)
        if (x >= box.x0 && x <= box.x1 && z >= box.z0 && z <= box.z1) {
          raster.mask[j * n + i] = 1;
          raster.heights[j * n + i] = Math.max(raster.heights[j * n + i], at(x, z));
        }
    }
  return buildRoofModel({ raster, segments, panelW: 1.045, panelH: 1.879, panelWatts: 400, example: true, layout: { kwhPerKw } }) as RoofModel;
}

/** A flat-roofed commercial building, big enough for the panels the bill calls for. */
export function exampleBuilding(kwhPerKw: number, need: number): RoofModel {
  const area = Math.min(700, Math.max(60, need)) * 2.7 + 60;
  const x = Math.sqrt(area * 1.7) / 2;
  const z = area / (x * 2) / 2;
  const size = x * 2 + 24;
  const res = Math.max(0.2, size / 260);
  const n = Math.round(size / res);
  const raster: Raster = { w: n, h: n, res, heights: new Float32Array(n * n), mask: new Uint8Array(n * n) };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++)
      if (Math.abs(cellX(raster, i)) <= x && Math.abs(cellZ(raster, j)) <= z) {
        raster.mask[j * n + i] = 1;
        raster.heights[j * n + i] = 5;
      }
  const segments: RoofSegment[] = [{ x: 0, z: 0, height: 5, pitch: 0, azimuth: 180, bbox: { x0: -x, x1: x, z0: -z, z1: z } }];
  return { ...(buildRoofModel({ raster, segments, panelW: 1.045, panelH: 1.879, panelWatts: 400, example: true, layout: { kwhPerKw } }) as RoofModel), flat: true };
}
