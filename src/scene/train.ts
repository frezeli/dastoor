import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { C, box, cyl, cylX, cylZ, mesh, toon, toonMap } from './util';
import { GAUGE, RAIL_TOP, type Line } from './track';
import { boilerTexture, cabSideTexture, coachSideTexture, plateTexture, tenderSideTexture } from './textures';

const HALF = GAUGE / 2;
const D = THREE.DoubleSide;

interface Spinner {
  obj: THREE.Object3D;
  r: number;
  phase: number;
}

/** A spoked wheel. Its axle is on X. */
function wheel(R: number, spokes: number, w = 0.16, counterweight = false, pin = 0): THREE.Group {
  const g = new THREE.Group();
  const steel: THREE.BufferGeometry[] = [];
  const tread = new THREE.CylinderGeometry(R, R, w, 40, 1, true);
  tread.rotateZ(Math.PI / 2);
  steel.push(tread);
  for (const side of [1, -1]) {
    const ring = new THREE.RingGeometry(R * 0.82, R, 40);
    ring.rotateY((side * Math.PI) / 2);
    ring.translate((side * w) / 2, 0, 0);
    steel.push(ring);
  }
  g.add(mesh(mergeGeometries(steel)!, toon(C.steel, D)));

  const dark: THREE.BufferGeometry[] = [];
  for (let i = 0; i < spokes / 2; i++) {
    const bar = new THREE.BoxGeometry(0.06, R * 1.66, 0.075);
    bar.rotateX((i * Math.PI * 2) / spokes);
    dark.push(bar);
  }
  const hub = new THREE.CylinderGeometry(R * 0.21, R * 0.21, w * 1.5, 18);
  hub.rotateZ(Math.PI / 2);
  dark.push(hub);
  const inner = new THREE.CylinderGeometry(R * 0.84, R * 0.84, w * 0.5, 40, 1, true);
  inner.rotateZ(Math.PI / 2);
  dark.push(inner);
  if (counterweight) {
    for (const side of [1, -1]) {
      const cw = new THREE.RingGeometry(R * 0.42, R * 0.83, 14, 1, Math.PI * 1.5 - 0.62, 1.24);
      cw.rotateY((side * Math.PI) / 2);
      cw.translate(side * (w / 2 + 0.005), 0, 0);
      dark.push(cw);
    }
  }
  g.add(mesh(mergeGeometries(dark)!, toon(C.frame, D)));
  if (pin > 0) {
    for (const side of [1, -1]) g.add(cylX(0.075, 0.2, toon(C.steel), side * (w / 2 + 0.1), pin, 0, 12));
  }
  return g;
}

function buffer(mat: THREE.Material, x: number, y: number, z: number, dir: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  g.add(cylZ(0.09, 0.11, 0.4, toon(C.frame), 0, 0, dir * 0.2, 12));
  g.add(cylZ(0.25, 0.25, 0.07, mat, 0, 0, dir * 0.42, 20));
  g.position.set(x, y, z);
  return g;
}

/** Put a bar of unit length (on Z) between two points of one side plane. */
function span(bar: THREE.Object3D, x: number, y0: number, z0: number, y1: number, z1: number): void {
  const dy = y1 - y0;
  const dz = z1 - z0;
  bar.position.set(x, (y0 + y1) / 2, (z0 + z1) / 2);
  bar.rotation.x = Math.atan2(-dy, dz);
  bar.scale.z = Math.max(0.01, Math.hypot(dy, dz));
}

/** The part of a disc above a chord: a wheel splasher. It lies in the Y-Z plane. */
function splasher(r: number, cut: number, depth: number): THREE.BufferGeometry {
  const a = Math.asin(cut / r);
  const shape = new THREE.Shape();
  shape.absarc(0, 0, r, a, Math.PI - a, false);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 20 });
  g.translate(0, 0, -depth / 2);
  g.rotateY(Math.PI / 2);
  return g;
}

export interface Vehicle {
  group: THREE.Group;
  /** Distance from the front of the train to the centre of this vehicle. */
  offset: number;
  /** Half of the distance between the two points that hold the vehicle on the curve. */
  base: number;
}

export interface Train {
  root: THREE.Group;
  length: number;
  chimney: THREE.Object3D;
  cylinders: THREE.Object3D[];
  /** Put the train with its front at distance s. */
  setDistance(line: Line, s: number): void;
}

const R_DRIVE = 0.98;
const PIN = 0.36;
const ROD = 3.45;

function buildLoco(spinners: Spinner[], onUpdate: ((phi: number) => void)[]): { group: THREE.Group; chimney: THREE.Object3D; cylinders: THREE.Object3D[] } {
  const g = new THREE.Group();
  const plainM = toon(C.boiler);
  const boilerM = toonMap(boilerTexture('#3b2a36', '#241821', '#75606c', 3));
  const smokeM = toonMap(boilerTexture('#231b21', '#120d11', '#57474f', 9));
  const frameM = toon(C.frame);
  const greenM = toon(C.green);
  const brassM = toon(C.brass);
  const steelM = toon(C.steel);
  const redM = toon(C.red);
  const creamM = new THREE.MeshBasicMaterial({ color: C.cream });

  // frames and running plate
  g.add(box(1.5, 0.95, 10.6, frameM, 0, 1.08, 0.7));
  g.add(box(2.72, 0.1, 10.9, frameM, 0, 1.62, 0.75));
  g.add(box(2.76, 0.16, 10.9, redM, 0, 1.5, 0.75)); // valance, lined in red

  // boiler
  const BY = 2.95;
  g.add(cylZ(1.02, 1.02, 5.6, boilerM, 0, BY, 1.8, 36));
  g.add(cylZ(1.07, 1.07, 1.45, smokeM, 0, BY, 5.32, 36));
  for (const z of [-0.2, 1.0, 2.2, 3.4, 4.58]) {
    g.add(mesh(new THREE.TorusGeometry(1.035, 0.028, 8, 40), toon(0x7a6874), 0, BY, z));
  }
  // smokebox door
  const door = mesh(new THREE.SphereGeometry(1.6, 32, 12, 0, Math.PI * 2, 0, 0.636), smokeM, 0, BY, 4.753);
  door.rotation.x = Math.PI / 2;
  g.add(door);
  g.add(mesh(new THREE.TorusGeometry(0.99, 0.045, 8, 40), steelM, 0, BY, 6.05));
  g.add(mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 30), steelM, 0, BY, 6.3));
  g.add(cylZ(0.07, 0.07, 0.12, steelM, 0, BY, 6.38, 10));
  g.add(box(0.05, 0.5, 0.04, steelM, 0, BY, 6.4));
  for (const y of [BY + 0.45, BY - 0.45]) g.add(box(0.95, 0.06, 0.05, steelM, -0.42, y, 6.26));

  // headlamp
  g.add(cylZ(0.24, 0.24, 0.34, frameM, 0, BY + 1.3, 5.85, 18));
  g.add(cylZ(0.2, 0.2, 0.02, creamM, 0, BY + 1.3, 6.03, 18));
  g.add(box(0.14, 0.2, 0.3, frameM, 0, BY + 1.12, 5.8));

  // chimney, domes, safety valves
  g.add(cyl(0.3, 0.37, 0.72, smokeM, 0, BY + 1.38, 5.35));
  g.add(cyl(0.4, 0.31, 0.13, smokeM, 0, BY + 1.8, 5.35));
  const chimney = new THREE.Object3D();
  chimney.position.set(0, BY + 1.9, 5.35);
  g.add(chimney);
  g.add(cyl(0.44, 0.48, 0.36, brassM, 0, BY + 1.14, 2.7));
  const dome = mesh(new THREE.SphereGeometry(0.44, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), brassM, 0, BY + 1.32, 2.7);
  g.add(dome);
  g.add(cyl(0.3, 0.34, 0.3, plainM, 0, BY + 1.12, 0.9));
  g.add(mesh(new THREE.SphereGeometry(0.3, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), plainM, 0, BY + 1.27, 0.9));
  for (const x of [0.17, -0.17]) g.add(cyl(0.07, 0.09, 0.42, brassM, x, BY + 1.2, -0.7, 10));

  // firebox
  g.add(box(2.16, 2.05, 2.1, plainM, 0, BY - 0.12, -2.05));
  g.add(box(2.2, 0.08, 2.14, toon(0x7a6874), 0, BY + 0.9, -2.05));

  // handrails
  for (const sx of [1, -1]) {
    g.add(cylZ(0.028, 0.028, 6.6, steelM, sx * 1.1, BY + 0.5, 2.3, 8));
    for (const z of [-0.6, 1.4, 3.4, 5.2]) g.add(cylX(0.03, 0.12, steelM, sx * 1.06, BY + 0.5, z, 8));
  }

  // pipes and fittings on the boiler
  const copperM = toon(0xb7683c);
  g.add(cylZ(0.065, 0.065, 6.9, copperM, -1.09, BY + 0.12, 2.0, 10)); // ejector pipe, right side
  g.add(cylZ(0.04, 0.04, 4.6, copperM, 1.08, BY + 0.05, 0.6, 8)); // feed pipe, left side
  for (const sx of [1, -1]) {
    g.add(box(0.05, 0.1, 4.3, steelM, sx * 1.1, BY - 0.24, -0.75)); // reversing rod
    const sand = cyl(0.03, 0.03, 1.5, copperM, sx * 0.66, BY + 0.38, 0.9, 6);
    sand.rotation.z = sx * -0.62;
    g.add(sand);
    g.add(cyl(0.03, 0.03, 0.75, copperM, sx * 1.06, 2.0, 0.9, 6));
    // washout plugs on the firebox
    for (const z of [-2.7, -2.05, -1.4]) g.add(cylX(0.06, 0.04, brassM, sx * 1.09, BY + 0.55, z, 8));
  }
  // air pump on the right side of the smokebox
  g.add(cyl(0.19, 0.19, 0.5, plainM, -1.24, BY - 0.02, 4.05, 14));
  g.add(cyl(0.15, 0.15, 0.42, plainM, -1.24, BY - 0.56, 4.05, 14));
  g.add(cyl(0.21, 0.21, 0.06, brassM, -1.24, BY + 0.25, 4.05, 14));
  g.add(cyl(0.21, 0.21, 0.05, brassM, -1.24, BY - 0.3, 4.05, 14));
  // lubricator
  g.add(box(0.3, 0.26, 0.4, brassM, -1.2, 1.82, 3.2));

  // cab
  const cabTex = toonMap(cabSideTexture());
  g.add(box(2.86, 2.5, 1.95, greenM, 0, 2.92, -4.08));
  for (const sx of [1, -1]) {
    const side = mesh(new THREE.PlaneGeometry(1.95, 2.5), cabTex, sx * 1.436, 2.92, -4.08);
    side.rotation.y = (sx * Math.PI) / 2;
    g.add(side);
    // front window
    g.add(cylZ(0.2, 0.2, 0.03, toon(C.windowDark), sx * 1.12, 3.72, -3.1, 16));
    g.add(mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 20), brassM, sx * 1.12, 3.72, -3.09));
    // steps
    g.add(box(0.5, 0.06, 0.5, frameM, sx * 1.22, 0.7, -4.6));
    g.add(box(0.5, 0.06, 0.5, frameM, sx * 1.22, 1.15, -4.6));
  }
  const roofG = new THREE.CylinderGeometry(1.62, 1.62, 2.5, 20, 1, false, -Math.PI / 2, Math.PI);
  roofG.rotateX(Math.PI / 2);
  roofG.rotateZ(Math.PI / 2);
  const roof = mesh(roofG, toon(0x4f4a52, D), 0, 4.15, -4.15);
  roof.scale.set(1, 0.28, 1);
  g.add(roof);
  g.add(cyl(0.05, 0.07, 0.3, brassM, 0.5, 4.5, -3.3, 8));

  // buffer beam, buffers, lamps, cowcatcher
  g.add(box(2.86, 0.52, 0.2, redM, 0, 1.22, 6.02));
  for (const sx of [1, -1]) {
    g.add(buffer(steelM, sx * 0.98, 1.22, 6.12, 1));
    g.add(cylZ(0.17, 0.17, 0.24, frameM, sx * 0.62, 1.86, 5.98, 16));
    g.add(cylZ(0.14, 0.14, 0.02, creamM, sx * 0.62, 1.86, 6.11, 16));
  }
  g.add(box(0.12, 0.22, 0.3, frameM, 0, 1.0, 6.25));
  const number = mesh(new THREE.PlaneGeometry(1.05, 0.3), toonMap(plateTexture('No 1947', '#c5412c', '#f4e7c0')), 0, 1.3, 6.125);
  g.add(number);
  for (let i = 0; i < 9; i++) {
    const x = -1.2 + (i * 2.4) / 8;
    const slat = box(0.07, 1.0, 0.07, redM, x, 0.56, 6.38);
    slat.rotation.x = -0.62;
    g.add(slat);
  }
  g.add(box(2.6, 0.08, 0.1, redM, 0, 0.16, 6.67));
  g.add(box(2.7, 0.08, 0.1, redM, 0, 0.95, 6.1));

  // wheels
  const drive = [-2.2, -0.1, 2.0];
  for (const sx of [1, -1]) {
    g.add(box(0.04, 0.04, 5.2, frameM, sx * (HALF - 0.2), 0.42, 0.4)); // brake pull rod
    const phase = sx > 0 ? 0 : Math.PI / 2;
    for (const z of drive) {
      const w = wheel(R_DRIVE, 16, 0.17, true, PIN);
      w.position.set(sx * HALF, R_DRIVE, z);
      g.add(w);
      spinners.push({ obj: w, r: R_DRIVE, phase });
      // splasher: the part of the wheel cover that stands above the running plate
      g.add(mesh(splasher(1.09, 0.67, 0.2), plainM, sx * (HALF - 0.02), R_DRIVE, z));
      const rimA = Math.asin(0.67 / 1.09);
      const rim = new THREE.TorusGeometry(1.09, 0.024, 6, 26, Math.PI - 2 * rimA);
      rim.rotateZ(rimA);
      rim.rotateY(Math.PI / 2);
      g.add(mesh(rim, brassM, sx * (HALF + 0.085), R_DRIVE, z));
      // brake hanger and shoe
      g.add(box(0.05, 0.95, 0.06, frameM, sx * (HALF + 0.02), R_DRIVE + 0.3, z + R_DRIVE + 0.1));
      g.add(box(0.15, 0.46, 0.1, frameM, sx * HALF, R_DRIVE - 0.12, z + R_DRIVE + 0.07));
    }
    for (const z of [3.95, 5.25]) {
      const w = wheel(0.5, 10, 0.14);
      w.position.set(sx * HALF, 0.5, z);
      g.add(w);
      spinners.push({ obj: w, r: 0.5, phase: z });
    }
    const tw = wheel(0.62, 10, 0.14);
    tw.position.set(sx * HALF, 0.62, -3.95);
    g.add(tw);
    spinners.push({ obj: tw, r: 0.62, phase: 1 });

    // cylinder and slide bars
    const cx = sx * 1.2;
    const block = cylZ(0.38, 0.38, 1.5, boilerM, cx, R_DRIVE, 4.5, 20);
    g.add(block);
    g.add(cylZ(0.4, 0.4, 0.06, steelM, cx, R_DRIVE, 5.27, 20));
    g.add(cylZ(0.4, 0.4, 0.06, steelM, cx, R_DRIVE, 3.73, 20));
    g.add(box(0.5, 0.34, 1.3, boilerM, sx * 1.14, R_DRIVE + 0.55, 4.5));
    g.add(box(0.07, 0.05, 1.25, steelM, cx, R_DRIVE + 0.17, 3.15));
    g.add(box(0.07, 0.05, 1.25, steelM, cx, R_DRIVE - 0.17, 3.15));

    // rods
    const rodM = steelM;
    const coupling = box(0.07, 0.19, 4.6, rodM);
    const conn = box(0.07, 0.17, ROD, rodM);
    const cross = new THREE.Group();
    cross.add(box(0.16, 0.34, 0.36, rodM));
    cross.add(box(0.2, 0.1, 0.5, frameM, 0, 0.2, 0));
    cross.add(box(0.2, 0.1, 0.5, frameM, 0, -0.2, 0));
    const piston = cylZ(0.045, 0.045, 1, rodM, 0, 0, 0, 8);
    g.add(coupling, conn, cross, piston);
    // rod bosses on the crank pins
    const bosses = drive.map(() => cylX(0.13, 0.1, rodM, 0, 0, 0, 12));
    bosses.forEach((b) => g.add(b));

    // valve gear: return crank, eccentric rod, expansion link, radius rod, combination lever
    const LX = sx * (HALF + 0.4);
    const LINK_Y = R_DRIVE + 0.72;
    const LINK_Z = 1.25;
    g.add(box(0.12, 0.9, 0.44, frameM, sx * (HALF + 0.3), 1.3, LINK_Z)); // motion bracket
    g.add(cylX(0.07, 0.2, brassM, LX, LINK_Y, LINK_Z, 10)); // link trunnion
    const crank = box(0.06, 0.1, 1, rodM);
    const ecc = box(0.05, 0.1, 1, rodM);
    const link = box(0.07, 0.95, 0.12, rodM);
    const radius = box(0.05, 0.09, 1, rodM);
    const combo = box(0.05, 0.08, 1, rodM);
    const union = box(0.05, 0.07, 1, rodM);
    const stem = cylZ(0.035, 0.035, 1, rodM, 0, 0, 0, 6);
    g.add(crank, ecc, link, radius, combo, union, stem);

    onUpdate.push((phi) => {
      const a = phi + phase;
      const py = R_DRIVE + PIN * Math.cos(a);
      const pz = PIN * Math.sin(a);
      coupling.position.set(sx * (HALF + 0.19), py, -0.1 + pz);
      drive.forEach((z, k) => bosses[k].position.set(sx * (HALF + 0.19), py, z + pz));
      const dy = R_DRIVE - py;
      const dz = Math.sqrt(ROD * ROD - dy * dy);
      const z0 = -0.1 + pz;
      conn.position.set(sx * (HALF + 0.28), py + dy / 2, z0 + dz / 2);
      conn.rotation.x = Math.atan2(-dy, dz);
      const zc = z0 + dz;
      cross.position.set(cx, R_DRIVE, zc);
      const len = Math.max(0.05, 3.75 - zc);
      piston.scale.z = len;
      piston.position.set(cx, R_DRIVE, zc + len / 2);

      // return crank: from the main pin to a point a quarter turn ahead
      const ey = R_DRIVE + 0.2 * Math.cos(a + 1.75);
      const ez = -0.1 + 0.2 * Math.sin(a + 1.75);
      span(crank, sx * (HALF + 0.36), py, z0, ey, ez);
      // expansion link rocks with the eccentric
      const rock = 0.3 * Math.sin(a + 1.75);
      link.position.set(LX, LINK_Y, LINK_Z);
      link.rotation.x = rock;
      const by = LINK_Y - 0.46 * Math.cos(rock);
      const bz = LINK_Z - 0.46 * Math.sin(rock);
      span(ecc, sx * (HALF + 0.4), ey, ez, by, bz);
      // radius rod from the link to the valve stem
      const ry = LINK_Y + 0.26 * Math.cos(rock);
      const rz = LINK_Z + 0.26 * Math.sin(rock);
      const vz = 3.3 + 0.12 * Math.sin(a + 1.75) + 0.05 * Math.cos(a);
      const vy = R_DRIVE + 0.58;
      span(radius, LX, ry, rz, vy, vz);
      span(stem, sx * 1.16, vy, vz, vy, 3.85);
      // combination lever from the crosshead up to the radius rod
      span(union, LX, R_DRIVE - 0.3, zc, R_DRIVE - 0.22, vz - 0.06);
      span(combo, LX, R_DRIVE - 0.22, vz - 0.06, vy + 0.04, vz);
    });
  }

  // nameplate
  const plate = toonMap(plateTexture('DASTOOR'));
  for (const sx of [1, -1]) {
    const p = mesh(new THREE.PlaneGeometry(1.5, 0.31), plate, sx * (HALF + 0.27), 2.32, -0.1);
    p.rotation.y = (sx * Math.PI) / 2;
    g.add(p);
  }

  const cylinders: THREE.Object3D[] = [];
  for (const sx of [1, -1]) {
    const o = new THREE.Object3D();
    o.position.set(sx * 1.5, 0.5, 5.2);
    g.add(o);
    cylinders.push(o);
  }
  return { group: g, chimney, cylinders };
}

function buildTender(spinners: Spinner[]): THREE.Group {
  const g = new THREE.Group();
  const frameM = toon(C.frame);
  g.add(box(2.6, 0.5, 7.0, frameM, 0, 1.05, 0));
  g.add(box(2.76, 0.16, 7.1, toon(C.red), 0, 1.38, 0));
  g.add(box(2.82, 1.9, 6.9, toon(C.green), 0, 2.4, 0));
  g.add(box(2.98, 0.1, 7.0, toon(C.greenDark), 0, 3.38, 0));
  const side = toonMap(tenderSideTexture());
  for (const sx of [1, -1]) {
    const p = mesh(new THREE.PlaneGeometry(6.9, 1.9), side, sx * 1.416, 2.4, 0);
    p.rotation.y = (sx * Math.PI) / 2;
    g.add(p);
    for (const z of [-2.4, 0, 2.4]) {
      const w = wheel(0.62, 10, 0.14);
      w.position.set(sx * HALF, 0.62, z);
      g.add(w);
      spinners.push({ obj: w, r: 0.62, phase: z });
      g.add(box(0.2, 0.34, 0.5, frameM, sx * 1.08, 0.66, z));
    }
    g.add(buffer(toon(C.steel), sx * 0.98, 1.22, -3.5, -1));
  }
  // coal
  const coalM = toon(0x1c181b);
  const lumps: THREE.BufferGeometry[] = [];
  let k = 0;
  for (let z = -1.2; z <= 3.0; z += 0.52) {
    for (let x = -1.0; x <= 1.0; x += 0.5) {
      k++;
      const r = 0.34 + ((k * 37) % 10) / 40;
      const lump = new THREE.IcosahedronGeometry(r, 0);
      lump.rotateY(k);
      lump.rotateX(k * 0.7);
      lump.translate(x + (((k * 13) % 7) - 3) * 0.03, 3.42 + (1 - Math.abs(x)) * 0.32 + ((k * 7) % 5) * 0.04, z);
      lumps.push(lump);
    }
  }
  g.add(mesh(mergeGeometries(lumps)!, coalM));
  // springs over the axle boxes, a ladder and hand rails
  for (const sx of [1, -1]) {
    for (const z of [-2.4, 0, 2.4]) {
      g.add(box(0.1, 0.07, 1.25, frameM, sx * 1.1, 0.98, z));
      g.add(box(0.1, 0.07, 0.9, frameM, sx * 1.1, 0.9, z));
    }
    g.add(cyl(0.03, 0.03, 1.7, toon(C.brass), sx * 1.44, 2.5, 3.42, 6));
    g.add(box(0.5, 0.06, 0.5, frameM, sx * 1.22, 0.75, 3.3));
  }
  for (let i = 0; i < 5; i++) g.add(box(0.5, 0.05, 0.05, frameM, 0.7, 1.75 + i * 0.36, -3.5));
  for (const x of [0.46, 0.94]) g.add(box(0.05, 1.9, 0.05, frameM, x, 2.4, -3.5));
  // water filler
  g.add(cyl(0.3, 0.3, 0.16, frameM, 0, 3.5, -2.6, 16));
  return g;
}

function buildCoach(spinners: Spinner[], seed: number): THREE.Group {
  const g = new THREE.Group();
  const frameM = toon(C.frame);
  const bodyM = toon(C.coach);
  const L = 15.8;
  g.add(box(2.6, 0.3, L - 0.2, frameM, 0, 1.2, 0));
  g.add(box(2.9, 2.55, L, bodyM, 0, 2.68, 0));
  const side = toonMap(coachSideTexture(seed));
  for (const sx of [1, -1]) {
    const p = mesh(new THREE.PlaneGeometry(L, 2.55), side, sx * 1.456, 2.68, 0);
    p.rotation.y = (sx * Math.PI) / 2;
    g.add(p);
  }
  // roof
  const roofG = new THREE.CylinderGeometry(1.52, 1.52, L + 0.3, 20, 1, false, -Math.PI / 2, Math.PI);
  roofG.rotateX(Math.PI / 2);
  roofG.rotateZ(Math.PI / 2);
  const roof = mesh(roofG, toon(C.coachRoof, D), 0, 3.95, 0);
  roof.scale.set(1, 0.36, 1);
  g.add(roof);
  for (let z = -6.3; z <= 6.3; z += 1.8) g.add(cyl(0.16, 0.2, 0.16, toon(C.roof), 0, 4.53, z, 10));
  // gangways and buffers
  for (const dir of [1, -1] as const) {
    g.add(box(1.0, 2.1, 0.5, frameM, 0, 2.5, dir * (L / 2 + 0.2)));
    for (const sx of [1, -1]) g.add(buffer(toon(C.steel), sx * 0.98, 1.22, dir * (L / 2 - 0.05), dir));
  }
  // footboards and truss rods
  for (const sx of [1, -1]) {
    g.add(box(0.34, 0.06, L - 1.2, frameM, sx * 1.55, 1.0, 0));
    g.add(box(0.05, 0.05, 5.4, frameM, sx * 1.0, 0.62, 0));
    for (const dir of [1, -1]) {
      const rod = box(0.05, 0.05, 2.5, frameM, sx * 1.0, 0.84, dir * 3.85);
      rod.rotation.x = dir * 0.18;
      g.add(rod);
      g.add(box(0.07, 0.5, 0.07, frameM, sx * 1.0, 0.86, dir * 2.7));
    }
  }
  // underframe boxes
  g.add(box(2.2, 0.6, 2.6, frameM, 0, 0.82, -0.8));
  g.add(box(1.0, 0.5, 1.4, frameM, 0.6, 0.8, 1.8));
  // bogies
  for (const bz of [-5.2, 5.2]) {
    g.add(box(2.3, 0.26, 3.0, frameM, 0, 0.62, bz));
    for (const sx of [1, -1]) {
      for (const dz of [-0.95, 0.95]) {
        const w = wheel(0.5, 8, 0.13);
        w.position.set(sx * HALF, 0.5, bz + dz);
        g.add(w);
        spinners.push({ obj: w, r: 0.5, phase: bz + dz + seed });
      }
      g.add(box(0.12, 0.2, 2.9, frameM, sx * 1.06, 0.52, bz));
    }
  }
  return g;
}

const COACHES = 4;

export function buildTrain(): Train {
  const root = new THREE.Group();
  const spinners: Spinner[] = [];
  const updates: ((phi: number) => void)[] = [];
  const vehicles: Vehicle[] = [];

  const loco = buildLoco(spinners, updates);
  vehicles.push({ group: loco.group, offset: 6.7, base: 3.4 });

  const tender = buildTender(spinners);
  vehicles.push({ group: tender, offset: 13.4 + 0.25 + 3.75, base: 2.4 });

  let front = 13.4 + 0.25 + 7.5 + 0.45;
  for (let i = 0; i < COACHES; i++) {
    const coach = buildCoach(spinners, i * 17 + 3);
    vehicles.push({ group: coach, offset: front + 8.15, base: 5.2 });
    front += 16.3 + 0.75;
  }
  for (const v of vehicles) root.add(v.group);

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();

  return {
    root,
    length: front,
    chimney: loco.chimney,
    cylinders: loco.cylinders,
    setDistance(line, s) {
      for (const v of vehicles) {
        const c = s - v.offset;
        a.copy(line.frame(c + v.base).p);
        b.copy(line.frame(c - v.base).p);
        v.group.position.addVectors(a, b).multiplyScalar(0.5);
        v.group.position.y = RAIL_TOP;
        v.group.rotation.y = Math.atan2(a.x - b.x, a.z - b.z);
      }
      for (const w of spinners) w.obj.rotation.x = s / w.r + w.phase;
      const phi = s / R_DRIVE;
      for (const u of updates) u(phi);
    },
  };
}
