import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { C, box, cyl, mesh, rng, toon, toonMap } from './util';
import { RAIL_TOP, GAUGE, ribbon, type Line } from './track';
import { facadeTexture, fieldTexture, groundTexture, nameboardTexture, signTexture, valanceTexture, yearTexture } from './textures';

const D = THREE.DoubleSide;

/** A round mass with smooth shading, so that the paint ramp gives two or three clean tones. */
function blob(radius: number, detail = 2): THREE.BufferGeometry {
  const ico = new THREE.IcosahedronGeometry(radius, detail);
  ico.deleteAttribute('normal');
  ico.deleteAttribute('uv');
  const g = mergeVertices(ico);
  g.computeVertexNormals();
  return g;
}

export function buildSky(): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color(C.skyTop) },
      mid: { value: new THREE.Color(C.skyMid) },
      hor: { value: new THREE.Color(C.horizon) },
      cl: { value: new THREE.Color(C.cloudLight) },
      cs: { value: new THREE.Color(C.cloudShade) },
      time: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 cl; uniform vec3 cs;
      uniform float time;
      varying vec3 vDir;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float a = 0.5; float s = 0.0;
        for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + vec2(17.0, 9.0); a *= 0.5; }
        return s;
      }
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = mix(hor, mid, smoothstep(0.0, 0.24, h));
        col = mix(col, top, smoothstep(0.14, 0.7, h));
        // clouds: flat shapes in two tones, drawn with long strokes
        vec2 uv = d.xz / (max(h, 0.0) + 0.24);
        uv = vec2(uv.x * 0.5 + uv.y * 0.32, uv.y - uv.x * 0.1) + vec2(time * 0.003, 0.0);
        float stroke = fbm(vec2(uv.x * 0.4 + uv.y * 0.9, uv.y * 3.2 - uv.x * 1.2));
        float n = fbm(uv * 1.15) + stroke * 0.14;
        float under = fbm(uv * 1.15 + vec2(0.05, 0.2)) + stroke * 0.14;
        float body = smoothstep(0.585, 0.615, n);
        float lit = smoothstep(0.6, 0.64, under);
        vec3 cloud = mix(cs, cl, lit);
        float fade = smoothstep(0.03, 0.2, h);
        col = mix(col, cloud, body * fade);
        float wisp = smoothstep(0.58, 0.68, fbm(vec2(uv.x * 0.22 + uv.y * 0.5, uv.y * 2.6 - uv.x * 0.9) + 31.0));
        col = mix(col, cl, wisp * 0.42 * smoothstep(0.18, 0.5, h) * (1.0 - body));
        if (h < 0.0) col = hor;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), mat);
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  return sky;
}

export function buildGround(total: number): THREE.Mesh {
  const t = groundTexture();
  const size = Math.max(12000, total + 7000);
  t.repeat.set(size / 316, size / 316);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), toonMap(t));
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, 0, total / 2);
  m.receiveShadow = true;
  return m;
}

/** Ridges at the horizon. Flat paint, lighter at the foot. */
export function buildHills(line: Line, total: number): THREE.Group {
  const g = new THREE.Group();
  const horizon = new THREE.Color(C.horizon);
  const layers: [number, number, number, number, number][] = [
    // lateral, base height, colour, seed, haze
    [1250, 150, C.hillFar, 3, 0.55],
    [900, 105, C.hillMid, 9, 0.4],
    [640, 62, C.hillNear, 21, 0.25],
    [-1300, 60, C.hillFar, 33, 0.6],
  ];
  for (const [lat, base, colour, seed, haze] of layers) {
    const r = rng(seed);
    const ph = [r() * 9, r() * 9, r() * 9, r() * 9];
    const pos: number[] = [];
    const col: number[] = [];
    const top = new THREE.Color(colour);
    const foot = top.clone().lerp(horizon, 0.75);
    const mid = top.clone().lerp(horizon, haze);
    const h = (s: number) =>
      base * (0.5 + 0.26 * Math.sin(s / 330 + ph[0]) + 0.16 * Math.sin(s / 121 + ph[1]) + 0.09 * Math.sin(s / 47 + ph[2]) + 0.05 * Math.sin(s / 19 + ph[3]));
    const step = 26;
    let prev: THREE.Vector3 | null = null;
    let prevH = 0;
    for (let s = -1500; s <= total + 650; s += step) {
      const f = line.frame(s);
      const p = f.p.clone().addScaledVector(f.left, lat);
      const hh = Math.max(6, h(s));
      if (prev) {
        pos.push(prev.x, 0, prev.z, p.x, 0, p.z, prev.x, prevH, prev.z);
        pos.push(p.x, 0, p.z, p.x, hh, p.z, prev.x, prevH, prev.z);
        for (const c of [foot, foot, mid, foot, mid, mid]) col.push(c.r, c.g, c.b);
      }
      prev = p;
      prevH = hh;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: D, fog: false }));
    m.frustumCulled = false;
    g.add(m);
  }
  return g;
}

/** Fields, trees, bushes and houses. */
export function buildLand(line: Line, total: number, stationS: number[]): THREE.Group {
  const g = new THREE.Group();
  let r = rng(1947);
  const dummy = new THREE.Object3D();
  // The first prototype had eight stations. The counts below grow with the length of the line.
  const scale = Math.max(1, total / 2440);
  // keep the station and the camera positions beside it clear
  const nearStation = (s: number, l: number) =>
    stationS.some((x) => s > x - 130 && s < x + 70) && ((l > 0 && l < 34) || (l < 0 && l > -96));

  // fields, one in each cell of a grid. They are flat, so they can lie near the track.
  const fieldCols = [C.fieldWheat, C.fieldGreen, C.fieldFallow, C.fieldDeep, C.fieldWheat, C.fieldFallow];
  const cells: [number, number, number][] = [];
  for (let s = -500; s < total + 500; s += 110) {
    for (const side of [1, -1]) {
      for (let ring = 0; ring < 6; ring++) cells.push([s, side * (46 + ring * 86), ring]);
    }
  }
  const fieldGeo = new THREE.PlaneGeometry(1, 1);
  fieldGeo.rotateX(-Math.PI / 2);
  const fieldMat = new THREE.MeshToonMaterial({ map: fieldTexture(), gradientMap: toon(0xffffff).gradientMap, alphaTest: 0.5 });
  const fields = new THREE.InstancedMesh(fieldGeo, fieldMat, cells.length);
  const colour = new THREE.Color();
  let n = 0;
  for (const [s, l, ring] of cells) {
    // The two rings on the camera side are always full: they are the foreground of the wide views.
    // A cell that the main sequence leaves out takes its own numbers, so that the rest of the land does not move.
    const skipped = r() < 0.3;
    const near = l < 0 && ring < 2;
    if (skipped && !near) continue;
    // keep the platform side of each station clear
    if (ring === 0 && l > 0 && stationS.some((x) => s > x - 190 && s < x + 110)) continue;
    const main = r;
    if (skipped) r = rng(Math.abs(Math.round(s * 7 + l * 13)) + 5);
    const w = 46 + r() * (ring === 0 ? 20 : 30);
    const d = 56 + r() * 40;
    line.place(dummy, s + r() * 8, l + (r() - 0.5) * 8, 0.04 + ring * 0.004, (r() - 0.5) * 0.34);
    dummy.scale.set(w, 1, d);
    dummy.updateMatrix();
    fields.setMatrixAt(n, dummy.matrix);
    fields.setColorAt(n, colour.setHex(fieldCols[Math.floor(r() * fieldCols.length)]));
    n++;
    r = main;
  }
  fields.count = n;
  fields.receiveShadow = true;
  g.add(fields);
  dummy.scale.set(1, 1, 1);

  // grass in small tufts. It breaks the flat ground in the wide views.
  const tuftGeo = blob(0.5, 1);
  tuftGeo.scale(1, 0.7, 1);
  tuftGeo.translate(0, 0.2, 0);
  const TUFT = Math.round(3200 * scale);
  const tufts = new THREE.InstancedMesh(tuftGeo, toon(0xffffff), TUFT);
  const tuftCols = [0xb9a659, 0xa89c55, 0xc8b56c, 0x8f9a55, 0xb39a52];
  for (let i = 0; i < TUFT; i++) {
    const s = -260 + r() * (total + 760);
    const far = r();
    const l = (r() > 0.5 ? 1 : -1) * (3.7 + far * far * 170);
    const onPlatform = l > 0 && l < 20 && stationS.some((x) => s > x - 100 && s < x + 22);
    const k = onPlatform ? 0 : 0.35 + r() * 0.55;
    line.place(dummy, s, l, 0, r() * 6);
    dummy.scale.set(k * (1 + r() * 1.6), k * (0.5 + r() * 0.6), k * (1 + r() * 1.6));
    dummy.updateMatrix();
    tufts.setMatrixAt(i, dummy.matrix);
    tufts.setColorAt(i, colour.setHex(tuftCols[Math.floor(r() * tuftCols.length)]));
  }
  g.add(tufts);
  dummy.scale.set(1, 1, 1);

  // trees
  const crown: THREE.BufferGeometry[] = [];
  for (const [x, y, z, rad] of [
    [0, 5.2, 0, 2.6],
    [1.5, 4.5, 0.6, 1.9],
    [-1.3, 4.6, -0.7, 2.0],
    [0.2, 6.6, -0.4, 1.7],
    [-0.6, 5.6, 1.3, 1.6],
  ]) {
    const part = blob(rad);
    part.translate(x, y, z);
    crown.push(part);
  }
  const crownGeo = mergeGeometries(crown)!;
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 4.2, 7);
  trunkGeo.translate(0, 2.1, 0);
  const COUNT = Math.round(760 * scale);
  const crowns = new THREE.InstancedMesh(crownGeo, toon(0xffffff), COUNT);
  const trunks = new THREE.InstancedMesh(trunkGeo, toon(C.trunk), COUNT);
  const treeCols = [C.tree1, C.tree2, C.tree3, C.tree1];
  n = 0;
  let guard = 0;
  while (n < COUNT && guard++ < COUNT * 8) {
    const s = -420 + r() * (total + 900);
    const far = r();
    const l = (r() > 0.5 ? 1 : -1) * (17 + far * far * 430);
    // l from -96 to -150 stays clear: the wide camera positions are there
    if (nearStation(s, l) || (l < -96 && l > -150)) continue;
    const k = 0.7 + r() * 1.1;
    const flat = r() > 0.6;
    line.place(dummy, s, l, 0, r() * 6);
    dummy.scale.set(k * (flat ? 1.5 : 1), k * (flat ? 0.72 : 1), k * (flat ? 1.5 : 1));
    dummy.updateMatrix();
    crowns.setMatrixAt(n, dummy.matrix);
    trunks.setMatrixAt(n, dummy.matrix);
    crowns.setColorAt(n, colour.setHex(treeCols[Math.floor(r() * treeCols.length)]));
    n++;
  }
  crowns.count = trunks.count = n;
  crowns.castShadow = trunks.castShadow = true;
  g.add(crowns, trunks);

  // low bushes at the edge of the ballast
  const bushGeo = blob(1);
  bushGeo.scale(1, 0.62, 1);
  const BUSH = Math.round(520 * scale);
  const bushes = new THREE.InstancedMesh(bushGeo, toon(0xffffff), BUSH);
  n = 0;
  guard = 0;
  while (n < BUSH && guard++ < BUSH * 8) {
    const s = -120 + r() * (total + 500);
    const l = (r() > 0.5 ? 1 : -1) * (4.6 + r() * 16);
    if (nearStation(s, l) || (l < 0 && l > -5)) continue;
    const k = 0.5 + r() * 1.1;
    line.place(dummy, s, l, k * 0.3, r() * 6);
    dummy.scale.set(k * (1 + r()), k, k * (1 + r()));
    dummy.updateMatrix();
    bushes.setMatrixAt(n, dummy.matrix);
    bushes.setColorAt(n, colour.setHex(r() > 0.5 ? C.tree3 : 0xa39a58));
    n++;
  }
  bushes.count = n;
  bushes.castShadow = true;
  g.add(bushes);
  dummy.scale.set(1, 1, 1);

  // houses in small groups
  const houseGeo = new THREE.BoxGeometry(1, 1, 1);
  houseGeo.translate(0, 0.5, 0);
  const HOUSE = Math.round(150 * scale);
  const houses = new THREE.InstancedMesh(houseGeo, toon(0xffffff), HOUSE);
  const wallCols = [0xf0e6c8, 0xe6d3a3, 0xd9b98a, 0xf4ecd8, 0xc98f6a];
  n = 0;
  for (let c = 0; c < Math.round(26 * scale) && n < HOUSE; c++) {
    const cs = -200 + r() * (total + 600);
    const cl = (r() > 0.5 ? 1 : -1) * (70 + r() * 260);
    const m = 3 + Math.floor(r() * 4);
    for (let i = 0; i < m && n < HOUSE; i++) {
      line.place(dummy, cs + (r() - 0.5) * 46, cl + (r() - 0.5) * 40, 0, Math.floor(r() * 2) * (Math.PI / 2) + (r() - 0.5) * 0.2);
      dummy.scale.set(7 + r() * 8, 3.4 + r() * 3.4, 6 + r() * 6);
      dummy.updateMatrix();
      houses.setMatrixAt(n, dummy.matrix);
      houses.setColorAt(n, colour.setHex(wallCols[Math.floor(r() * wallCols.length)]));
      n++;
    }
  }
  houses.count = n;
  houses.castShadow = true;
  g.add(houses);
  return g;
}

/** Telegraph poles and wires on the right side of the track. */
export function buildPoles(line: Line, s0: number, s1: number, stationS: number[]): THREE.Group {
  const g = new THREE.Group();
  const L = -12.5;
  const gap = 46;
  const parts: THREE.BufferGeometry[] = [];
  const post = new THREE.CylinderGeometry(0.11, 0.17, 8.4, 8);
  post.translate(0, 4.2, 0);
  parts.push(post);
  for (const y of [7.7, 7.05]) {
    const arm = new THREE.BoxGeometry(2.3, 0.1, 0.1);
    arm.translate(0, y, 0);
    parts.push(arm);
  }
  const poleGeo = mergeGeometries(parts)!;
  const count = Math.floor((s1 - s0) / gap);
  const poles = new THREE.InstancedMesh(poleGeo, toon(C.wood), count);
  const caps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.07, 0.16, 6), new THREE.MeshBasicMaterial({ color: C.cream }), count * 4);
  const dummy = new THREE.Object3D();
  const wire: number[] = [];
  const tips = [
    [-1.05, 7.75],
    [1.05, 7.75],
    [-1.05, 7.1],
    [1.05, 7.1],
  ];
  let prev: THREE.Vector3[] | null = null;
  let made = 0;
  for (let k = 0; k < count; k++) {
    const s = s0 + k * gap;
    // no pole in the middle of a station view, and none in front of the camera of zoom level 2
    // Branch tracks of an era can lie beside the train, so the clear part is long.
    if (stationS.some((x) => s > x - 72 && s < x + 46)) continue;
    const i = made++;
    line.place(dummy, s, L, 0);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);
    const f = line.frame(s);
    const now = tips.map(([dx, y]) => f.p.clone().addScaledVector(f.left, L + dx).setY(y + 0.12));
    now.forEach((p, j) => {
      dummy.position.copy(p);
      dummy.position.y -= 0.02;
      dummy.updateMatrix();
      caps.setMatrixAt(i * 4 + j, dummy.matrix);
    });
    if (prev) {
      for (let w = 0; w < 4; w++) {
        const a = prev[w];
        const b = now[w];
        const N = 8;
        for (let j = 0; j < N; j++) {
          const t0 = j / N;
          const t1 = (j + 1) / N;
          const sag = (t: number) => -(a.distanceTo(b) / 42) * 4 * t * (1 - t);
          wire.push(a.x + (b.x - a.x) * t0, a.y + (b.y - a.y) * t0 + sag(t0), a.z + (b.z - a.z) * t0);
          wire.push(a.x + (b.x - a.x) * t1, a.y + (b.y - a.y) * t1 + sag(t1), a.z + (b.z - a.z) * t1);
        }
      }
    }
    prev = now;
  }
  poles.count = made;
  caps.count = made * 4;
  poles.castShadow = true;
  g.add(poles, caps);
  const wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
  g.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x3a3238 })));
  return g;
}

/** Where the nameboard of a station stands, relative to the stop position of the train. */
export const BOARD = { ds: -3, l: 12.4, y: 6.9, yaw: -1.09, w: 7.6, h: 3.17 };

export interface Signal {
  s: number;
  arm: THREE.Object3D;
}

const VARIANTS: [string, string, string][] = [
  ['#94503c', '#6d3527', '#b56a50'],
  ['#e3d3a9', '#bfa978', '#f3e8c6'],
  ['#b9b3a2', '#8d8778', '#d6d1c2'],
];

const facades = new Map<string, THREE.Material>();
/** One wall texture for each wall colour. Thirty stations share six textures. */
function facade(base: string, dark: string, light: string, seed: number, bays: number): THREE.Material {
  const key = `${base}:${bays}`;
  let m = facades.get(key);
  if (!m) {
    m = toonMap(facadeTexture(base, dark, light, seed, bays));
    facades.set(key, m);
  }
  return m;
}

/**
 * Places at a station where a blip of zoom level 2 can stand: distance along the track from the stop position,
 * lateral offset (left is positive) and height.
 */
export const ANCHORS: [number, number, number][] = [
  [BOARD.ds, BOARD.l, BOARD.y], // nameboard
  [-1.5, 0, 3.4], // front of the locomotive
  [-10, 0, 4.6], // cab
  [-34, 6.4, 6.9], // canopy
  [-44, 15.2, 12.2], // tower of the building
  [-27, 0, 4.6], // first coach
  [-16, 8.6, 5.5], // lamp
  [-12, 3.4, 5.9], // water column
  [-4.6, 6.2, 3.4], // small object of the era, on the platform
  [-52, 11, 4.6], // wall of the building
  [10, 6, 1.7], // end of the platform
  [-45, 0, 4.6], // second coach
  [7, 0, 0.9], // track in front of the train
  [-19, 15.4, 5.6], // large board of the era, behind the platform
  [-60, 15.2, 7.6], // far end of the building
  [-72, 60, 24], // sky above the fields
];

/** One station: platform, building, canopy, nameboards, lamps, water column and signal. */
export function buildStation(line: Line, s: number, en: string, ur: string, index: number, signals: Signal[], board: 'black' | 'white' = 'black'): THREE.Group {
  const g = new THREE.Group();
  const PT = 1.12;
  const a = s - 96;
  const b = s + 18;

  const platform = new THREE.Mesh(
    ribbon(line, a, b, 4, [
      [2.12, 0],
      [2.12, PT],
      [10.4, PT],
      [10.4, 0],
    ]),
    toon(C.platform, D),
  );
  platform.receiveShadow = true;
  g.add(platform);
  g.add(
    new THREE.Mesh(
      ribbon(line, a, b, 4, [
        [2.14, PT + 0.012],
        [2.62, PT + 0.012],
      ]),
      new THREE.MeshBasicMaterial({ color: C.platformEdge, side: D }),
    ),
  );

  const put = (obj: THREE.Object3D, ds: number, l: number, y = 0, yaw = 0) => {
    line.place(obj, s + ds, l, y, yaw);
    g.add(obj);
    return obj;
  };

  // building
  const [base, dark, light] = VARIANTS[index % VARIANTS.length];
  const wall = toon(new THREE.Color(base).getHex());
  const b1 = new THREE.Group();
  b1.add(box(8, 6.6, 30, wall, 0, 3.3, 0));
  b1.add(box(8.6, 0.4, 30.6, toon(C.cream), 0, 6.8, 0));
  b1.add(box(8.2, 3.2, 9, wall, 0, 8.4, 0));
  b1.add(box(8.8, 0.4, 9.6, toon(C.cream), 0, 10.2, 0));
  const front = mesh(new THREE.PlaneGeometry(30, 6.6), facade(base, dark, light, 4, 9), -4.02, 3.3, 0);
  front.rotation.y = -Math.PI / 2;
  b1.add(front);
  const upper = mesh(new THREE.PlaneGeometry(9, 3.2), facade(base, dark, light, 40, 3), -4.12, 8.4, 0);
  upper.rotation.y = -Math.PI / 2;
  b1.add(upper);
  put(b1, -44, 15.2, PT);

  const boardTex = nameboardTexture(en, ur, board);
  const boardM = new THREE.MeshBasicMaterial({ map: boardTex });

  // canopy
  const can = new THREE.Group();
  const CL = 46;
  can.add(box(8.4, 0.2, CL, toon(C.roof), 0, 5.1, 0));
  const val = valanceTexture();
  val.repeat.set(6, 1);
  const valM = new THREE.MeshBasicMaterial({ map: val, transparent: true, alphaTest: 0.5, side: D });
  for (const x of [-4.2, 4.2]) {
    const v = new THREE.Mesh(new THREE.PlaneGeometry(CL, 0.8), valM);
    v.rotation.y = Math.PI / 2;
    v.position.set(x, 4.62, 0);
    can.add(v);
  }
  for (let z = -CL / 2 + 2; z <= CL / 2 - 2; z += 10.5) {
    for (const x of [-3.4, 3.4]) {
      can.add(cyl(0.1, 0.13, 5, toon(C.greenDark), x, 2.5, z, 10));
      can.add(box(0.5, 0.12, 0.5, toon(C.greenDark), x, 4.94, z));
    }
  }
  // the date again, painted on the canopy roof. It reads in the view from above.
  const roofText = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 3.42), boardM);
  roofText.rotation.x = -Math.PI / 2;
  roofText.position.set(0, 5.22, 14);
  can.add(roofText);
  put(can, -44, 6.4, PT);

  // nameboard: the date. It stands on tall posts behind the platform, so that it reads over the train.
  const run = new THREE.Group();
  for (const side of [0, Math.PI]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), boardM);
    p.rotation.y = side;
    p.position.z = side === 0 ? 0.1 : -0.1;
    run.add(p);
  }
  run.add(box(BOARD.w + 0.12, BOARD.h + 0.12, 0.18, toon(C.boardBlack), 0, 0, 0));
  for (const x of [-BOARD.w / 2 - 0.2, BOARD.w / 2 + 0.2]) run.add(box(0.3, BOARD.y + BOARD.h / 2 + 0.3, 0.3, toon(C.boardBlack), x, -(BOARD.y - BOARD.h / 2 - 0.3) / 2, 0));
  put(run, BOARD.ds, BOARD.l, BOARD.y, BOARD.yaw);

  // lamps and benches
  for (const ds of [-88, -70, -16]) {
    const lamp = new THREE.Group();
    lamp.add(cyl(0.07, 0.11, 4.2, toon(C.greenDark), 0, 2.1, 0, 8));
    lamp.add(box(0.9, 0.07, 0.07, toon(C.greenDark), -0.4, 4.1, 0));
    lamp.add(mesh(new THREE.SphereGeometry(0.26, 12, 8), new THREE.MeshBasicMaterial({ color: C.cream }), -0.8, 3.86, 0));
    put(lamp, ds, 8.6, PT);
  }
  for (const ds of [-80, -8]) {
    const bench = new THREE.Group();
    bench.add(box(0.6, 0.1, 2.4, toon(C.wood), 0, 0.5, 0));
    bench.add(box(0.1, 0.6, 2.4, toon(C.wood), 0.3, 0.85, 0));
    for (const z of [-1, 1]) bench.add(box(0.5, 0.5, 0.1, toon(C.frame), 0, 0.25, z));
    put(bench, ds, 8.9, PT);
  }

  // water column for the locomotive
  const col = new THREE.Group();
  col.add(cyl(0.16, 0.22, 4.4, toon(C.greenDark), 0, 2.2, 0, 12));
  col.add(box(2.0, 0.22, 0.22, toon(C.greenDark), -0.9, 4.3, 0));
  col.add(cyl(0.12, 0.09, 1.2, toon(C.frame), -1.8, 3.7, 0, 10));
  put(col, -12, 3.4, PT);

  // semaphore signal past the platform, on the right side
  const sig = new THREE.Group();
  sig.add(box(0.2, 8.6, 0.2, toon(C.cream), 0, 4.3, 0));
  sig.add(box(0.5, 0.1, 0.5, toon(C.frame), 0, 8.65, 0));
  const arm = new THREE.Group();
  arm.add(box(1.9, 0.34, 0.06, toon(C.red), 0.85, 0, 0));
  arm.add(box(0.2, 0.36, 0.07, new THREE.MeshBasicMaterial({ color: C.cream }), 1.35, 0, 0));
  arm.add(box(0.36, 0.5, 0.08, toon(C.frame), -0.2, 0, 0));
  arm.position.set(0.12, 7.9, 0.16);
  sig.add(arm);
  put(sig, 40, -4.6, 0, Math.PI);
  signals.push({ s, arm });

  return g;
}

/** The end of the built track: a buffer stop, loose rails and a notice. */
export function buildTerminus(line: Line, s: number): THREE.Group {
  const g = new THREE.Group();
  const put = (obj: THREE.Object3D, ds: number, l: number, y = 0, yaw = 0) => {
    line.place(obj, s + ds, l, y, yaw);
    g.add(obj);
    return obj;
  };
  const stop = new THREE.Group();
  for (const x of [GAUGE / 2, -GAUGE / 2]) {
    stop.add(box(0.2, 1.5, 0.2, toon(C.rail), x, 0.75, 0));
    const brace = box(0.14, 2.0, 0.14, toon(C.rail), x, 0.72, -0.72);
    brace.rotation.x = -0.8;
    stop.add(brace);
  }
  stop.add(box(3.0, 0.5, 0.26, toon(C.red), 0, 1.28, 0.16));
  stop.add(box(0.8, 0.52, 0.27, new THREE.MeshBasicMaterial({ color: C.cream }), 0, 1.28, 0.165));
  put(stop, 0.6, 0, RAIL_TOP);

  const pile = new THREE.Group();
  for (let i = 0; i < 5; i++) pile.add(box(0.14, 0.16, 13, toon(C.rail), -0.4 + i * 0.2, 0.1 + (i % 2) * 0.17, (i % 3) * 0.4));
  pile.add(box(1.6, 0.14, 0.28, toon(C.sleeper), 0, 0.02, -4));
  pile.add(box(1.6, 0.14, 0.28, toon(C.sleeper), 0, 0.02, 4));
  put(pile, -16, -5.4, 0.1, 0.05);

  const stack = new THREE.Group();
  for (let i = 0; i < 12; i++) stack.add(box(2.75, 0.14, 0.27, toon(C.sleeper), 0, 0.08 + Math.floor(i / 4) * 0.16, ((i % 4) - 1.5) * 0.34));
  put(stack, -26, 5.2, 0.05, 1.2);

  const sign = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ map: signTexture('TRACK UNDER\nCONSTRUCTION', 'زیرِ تعمیر') });
  for (const side of [0, Math.PI]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), m);
    p.rotation.y = side;
    p.position.z = side === 0 ? 0.08 : -0.08;
    sign.add(p);
  }
  sign.add(box(6.1, 3.1, 0.14, toon(C.boardBlack), 0, 0, 0));
  for (const x of [-2.6, 2.6]) sign.add(box(0.2, 4.6, 0.2, toon(C.boardBlack), x, -2.0, 0));
  put(sign, -7, 5.6, 4.3, -0.5);
  return g;
}

/** Year numerals that stand in the fields on the left side of the track. */
export function buildYear(line: Line, s: number, text: string): THREE.Mesh {
  const W = 118;
  const H = (W * 900) / 2048;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H),
    new THREE.MeshBasicMaterial({ map: yearTexture(text), transparent: true, alphaTest: 0.08 }),
  );
  line.place(m, s, 78, H / 2 - 4, -Math.PI / 2);
  return m;
}

/** A road that crosses the track on the level. */
export function buildCrossing(line: Line, s: number): THREE.Group {
  const g = new THREE.Group();
  const roadM = toon(0xe6d19a);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(760, 6.4), roadM);
  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.09;
  road.receiveShadow = true;
  g.add(road);
  const hump = box(7.4, 0.36, 6.4, roadM, 0, 0.19, 0);
  hump.castShadow = false;
  g.add(hump);
  g.add(box(GAUGE - 0.24, 0.07, 6.2, toon(C.wood), 0, RAIL_TOP - 0.05, 0));
  for (const x of [GAUGE / 2 + 0.62, -GAUGE / 2 - 0.62]) g.add(box(0.95, 0.07, 6.2, toon(C.wood), x, RAIL_TOP - 0.07, 0));
  // posts on the platform side only: the cameras travel on the other side
  for (const x of [5.2]) {
    for (const z of [4.2, -4.2]) {
      g.add(box(0.26, 1.3, 0.26, new THREE.MeshBasicMaterial({ color: C.cream }), x, 0.65, z));
      g.add(box(0.28, 0.3, 0.28, toon(C.red), x, 1.05, z));
    }
  }
  line.place(g, s, 0, 0);
  return g;
}
