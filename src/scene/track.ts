import * as THREE from 'three';
import { C, toon } from './util';

export const RAIL_TOP = 0.52;
export const GAUGE = 1.676; // broad gauge, 5 ft 6 in

const UP = new THREE.Vector3(0, 1, 0);
/** Length of curve that lies behind s = 0. The hills and fields need it. */
const LEAD = 1700;

export interface Frame {
  p: THREE.Vector3;
  t: THREE.Vector3;
  left: THREE.Vector3;
}

/** The centre line of the track. Distance s is in scene units from the start of the curve. */
export class Line {
  curve: THREE.CatmullRomCurve3;
  length: number;

  constructor(total: number) {
    const pts: THREE.Vector3[] = [];
    for (let z = -LEAD; z <= total + 900; z += 150) {
      const x = 95 * Math.sin(z / 540) + 28 * Math.sin(z / 190 + 1.3);
      pts.push(new THREE.Vector3(x, 0, z));
    }
    this.curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    this.curve.arcLengthDivisions = 6000;
    this.length = this.curve.getLength();
  }

  /** Distance offset: s = 0 is LEAD units from the start of the curve. */
  private u(s: number): number {
    return THREE.MathUtils.clamp((s + LEAD) / this.length, 0, 1);
  }

  frame(s: number, out?: Frame): Frame {
    const f = out ?? { p: new THREE.Vector3(), t: new THREE.Vector3(), left: new THREE.Vector3() };
    const u = this.u(s);
    this.curve.getPointAt(u, f.p);
    this.curve.getTangentAt(u, f.t);
    f.t.y = 0;
    f.t.normalize();
    f.left.crossVectors(UP, f.t).normalize();
    return f;
  }

  /** Put an object at distance s, lateral offset l (left is positive), height y. Local +Z points along the track. */
  place(obj: THREE.Object3D, s: number, l = 0, y = 0, yaw = 0): void {
    const f = this.frame(s);
    obj.position.copy(f.p).addScaledVector(f.left, l);
    obj.position.y = y;
    obj.rotation.set(0, Math.atan2(f.t.x, f.t.z) + yaw, 0);
  }
}

/** Extrude a cross-section (lateral, height) along the line. Each face gets its own vertices. */
export function ribbon(line: Line, s0: number, s1: number, step: number, profile: [number, number][]): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const n = Math.max(1, Math.ceil((s1 - s0) / step));
  const a = line.frame(s0);
  const b = line.frame(s0);
  const pa = new THREE.Vector3();
  const pb = new THREE.Vector3();
  const pc = new THREE.Vector3();
  const pd = new THREE.Vector3();
  const at = (f: Frame, l: number, y: number, out: THREE.Vector3) => out.copy(f.p).addScaledVector(f.left, l).setY(y);
  for (let i = 0; i < n; i++) {
    const sa = s0 + ((s1 - s0) * i) / n;
    const sb = s0 + ((s1 - s0) * (i + 1)) / n;
    line.frame(sa, a);
    line.frame(sb, b);
    for (let k = 0; k < profile.length - 1; k++) {
      const [l0, y0] = profile[k];
      const [l1, y1] = profile[k + 1];
      at(a, l0, y0, pa);
      at(a, l1, y1, pb);
      at(b, l0, y0, pc);
      at(b, l1, y1, pd);
      pos.push(pa.x, pa.y, pa.z, pc.x, pc.y, pc.z, pb.x, pb.y, pb.z);
      pos.push(pb.x, pb.y, pb.z, pc.x, pc.y, pc.z, pd.x, pd.y, pd.z);
      const va = sa / 6;
      const vb = sb / 6;
      const u0 = k / (profile.length - 1);
      const u1 = (k + 1) / (profile.length - 1);
      uv.push(u0, va, u0, vb, u1, va, u1, va, u0, vb, u1, vb);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/** Ballast, sleepers and rails from sStart to sEnd. */
export function buildTrack(line: Line, sStart: number, sEnd: number): THREE.Group {
  const g = new THREE.Group();
  const D = THREE.DoubleSide;

  const ballast = new THREE.Mesh(
    ribbon(line, sStart - 60, sEnd, 4, [
      [2.9, 0.01],
      [1.75, 0.34],
      [-1.75, 0.34],
      [-2.9, 0.01],
    ]),
    toon(C.ballast, D),
  );
  ballast.receiveShadow = true;
  g.add(ballast);

  const h = GAUGE / 2;
  for (const c of [h, -h]) {
    const rail = new THREE.Mesh(
      ribbon(line, sStart, sEnd, 3, [
        [c + 0.06, 0.4],
        [c + 0.045, RAIL_TOP],
        [c - 0.045, RAIL_TOP],
        [c - 0.06, 0.4],
      ]),
      toon(C.rail, D),
    );
    rail.castShadow = true;
    g.add(rail);
    const head = new THREE.Mesh(
      ribbon(line, sStart, sEnd, 3, [
        [c + 0.035, RAIL_TOP + 0.004],
        [c - 0.035, RAIL_TOP + 0.004],
      ]),
      new THREE.MeshBasicMaterial({ color: C.railTop, side: D }),
    );
    g.add(head);
  }

  // Sleepers. They also run past the rail head at the start, where the track is not built yet.
  const gap = 0.68;
  const s0 = sStart - 46;
  const count = Math.floor((sEnd - s0) / gap);
  const geo = new THREE.BoxGeometry(2.75, 0.14, 0.27);
  const sleepers = new THREE.InstancedMesh(geo, toon(C.sleeper), count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    line.place(dummy, s0 + i * gap, 0, 0.38);
    dummy.updateMatrix();
    sleepers.setMatrixAt(i, dummy.matrix);
  }
  sleepers.receiveShadow = true;
  g.add(sleepers);

  return g;
}
