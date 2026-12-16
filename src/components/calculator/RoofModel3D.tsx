"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { Box, Camera, Maximize2, Minimize2, Minus, Plus, RotateCcw, RotateCw, Home } from "lucide-react";
import { decodeHeights, type RoofModel } from "@/lib/roofModel";
import { photoHouse } from "./photoHouse";

interface Props {
  model: RoofModel;
  panels: number;
  batteries: number;
  onPanels: (n: number) => void;
  onBatteries: (n: number) => void;
  maxBatteries: number;
  /** Our signed link to Google's 3D photo of this address. */
  photoUrl?: string;
}

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d") as CanvasRenderingContext2D);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Repeatable pseudo-noise so the example house looks the same every time. */
function noise(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const panelFace = () =>
  canvasTexture(192, 344, (g) => {
    g.fillStyle = "#c9ced4";
    g.fillRect(0, 0, 192, 344);
    g.fillStyle = "#0b1524";
    g.fillRect(5, 5, 182, 334);
    g.strokeStyle = "rgba(120,150,190,0.38)";
    g.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) {
      g.beginPath();
      g.moveTo(5 + (i * 182) / 6, 5);
      g.lineTo(5 + (i * 182) / 6, 339);
      g.stroke();
    }
    for (let i = 1; i < 12; i++) {
      g.lineWidth = i === 6 ? 4 : 1.5;
      g.beginPath();
      g.moveTo(5, 5 + (i * 334) / 12);
      g.lineTo(187, 5 + (i * 334) / 12);
      g.stroke();
    }
  });

const shingles = () =>
  canvasTexture(512, 512, (g) => {
    const r = noise(7);
    g.fillStyle = "#6d6f73";
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 8)
      for (let x = 0; x < 512; x += 16) {
        const v = 92 + r() * 34;
        g.fillStyle = `rgb(${v},${v + 1},${v + 5})`;
        g.fillRect(x + ((y / 8) % 2) * 8, y, 15, 7);
      }
  });

const siding = () =>
  canvasTexture(8, 64, (g) => {
    g.fillStyle = "#f6f1ea";
    g.fillRect(0, 0, 8, 64);
    g.fillStyle = "#e2dad0";
    g.fillRect(0, 58, 8, 6);
  });

/** Windows, doors and a driveway for the example house, so it reads as a home at a glance. */
function dressExample(model: RoofModel) {
  const g = new THREE.Group();
  const xs = model.outline.map((p) => p[0]);
  const k = Math.max(...xs) / 8;
  const frame = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7 });
  const glass = new THREE.MeshStandardMaterial({ color: "#4d6478", roughness: 0.15, metalness: 0.4 });
  const door = new THREE.MeshStandardMaterial({ color: "#08426E", roughness: 0.6 });
  const garage = new THREE.MeshStandardMaterial({ color: "#fbfaf8", roughness: 0.6 });
  const add = (x: number, y: number, z: number, w: number, h: number, turn: number, mat: THREE.Material, trim = 0.09) => {
    const o = new THREE.Group();
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + trim * 2, h + trim * 2, 0.08), frame);
    const face = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), mat);
    o.add(back, face);
    if (mat === glass) o.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.12), frame));
    if (mat === garage)
      for (let n = 1; n < 4; n++) {
        const seam = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, 0.11), new THREE.MeshStandardMaterial({ color: "#cfc8c0" }));
        seam.position.y = -h / 2 + (n * h) / 4;
        o.add(seam);
      }
    o.position.set(x, y, z);
    o.rotation.y = turn;
    g.add(o);
  };
  const south = 4.5 * k + 0.16;
  for (const x of [-5.4, -2.9]) add(x * k, 1.7, south, 1.5, 1.35, 0, glass);
  add(-0.3 * k, 1.1, south, 1, 2.15, 0, door);
  add(2.9 * k, 1.7, 9.4 * k + 0.16, 1.4, 1.4, 0, glass);
  add(-10.75 * k, 1.15, 3.4 * k + 0.16, 3.7, 2.25, 0, garage);
  for (const z of [-2.2, 1.6, 6.2]) add(8 * k + 0.16, 1.7, z * k, 1.4, 1.35, Math.PI / 2, glass);
  add(1.6 * k - 0.16, 1.7, 7.2 * k, 1.3, 1.35, -Math.PI / 2, glass);
  for (const x of [-5, 0, 5]) add(x * k, 1.7, -south, 1.5, 1.35, Math.PI, glass);
  const slab = (x: number, z: number, w: number, d: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: "#c9c5bf", roughness: 1 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.03, z);
    m.receiveShadow = true;
    g.add(m);
  };
  slab(-10.75 * k, 3.4 * k + 10, 4.6, 20);
  slab(-0.3 * k - 3, south + 1.8, 7.6, 1.3);
  slab(-0.3 * k, south + 0.7, 1.5, 1.4);
  const leaf = new THREE.MeshStandardMaterial({ color: "#5f7f4b", roughness: 1, flatShading: true });
  const bark = new THREE.MeshStandardMaterial({ color: "#76604d", roughness: 1 });
  for (const [x, z, s] of [[-17, -9, 2.6], [14, -8, 3], [15.5, 9, 2.2]]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, s * 1.2, 7), bark);
    trunk.position.set(x * k, s * 0.6, z * k);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 2), leaf);
    crown.position.set(x * k, s * 1.85, z * k);
    crown.scale.y = 1.15;
    trunk.castShadow = crown.castShadow = true;
    g.add(trunk, crown);
  }
  for (const x of [-6.8, -4.1, -1.7]) {
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), leaf);
    bush.position.set(x * k, 0.35, south + 0.7);
    bush.castShadow = true;
    g.add(bush);
  }
  return g;
}

/** A row of shopfront windows and a door for the example commercial building. */
function dressBuilding(model: RoofModel) {
  const g = new THREE.Group();
  const glass = new THREE.MeshStandardMaterial({ color: "#4d6478", roughness: 0.15, metalness: 0.4 });
  const trim = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7 });
  const door = new THREE.MeshStandardMaterial({ color: "#08426E", roughness: 0.6 });
  const x = Math.max(...model.outline.map((p) => p[0]));
  const z = Math.max(...model.outline.map((p) => p[1]));
  const add = (w: number, h: number, mat: THREE.Material, px: number, py: number, pz: number, turn: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), mat);
    m.position.set(px, py, pz);
    m.rotation.y = turn;
    g.add(m);
  };
  const side = (half: number, at: (u: number) => [number, number], turn: number) => {
    const n = Math.max(2, Math.floor((half * 2) / 4.2));
    for (let k = 0; k < n; k++) {
      const [px, pz] = at(((k + 0.5) / n) * half * 2 - half);
      add(2.9, 1.9, trim, px, 2.5, pz, turn);
      add(2.7, 1.7, glass, px * (1 + 0.04 / Math.max(1, Math.abs(px))), 2.5, pz * (1 + 0.04 / Math.max(1, Math.abs(pz))), turn);
    }
  };
  side(x, (u) => [u, z + 0.06], 0);
  side(x, (u) => [u, -z - 0.06], 0);
  side(z, (u) => [x + 0.06, u], Math.PI / 2);
  side(z, (u) => [-x - 0.06, u], Math.PI / 2);
  add(2, 2.5, door, 0, 1.25, z + 0.14, 0);
  const lot = new THREE.Mesh(new THREE.PlaneGeometry(x * 2 + 8, 14), new THREE.MeshStandardMaterial({ color: "#b9b6b1", roughness: 1 }));
  lot.rotation.x = -Math.PI / 2;
  lot.position.set(0, 0.03, z + 8);
  lot.receiveShadow = true;
  g.add(lot);
  return g;
}

/** The real neighbours and trees around the house. */
function neighbourhood(around: NonNullable<RoofModel["around"]>, width: number, photo: THREE.Texture) {
  const group = new THREE.Group();
  const { n, cell, trees } = around;
  const cm = decodeHeights(around.heights);
  const top: number[] = [];
  const uv: number[] = [];
  const side: number[] = [];
  const half = (n * cell) / 2;
  const h = (i: number, j: number) => (i < 0 || j < 0 || i >= n || j >= n ? -1 : cm[j * n + i]);
  // Corner heights are shared between cells, so roofs slope instead of stepping.
  const corner = (i: number, j: number) => {
    const near = [h(i - 1, j - 1), h(i, j - 1), h(i - 1, j), h(i, j)].filter((v) => v >= 0);
    return near.reduce((s, v) => s + v, 0) / Math.max(1, near.length) / 100;
  };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      if (h(i, j) < 0) continue;
      const p = ([[i, j], [i, j + 1], [i + 1, j], [i + 1, j + 1]] as const).map(([a, b]) => [a * cell - half, corner(a, b), b * cell - half]);
      for (const k of [0, 1, 2, 2, 1, 3]) {
        top.push(...p[k]);
        uv.push(p[k][0] / width + 0.5, 0.5 - p[k][2] / width);
      }
      for (const [open, a, b] of [[h(i, j - 1), 2, 0], [h(i, j + 1), 1, 3], [h(i - 1, j), 0, 1], [h(i + 1, j), 3, 2]])
        if (open < 0) side.push(...p[a], p[a][0], 0, p[a][2], ...p[b], ...p[b], p[a][0], 0, p[a][2], p[b][0], 0, p[b][2]);
    }
  const mesh = (pos: number[], mat: THREE.Material, map?: number[]) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    if (map) geo.setAttribute("uv", new THREE.Float32BufferAttribute(map, 2));
    geo.computeVertexNormals();
    group.add(new THREE.Mesh(geo, mat));
  };
  if (top.length) {
    mesh(top, new THREE.MeshStandardMaterial({ map: photo, roughness: 1 }), uv);
    mesh(side, new THREE.MeshStandardMaterial({ color: "#cdc6bd", roughness: 1, side: THREE.DoubleSide }));
  }

  if (trees.length) {
    const r = noise(11);
    const crown = mergeVertices(new THREE.IcosahedronGeometry(1, 6).deleteAttribute("normal").deleteAttribute("uv"));
    const at = crown.getAttribute("position");
    const v = new THREE.Vector3();
    for (let k = 0; k < at.count; k++) {
      v.fromBufferAttribute(at, k);
      const bump = 0.9 + 0.09 * Math.sin(v.x * 6 + 1) * Math.cos(v.y * 7) + 0.09 * Math.sin(v.z * 8 + v.x * 3) + 0.05 * Math.sin(v.y * 15 + v.z * 13);
      at.setXYZ(k, v.x * bump, v.y * bump, v.z * bump);
    }
    crown.computeVertexNormals();
    const leaves = new THREE.InstancedMesh(crown, new THREE.MeshStandardMaterial({ roughness: 1 }), trees.length * 4);
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.2, 1, 7), new THREE.MeshStandardMaterial({ color: "#6f5c4b", roughness: 1 }), trees.length);
    const m = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const color = new THREE.Color();
    const leaf = new THREE.Color("#66834e");
    trees.forEach((t, k) => {
      const tall = Math.min(t.h * 0.42, t.r * 1.25);
      for (let b = 0; b < 4; b++) {
        const a = b * 2.1 + r() * 2;
        const out = b ? t.r * 0.42 : 0;
        const size = b ? 0.62 : 0.82;
        const y = t.h - tall * (b ? 1.25 + r() * 0.35 : 0.85);
        m.compose(new THREE.Vector3(t.x + Math.cos(a) * out, y, t.z + Math.sin(a) * out), turn.setFromAxisAngle(up, r() * 6.3), new THREE.Vector3(t.r * size, tall * size, t.r * size));
        leaves.setMatrixAt(k * 4 + b, m);
        color.setRGB(t.c[0] / 255, t.c[1] / 255, t.c[2] / 255, THREE.SRGBColorSpace).lerp(leaf, 0.6).multiplyScalar(0.85 + r() * 0.3);
        leaves.setColorAt(k * 4 + b, color);
      }
      m.compose(new THREE.Vector3(t.x, (t.h - tall) / 2, t.z), turn.identity(), new THREE.Vector3(1.2, Math.max(0.5, t.h - tall), 1.2));
      trunks.setMatrixAt(k, m);
    });
    leaves.frustumCulled = trunks.frustumCulled = false;
    group.add(leaves, trunks);
  }
  /** Height of whatever stands at a point, used to find a clear view of the roof. */
  const at = (x: number, z: number) => {
    const tree = trees.reduce((t, o) => (Math.hypot(o.x - x, o.z - z) < o.r ? Math.max(t, o.h) : t), 0);
    return Math.max(tree, h(Math.floor((x + half) / cell), Math.floor((z + half) / cell)) / 100);
  };
  return { group, at };
}

/** Everything that depends only on the house itself. */
function buildHouse(model: RoofModel, invalidate: () => void) {
  const group = new THREE.Group();
  const { w, h, res, outline } = model;
  const width = w * res;
  const depth = h * res;
  const cm = decodeHeights(model.heights);
  const photo = model.texture ? new THREE.TextureLoader().load(model.texture, invalidate) : null;
  if (photo) {
    photo.colorSpace = THREE.SRGBColorSpace;
    photo.anisotropy = 8;
  }

  const around = photo && model.around ? neighbourhood(model.around, width, photo) : null;
  if (around) group.add(around.group);
  const fade = photo
    ? canvasTexture(256, 256, (g) => {
        const r = g.createRadialGradient(128, 128, 92, 128, 128, 127);
        r.addColorStop(0, "#fff");
        r.addColorStop(1, "#000");
        g.fillStyle = r;
        g.fillRect(0, 0, 256, 256);
      })
    : null;
  if (fade) fade.colorSpace = THREE.NoColorSpace;
  const ground = new THREE.Mesh(photo ? new THREE.PlaneGeometry(width, depth) : new THREE.CircleGeometry(600, 48), new THREE.MeshStandardMaterial({ map: photo, alphaMap: fade, transparent: Boolean(fade), color: photo ? "#ffffff" : "#a3b58a", roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = model.example;
  group.add(ground);

  // Roof: one vertex per raster cell, cut to the clean outline with an alpha map.
  const id = new Int32Array(w * h).fill(-1);
  const pos: number[] = [];
  const uv: number[] = [];
  const uvShingle: number[] = [];
  for (let k = 0; k < cm.length; k++) {
    if (cm[k] < 0) continue;
    const i = k % w;
    const j = Math.floor(k / w);
    const x = (i + 0.5 - w / 2) * res;
    const z = (j + 0.5 - h / 2) * res;
    id[k] = pos.length / 3;
    pos.push(x, cm[k] / 100, z);
    uv.push((i + 0.5) / w, 1 - (j + 0.5) / h);
    uvShingle.push(x / 7, z / 7);
  }
  const idx: number[] = [];
  const steps: number[] = []; // where one roof drops to a lower one, drawn as wall
  for (let j = 0; j < h - 1; j++)
    for (let i = 0; i < w - 1; i++) {
      const k = j * w + i;
      const [a, b, c, d] = [id[k], id[k + 1], id[k + w], id[k + w + 1]];
      if (a < 0 || b < 0 || c < 0 || d < 0) continue;
      const four = [cm[k], cm[k + 1], cm[k + w], cm[k + w + 1]];
      if (photo && Math.max(...four) - Math.min(...four) > 260 * res) {
        steps.push(a, c, b, b, c, d);
        continue;
      }
      // Split along the flatter diagonal so ridges and valleys stay straight.
      if (Math.abs(cm[k] - cm[k + w + 1]) < Math.abs(cm[k + 1] - cm[k + w])) idx.push(a, c, d, a, d, b);
      else idx.push(a, c, b, b, c, d);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(photo ? uv : uvShingle, 2));
  geo.setAttribute("uv1", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const cut = canvasTexture(2048, Math.round((2048 * depth) / width), (g) => {
    const s = 2048 / width;
    g.fillStyle = "#000";
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    g.fillStyle = "#fff";
    g.beginPath();
    outline.forEach(([x, z], n) => g[n ? "lineTo" : "moveTo"]((x + width / 2) * s, (z + depth / 2) * s));
    g.fill();
  });
  cut.colorSpace = THREE.NoColorSpace;
  cut.channel = 1;
  const tile = photo ?? shingles();
  if (!photo) tile.wrapS = tile.wrapT = THREE.RepeatWrapping;
  const roof = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tile, alphaMap: cut, alphaTest: 0.5, flatShading: true, roughness: 0.95, side: THREE.DoubleSide }));
  roof.castShadow = roof.receiveShadow = model.example;
  group.add(roof);
  if (steps.length) {
    const drop = geo.clone().setIndex(steps);
    const face = new THREE.MeshStandardMaterial({ color: "#8f9196", alphaMap: cut, alphaTest: 0.5, flatShading: true, roughness: 1, side: THREE.DoubleSide });
    group.add(new THREE.Mesh(drop, face));
  }

  // Walls drop from the roof edge to the ground.
  const heightAt = (x: number, z: number) => {
    const fi = x / res + w / 2 - 0.5;
    const fj = z / res + h / 2 - 0.5;
    let sum = 0;
    let wt = 0;
    for (const j of [Math.floor(fj), Math.floor(fj) + 1])
      for (const i of [Math.floor(fi), Math.floor(fi) + 1]) {
        const v = i >= 0 && j >= 0 && i < w && j < h ? cm[j * w + i] : -1;
        const t = (1 - Math.abs(fi - i)) * (1 - Math.abs(fj - j));
        if (v >= 0) {
          sum += v * t;
          wt += t;
        }
      }
    return wt > 1e-4 ? sum / wt / 100 : 2.5;
  };
  const turn = outline.reduce((s, [x, z], n) => s + x * outline[(n + 1) % outline.length][1] - outline[(n + 1) % outline.length][0] * z, 0) > 0 ? 1 : -1;
  const wall: number[] = [];
  const line: number[] = [];
  outline.forEach(([x0, z0], n) => {
    const [x1, z1] = outline[(n + 1) % outline.length];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / res));
    for (let s = 0; s < steps; s++) {
      const at = (t: number): [number, number, number] => {
        const x = x0 + (x1 - x0) * t;
        const z = z0 + (z1 - z0) * t;
        return [x, heightAt(x, z), z];
      };
      const [a, b] = turn > 0 ? [at((s + 1) / steps), at(s / steps)] : [at(s / steps), at((s + 1) / steps)];
      wall.push(a[0], a[1], a[2], a[0], 0, a[2], b[0], b[1], b[2], b[0], b[1], b[2], a[0], 0, a[2], b[0], 0, b[2]);
      line.push(a[0], a[1] + 0.03, a[2], b[0], b[1] + 0.03, b[2]);
    }
  });
  const wallGeo = new THREE.BufferGeometry();
  wallGeo.setAttribute("position", new THREE.Float32BufferAttribute(wall, 3));
  wallGeo.setAttribute("uv", new THREE.Float32BufferAttribute(wall.flatMap((v, n) => (n % 3 === 1 ? [0, v / 0.22] : [])), 2));
  wallGeo.computeVertexNormals();
  const boards = siding();
  boards.wrapS = boards.wrapT = THREE.RepeatWrapping;
  const walls = new THREE.Mesh(wallGeo, new THREE.MeshStandardMaterial({ color: model.example ? "#ffffff" : "#efece8", map: boards, roughness: 1 }));
  walls.castShadow = walls.receiveShadow = model.example;
  group.add(walls);
  const edge = new THREE.BufferGeometry();
  edge.setAttribute("position", new THREE.Float32BufferAttribute(line, 3));
  group.add(new THREE.LineSegments(edge, new THREE.LineBasicMaterial({ color: "#ffffff" })));

  // Batteries sit against the longest wall that faces the starting view.
  const within = (x: number, z: number) =>
    outline.reduce((inside, [x0, z0], n) => {
      const [x1, z1] = outline[(n + 1) % outline.length];
      return z0 > z !== z1 > z && x < ((x1 - x0) * (z - z0)) / (z1 - z0) + x0 ? !inside : inside;
    }, false);
  const spotFor = (az: number) => {
    let spot = { x: 0, z: 0, nx: 0, nz: 1, len: 0, wall: 4 };
    outline.forEach(([x0, z0], n) => {
      const [x1, z1] = outline[(n + 1) % outline.length];
      const len = Math.hypot(x1 - x0, z1 - z0);
      const [nx, nz] = [(turn * (z1 - z0)) / (len || 1), (-turn * (x1 - x0)) / (len || 1)];
      // Share of the wall in plain view from around the starting angle, so nothing in front hides the batteries.
      let seen = 0;
      for (const u of [0.35, 0.5, 0.65])
        for (const a of [az - 0.45, az, az + 0.45]) {
          const [px, pz] = [x0 + (x1 - x0) * u + nx * 0.5, z0 + (z1 - z0) * u + nz * 0.5];
          if (nz * Math.cos(a) - nx * Math.sin(a) > 0.15 && !Array.from({ length: 40 }, (_, t) => t * 0.6).some((t) => within(px - Math.sin(a) * t, pz + Math.cos(a) * t))) seen++;
        }
      const score = Math.min(len, 9) * Math.max(0.05, nz * Math.cos(az) - nx * Math.sin(az)) * (seen / 9) ** 2 * (len < 2 ? 0.3 : 1);
      if (score > spot.len) spot = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, nx, nz, len: score, wall: len };
    });

    if (model.example && !model.flat) {
      // Beside the window on the front wing, in plain view.
      const k = Math.max(...outline.map((p) => p[0])) / 8;
      spot = { x: 5.8 * k, z: Math.max(...outline.map((p) => p[1])), nx: 0, nz: 1, len: 1, wall: 4 };
    }
    return spot;
  };
  if (model.example) group.add(model.flat ? dressBuilding(model) : dressExample(model));

  const box = new THREE.Box3();
  outline.forEach(([x, z]) => box.expandByPoint(new THREE.Vector3(x, 0, z)));
  box.expandByPoint(new THREE.Vector3(box.min.x, Math.max(...cm) / 100, box.min.z));
  return { group, box, spotFor, around };
}

function panelMesh(model: RoofModel) {
  const face = new THREE.MeshStandardMaterial({ map: panelFace(), roughness: 0.28, metalness: 0.25 });
  const side = new THREE.MeshStandardMaterial({ color: "#8d949c", roughness: 0.6 });
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(model.panelW - 0.02, 0.045, model.panelH - 0.02), [side, side, face, side, side, side], Math.max(1, model.panels.length));
  const m = new THREE.Matrix4();
  model.panels.forEach((p, n) => {
    const a = (p.azimuth * Math.PI) / 180;
    const t = (p.pitch * Math.PI) / 180;
    const down = new THREE.Vector3(Math.sin(a) * Math.cos(t), -Math.sin(t), -Math.cos(a) * Math.cos(t));
    const up = new THREE.Vector3(Math.sin(a) * Math.sin(t), Math.cos(t), -Math.cos(a) * Math.sin(t));
    const long = p.portrait ? down : new THREE.Vector3().crossVectors(up, down);
    m.makeBasis(new THREE.Vector3().crossVectors(up, long), up, long);
    m.setPosition(p.x + up.x * 0.13, p.y + up.y * 0.13, p.z + up.z * 0.13);
    mesh.setMatrixAt(n, m);
  });
  mesh.castShadow = model.example;
  mesh.frustumCulled = false;
  return mesh;
}

function dispose(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    for (const mat of m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []) {
      const s = mat as THREE.MeshStandardMaterial;
      s.map?.dispose();
      s.alphaMap?.dispose();
      s.dispose();
    }
  });
}

interface Stage {
  setCounts: (panels: number, batteries: number) => void;
  turn: (dir: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
}

interface Photo { url: string; ready: () => void; missing: () => void; credits: (text: string) => void }

/** Draws our own model of the house, or panels over Google's 3D photo of it when `photo` is set. */
function createStage(host: HTMLDivElement, model: RoofModel, maxBatteries: number, photo?: Photo): Stage & { destroy: () => void } {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = model.example;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  host.appendChild(renderer.domElement);
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%;outline:none";

  const scene = new THREE.Scene();
  const sky = model.example ? "#dfe8ee" : "#e4e1dc";
  scene.background = new THREE.Color(sky);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 900);

  let frame = 0;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let spin = still ? 0 : 1;
  let glide: { theta: number; scale: number } | null = null;
  const invalidate = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const house = buildHouse(model, invalidate);
  if (!photo) scene.add(house.group);
  const real = photo && model.geo ? photoHouse(photo.url, model.geo, camera, renderer, { ...photo, redraw: invalidate }) : null;
  if (real) scene.add(real.group);
  const panels = panelMesh(model);
  scene.add(panels);

  const c = house.box.getCenter(new THREE.Vector3());
  const r = house.box.getSize(new THREE.Vector3()).length() / 2;
  if (real) {
    camera.near = 1;
    camera.far = 1600;
  }
  scene.fog = real ? new THREE.Fog(sky, 350, 1500) : new THREE.Fog(sky, r * (model.example ? 3.6 : 8), model.example ? r * 11 : r * 40);
  scene.add(new THREE.HemisphereLight("#ffffff", model.example ? "#a9b39a" : "#b9b6b0", model.texture ? 2.5 : 1.9));
  const sun = new THREE.DirectionalLight("#fff3df", model.texture ? 1.1 : 2.2);
  sun.position.set(c.x - r * 1.2, r * 2.2, c.z + r * 1.6);
  sun.target.position.copy(c);
  if (model.example) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.05;
    Object.assign(sun.shadow.camera, { left: -r * 1.6, right: r * 1.6, top: r * 1.6, bottom: -r * 1.6, near: 1, far: r * 7 });
  }
  scene.add(sun, sun.target);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.maxPolarAngle = 1.42;
  controls.minDistance = r * 0.9;
  controls.maxDistance = r * 4.5;
  // The wheel scrolls the page until the visitor has clicked into the model.
  controls.enableZoom = false;
  canvas.style.touchAction = "pan-y";
  controls.addEventListener("change", invalidate);

  // Start on the side where trees and neighbours hide the fewest panels, south if it's a tie.
  const start = (() => {
    const south = { az: 0.57, up: 0.62 };
    if (!house.around) return south;
    const { at } = house.around;
    let best = { az: 0.35, up: 0.8, score: -Infinity };
    for (const az of [0.35, -0.35, 0.8, -0.8, 1.3, -1.3, 2, -2, 2.8]) {
      let score = -Math.abs(az) * 0.06;
      for (const p of model.panels.slice(0, 40)) {
        const [dx, dz, dy] = [-Math.sin(az), Math.cos(az), 0.8];
        let clear = true;
        for (let t = 1.5; t < r * 2 && clear; t += 0.7) clear = p.y + 0.4 + dy * t > at(p.x + dx * t, p.z + dz * t);
        const a = (p.azimuth * Math.PI) / 180;
        const faces = 0.6 + 0.4 * (Math.sin(a) * dx - Math.cos(a) * dz);
        score += (clear ? faces : 0) / Math.min(40, model.panels.length);
      }
      if (score > best.score) best = { az, up: 0.8, score };
    }
    return best;
  })();
  const spot = house.spotFor(start.az);
  // One row along the wall, then more rows in front for big buildings.
  const perRow = Math.min(maxBatteries, Math.max(4, Math.floor(spot.wall / 0.95) - 1));
  const boxes = Array.from({ length: maxBatteries }, () => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.25, 0.24), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45 }));
    b.rotation.y = Math.atan2(spot.nx, spot.nz);
    b.castShadow = model.example;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.7, 0.01), new THREE.MeshBasicMaterial({ color: "#3fbf7f" }));
    stripe.position.set(0.22, 0, 0.125);
    b.add(stripe);
    scene.add(b);
    return b;
  });

  const home = () => {
    const narrow = camera.aspect < 1.1 ? 1.1 / camera.aspect : 1;
    const d = r * 2.55 * Math.min(1.45, narrow);
    controls.target.set(c.x, c.y * 0.8, c.z);
    const flat = d * 0.782 * (house.around ? 1.3 : 1);
    camera.position.set(c.x - Math.sin(start.az) * flat, c.y + (house.around ? flat * start.up : d * start.up), c.z + Math.cos(start.az) * flat);
    controls.update();
  };

  const engage = () => {
    spin = 0;
    controls.enableZoom = true;
    host.setAttribute("data-lenis-prevent", "");
    invalidate();
  };
  const release = () => {
    controls.enableZoom = false;
    host.removeAttribute("data-lenis-prevent");
  };
  canvas.addEventListener("pointerdown", engage);
  host.addEventListener("pointerleave", release);

  const orbit = (theta: number, scale: number) => {
    const v = camera.position.clone().sub(controls.target);
    const s = new THREE.Spherical().setFromVector3(v);
    s.theta += theta;
    s.radius = THREE.MathUtils.clamp(s.radius * scale, controls.minDistance, controls.maxDistance);
    camera.position.copy(controls.target).add(v.setFromSpherical(s));
  };
  function tick() {
    frame = 0;
    if (spin > 0) {
      orbit(0.006 * spin, 1);
      spin = Math.max(0, spin - 0.005);
      invalidate();
    }
    if (glide) {
      orbit(glide.theta * 0.16, 1 + (glide.scale - 1) * 0.16);
      glide = { theta: glide.theta * 0.84, scale: 1 + (glide.scale - 1) * 0.84 };
      if (Math.abs(glide.theta) < 0.004 && Math.abs(glide.scale - 1) < 0.004) glide = null;
      invalidate();
    }
    controls.update();
    real?.update();
    renderer.render(scene, camera);
  }

  let placed = false;
  const size = new ResizeObserver(() => {
    const { clientWidth: cw, clientHeight: ch } = host;
    if (!cw || !ch) return;
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    if (!placed) home();
    placed = true;
    invalidate();
  });
  size.observe(host);

  return {
    setCounts(n, b) {
      boxes.forEach((m, k) => {
        const inRow = Math.min(perRow, Math.max(1, b) - Math.floor(k / perRow) * perRow);
        const along = ((k % perRow) - (inRow - 1) / 2) * 0.95;
        const out = 0.16 + Math.floor(k / perRow) * 1.5;
        m.position.set(spot.x + spot.nx * out - spot.nz * along, 0.95, spot.z + spot.nz * out + spot.nx * along);
      });
      panels.count = Math.min(n, model.panels.length);
      panels.visible = n > 0;
      boxes.forEach((m, k) => (m.visible = k < b));
      invalidate();
    },
    turn(dir) {
      spin = 0;
      if (still) orbit((dir * Math.PI) / 4, 1);
      else glide = { theta: (dir * Math.PI) / 4, scale: 1 };
      invalidate();
    },
    zoom(f) {
      spin = 0;
      if (still) orbit(0, f);
      else glide = { theta: 0, scale: f };
      invalidate();
    },
    reset() {
      spin = 0;
      glide = null;
      home();
      invalidate();
    },
    destroy() {
      cancelAnimationFrame(frame);
      size.disconnect();
      host.removeEventListener("pointerleave", release);
      controls.dispose();
      real?.destroy();
      dispose(scene);
      renderer.dispose();
      canvas.remove();
    },
  };
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="r3-step" role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={15} /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={15} /></button>
    </div>
  );
}

export default function RoofModel3D({ model, panels, batteries, onPanels, onBatteries, maxBatteries, photoUrl }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<ReturnType<typeof createStage> | null>(null);
  const counts = useRef({ panels, batteries });
  const [full, setFull] = useState(false);
  const [failed, setFailed] = useState(false);
  const [canPhoto, setCanPhoto] = useState(Boolean(photoUrl && model.geo));
  const [wantPhoto, setWantPhoto] = useState(true);
  const [loading, setLoading] = useState(canPhoto);
  const [credits, setCredits] = useState("");
  const photo = canPhoto && wantPhoto;
  const show = (real: boolean) => {
    setWantPhoto(real);
    setLoading(real);
  };

  useEffect(() => {
    if (!host.current) return;
    let s: ReturnType<typeof createStage>;
    try {
      s = createStage(host.current, model, maxBatteries, photo && photoUrl ? { url: photoUrl, ready: () => setLoading(false), missing: () => { setCanPhoto(false); setLoading(false); }, credits: setCredits } : undefined);
    } catch {
      const t = setTimeout(() => setFailed(true), 0);
      return () => clearTimeout(t);
    }
    stage.current = s;
    s.setCounts(counts.current.panels, counts.current.batteries);
    return () => {
      s.destroy();
      stage.current = null;
    };
  }, [model, photo, photoUrl, maxBatteries]);

  useEffect(() => {
    counts.current = { panels, batteries };
    stage.current?.setCounts(panels, batteries);
  }, [panels, batteries]);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    // The browser's top layer sits above the site header and chat button, whatever their z-index.
    const el = frame.current;
    if (el && "showPopover" in el) {
      el.setAttribute("popover", "manual");
      el.showPopover();
    }
    return () => {
      if (el?.hasAttribute("popover")) {
        el.hidePopover();
        el.removeAttribute("popover");
      }
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [full]);

  const kw = (panels * model.panelWatts) / 1000;
  return (
    <div ref={frame} className={`r3 ${full ? "is-full" : ""}`}>
      {failed ? (
        <p className="r3-failed">Your browser can&apos;t show the 3D view. The numbers are still right.</p>
      ) : (
        <div ref={host} className="r3-stage" role="img" aria-label={`3D model of ${model.example ? "an example house" : "your house"} with ${panels} solar panels on the roof`} />
      )}
      {loading && photo && <p className="r3-loading" role="status"><span aria-hidden="true" />Loading the 3D photo of your building…</p>}
      {canPhoto ? (
        <div className="r3-views" role="radiogroup" aria-label="Choose a view">
          <button type="button" role="radio" aria-checked={photo} onClick={() => show(true)}><Camera size={17} aria-hidden="true" /> Photo</button>
          <button type="button" role="radio" aria-checked={!photo} onClick={() => show(false)}><Box size={17} aria-hidden="true" /> Model</button>
        </div>
      ) : (
        <span className="r3-tag">{model.example ? "Example building" : "Your roof"}</span>
      )}
      {photo && !loading && <p className="r3-credit"><span translate="no">Google Maps</span> {credits && <small>{credits}</small>}</p>}
      <div className="r3-tools">
        <button type="button" className="r3-size" aria-label={full ? "Exit full screen" : "Full screen"} onClick={() => setFull(!full)}>{full ? <><Minimize2 size={19} /> Exit full screen</> : <Maximize2 size={18} />}</button>
        <button type="button" className="r3-zoom" aria-label="Zoom in" onClick={() => stage.current?.zoom(0.75)}><Plus size={18} /></button>
        <button type="button" className="r3-zoom" aria-label="Zoom out" onClick={() => stage.current?.zoom(1.33)}><Minus size={18} /></button>
        <button type="button" aria-label="Turn left" onClick={() => stage.current?.turn(-1)}><RotateCcw size={18} /></button>
        <button type="button" aria-label="Turn right" onClick={() => stage.current?.turn(1)}><RotateCw size={18} /></button>
        <button type="button" aria-label="Reset view" onClick={() => stage.current?.reset()}><Home size={18} /></button>
      </div>
      <div className="r3-bar">
        <Stepper label="Panels" value={panels} min={0} max={model.panels.length} onChange={onPanels} />
        <Stepper label="Batteries" value={batteries} min={0} max={maxBatteries} onChange={onBatteries} />
        <span className="r3-kw">{kw.toFixed(1)} kW</span>
      </div>
      <style>{`
        .r3 { position: relative; width: 100%; height: 100%; min-height: 420px; border-radius: 24px; overflow: hidden; background: #dfe8ee; }
        .r3.is-full { position: fixed; inset: 0; z-index: 2000; width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; border-radius: 0; }
        .r3-stage { position: absolute; inset: 0; cursor: grab; } .r3-stage:active { cursor: grabbing; }
        .r3-failed { position: absolute; inset: 0; display: grid; place-items: center; padding: 40px; text-align: center; color: #1f1e1e; }
        .r3-tag { position: absolute; left: 16px; top: 16px; background: rgba(31,30,30,0.82); color: #fff; font-size: 14px; padding: 6px 14px; border-radius: 999px; pointer-events: none; }
        .r3-views { position: absolute; left: 14px; top: 14px; display: flex; gap: 3px; padding: 4px; border-radius: 999px; background: rgba(255,255,255,0.94); } .r3-views button { display: inline-flex; align-items: center; gap: 7px; height: 36px; padding: 0 14px; border: 0; border-radius: 999px; background: none; font: inherit; font-size: 15px; color: #1f1e1e; cursor: pointer; } .r3-views button[aria-checked="true"] { background: #1f1e1e; color: #fff; }
        .r3-loading { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; background: #dfe8ee; color: #1f1e1e; font-size: 17px; text-align: center; padding: 20px; } .r3-loading > span { width: 34px; height: 34px; border-radius: 50%; border: 3px solid rgba(31,30,30,0.14); border-top-color: #FF5938; animation: r3spin .9s linear infinite; } @keyframes r3spin { to { transform: rotate(360deg); } }
        .r3-credit { position: absolute; left: 0; right: 0; bottom: 0; padding: 3px 12px; display: flex; align-items: baseline; gap: 10px; color: #fff; background: linear-gradient(transparent, rgba(0,0,0,0.55)); pointer-events: none; } .r3-credit > span { font-family: Roboto, Arial, sans-serif; font-size: 14px; white-space: nowrap; } .r3-credit small { font-size: 11px; overflow: hidden; text-overflow: ellipsis; }
        .r3-tools { position: absolute; right: 14px; top: 14px; display: grid; gap: 6px; }
        .r3-tools button { width: 42px; height: 42px; display: grid; place-items: center; border-radius: 50%; border: 0; background: rgba(255,255,255,0.94); color: #1f1e1e; cursor: pointer; transition: background .2s, color .2s; }
        .r3-tools { justify-items: end; } .is-full .r3-size { width: auto !important; display: inline-flex; align-items: center; gap: 9px; padding: 0 18px 0 15px; border-radius: 999px; background: #1f1e1e; color: #fff; font: inherit; font-size: 16px; } .is-full .r3-size:hover { background: #FF5938; }
        .r3-tools button:hover { background: #1f1e1e; color: #fff; }
        .r3-bar { position: absolute; left: 50%; bottom: 32px; transform: translateX(-50%); display: flex; align-items: center; gap: 18px; background: #fff; border-radius: 999px; padding: 7px 20px; box-shadow: 0 12px 34px -12px rgba(0,0,0,0.4); white-space: nowrap; font-size: 15px; color: #1f1e1e; }
        .r3-step { display: flex; align-items: center; gap: 6px; } .r3-step > span { margin-right: 4px; }
        .r3-step button { width: 34px; height: 34px; border-radius: 50%; border: 0; background: #eee8e2; color: #1f1e1e; display: grid; place-items: center; cursor: pointer; } .r3-step button:hover:not(:disabled) { background: #FF5938; color: #fff; } .r3-step button:disabled { opacity: .35; cursor: default; }
        .r3-step output { min-width: 26px; text-align: center; font-variant-numeric: tabular-nums; }
        .r3-kw { padding-left: 18px; border-left: 1px solid rgba(31,30,30,0.14); font-variant-numeric: tabular-nums; }
        @media (max-width: 560px) { .r3-bar { left: 10px; right: 10px; transform: none; justify-content: space-between; gap: 4px; padding: 7px 12px; font-size: 13.5px; } .r3-step { gap: 3px; } .r3-step > span { margin-right: 1px; } .r3-step button { width: 30px; height: 30px; } .r3-step output { min-width: 20px; } .r3-kw, .r3-zoom { display: none !important; } .r3-tools button { width: 38px; height: 38px; } }
      `}</style>
    </div>
  );
}
