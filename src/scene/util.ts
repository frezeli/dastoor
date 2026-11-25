import * as THREE from 'three';

/** Scene colours. Source: the 1945 "Full Steam Ahead" booklet cover and the 1948 stamps. */
export const C = {
  skyTop: 0x5c8198,
  skyMid: 0xa7bcb3,
  horizon: 0xe9d7a4,
  cloudLight: 0xf7f0da,
  cloudShade: 0x8f9bab,

  ground: 0xd6b673,
  groundDark: 0xc09a5c,
  fieldWheat: 0xd2bd62,
  fieldGreen: 0x95a55f,
  fieldFallow: 0xb99b62,
  fieldDeep: 0x7c9355,

  ballast: 0x92836f,
  sleeper: 0x4b382d,
  rail: 0x3f3b42,
  railTop: 0xd0cabd,

  boiler: 0x3b2a36,
  smokebox: 0x231b21,
  green: 0x4b6a4a,
  greenDark: 0x3a5540,
  frame: 0x2a2227,
  red: 0xc5412c,
  brass: 0xcda349,
  steel: 0xb6b0a4,
  cream: 0xf1e7c9,

  coach: 0x8b3a30,
  coachRoof: 0xcdc4ae,
  windowDark: 0x2b2a33,

  platform: 0xcbbd9f,
  platformEdge: 0xf2ebd8,
  brick: 0x94503c,
  stucco: 0xe3d3a9,
  stone: 0xb9b3a2,
  roof: 0x5c5957,
  boardBlack: 0x1d1a1c,
  wood: 0x6a4a36,

  tree1: 0x61794a,
  tree2: 0x466042,
  tree3: 0x7d8c4f,
  trunk: 0x5a4334,

  hillFar: 0xa3b3b8,
  hillMid: 0x82978f,
  hillNear: 0x6f8564,
} as const;

let grad: THREE.DataTexture | null = null;

/** Four flat tones, as in a gouache poster. */
export function gradientMap(): THREE.DataTexture {
  if (grad) return grad;
  const data = new Uint8Array([105, 105, 105, 255, 160, 160, 160, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
  grad = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  grad.minFilter = THREE.NearestFilter;
  grad.magFilter = THREE.NearestFilter;
  grad.needsUpdate = true;
  return grad;
}

const cache = new Map<string, THREE.MeshToonMaterial>();

export function toon(color: number, side: THREE.Side = THREE.FrontSide): THREE.MeshToonMaterial {
  const key = `${color}:${side}`;
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: gradientMap(), side });
    cache.set(key, m);
  }
  return m;
}

export function toonMap(map: THREE.Texture, side: THREE.Side = THREE.FrontSide): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({ map, gradientMap: gradientMap(), side });
}

export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
}

/** Cylinder with its axis on Y. */
export function cyl(rt: number, rb: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 24): THREE.Mesh {
  return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
}

/** Cylinder with its axis on Z. */
export function cylZ(rt: number, rb: number, len: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 24): THREE.Mesh {
  const g = new THREE.CylinderGeometry(rt, rb, len, seg);
  g.rotateX(Math.PI / 2);
  return mesh(g, mat, x, y, z);
}

/** Cylinder with its axis on X. */
export function cylX(r: number, len: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20): THREE.Mesh {
  const g = new THREE.CylinderGeometry(r, r, len, seg);
  g.rotateZ(Math.PI / 2);
  return mesh(g, mat, x, y, z);
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Deterministic random numbers, so that the landscape is the same on each load. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
