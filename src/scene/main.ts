import * as THREE from 'three';
import { C, clamp, lerp, smooth, smoother } from './util';
import { Line, buildTrack, type Frame } from './track';
import { buildTrain } from './train';
import { Steam } from './steam';
import { BOARD, buildCrossing, buildGround, buildHills, buildLand, buildPoles, buildSky, buildStation, buildTerminus, buildYear, type Signal } from './world';
import { fontsReady } from './textures';

export interface BoardText {
  en: string;
  ur: string;
}

export interface FrameState {
  /** Scroll progress, 0 to 1, after damping. */
  p: number;
  /** Station at which the train stands, or the station that it left last. */
  from: number;
  /** Station that the train moves to. Same as `from` at the last station. */
  to: number;
  /** 0 to 1 between `from` and `to`. */
  t: number;
  /** True when the train stands at a station. */
  standing: boolean;
  /** 0 to 1 after the last station. */
  tail: number;
  /** Position on the route line: 0 at the first station, 1 at the last. */
  route: number;
}

export interface Scene {
  /** Scroll progress of each station. */
  anchors: number[];
  /** Number of station-to-station steps in the whole scroll, with the end part. */
  span: number;
  setFocus(on: boolean, now?: boolean): void;
  setShift(x: number, now?: boolean): void;
  /** Take the scroll position without the ease. */
  snap(): void;
}

interface Rig {
  az: number;
  r: number;
  h: number;
  /** Distance of the anchor behind the front of the train. */
  a: number;
  tf?: number;
  tl?: number;
  th: number;
  fov: number;
  roll?: number;
  top?: number;
}

const RIGS = {
  hero: { az: -41, r: 21, h: 2.7, a: 7, tl: 4.6, tf: 0, th: 1.7, fov: 38 },
  wheels: { az: -76, r: 8.6, h: 1.25, a: 7, th: 1.5, fov: 46, roll: -2.5 },
  side: { az: -90, r: 36, h: 3.4, a: 11, th: 4.2, fov: 34 },
  sideWide: { az: -86, r: 82, h: 8, a: 31, th: 4.5, fov: 30 },
  rear: { az: -152, r: 24, h: 4.4, a: 9, th: 2.8, tf: 4, fov: 40, roll: 3 },
  wide: { az: -64, r: 135, h: 15, a: 46, th: 9, fov: 27 },
  frontHigh: { az: -30, r: 46, h: 18, a: 14, tl: 3, th: 1, fov: 34 },
  high: { az: -142, r: 56, h: 26, a: 38, th: 0, tf: 14, fov: 34, roll: 5 },
  top: { az: -90, r: 7, h: 78, a: 21, tl: -7, th: 0, fov: 38, top: 1, roll: -17 },
  topRoll: { az: -90, r: 3, h: 60, a: 30, tl: -3, th: 0, fov: 38, top: 1, roll: 16 },
  low: { az: -33, r: 16, h: 1.15, a: 5, tl: 3.6, tf: 1, th: 3.3, fov: 42 },
  front: { az: -6, r: 30, h: 1.5, a: 0, th: 2.8, fov: 26 },
  chase: { az: -166, r: 34, h: 13, a: 74, tf: 60, th: 2, fov: 38, roll: -4 },
  quarter: { az: -36, r: 27, h: 9.5, a: 9, tl: 4.2, th: 2.6, fov: 37 },
  farewell: { az: -164, r: 64, h: 22, a: 30, tf: 120, th: 0, fov: 34 },
  calm: { az: -62, r: 36, h: 7, a: 16, th: 3, fov: 36 },
} satisfies Record<string, Rig>;

const FOCUS_FOV = 36;

type Key = [number, Rig];

/** Camera positions for each stretch between two stations. */
const SHOTS: Key[][] = [
  [[0, RIGS.hero], [0.5, RIGS.wheels], [1, RIGS.side]],
  [[0, RIGS.side], [0.32, RIGS.rear], [0.68, RIGS.wide], [1, RIGS.frontHigh]],
  [[0, RIGS.frontHigh], [0.5, RIGS.high], [1, RIGS.top]],
  [[0, RIGS.top], [0.5, RIGS.topRoll], [1, RIGS.low]],
  [[0, RIGS.low], [0.36, RIGS.front], [0.72, RIGS.chase], [1, RIGS.quarter]],
  [[0, RIGS.quarter], [0.5, RIGS.wide], [1, RIGS.sideWide]],
  [[0, RIGS.sideWide], [0.5, RIGS.wheels], [1, RIGS.hero]],
];
const TAIL_SHOTS: Key[] = [[0, RIGS.hero], [1, RIGS.farewell]];

const S0 = 130;
const SPACING = 330;
const TAIL = 0.7;
const DWELL = 0.15;

function mixRig(a: Rig, b: Rig, t: number): Required<Rig> {
  const g = (r: Rig, k: keyof Rig) => (r[k] ?? 0) as number;
  const m = (k: keyof Rig) => lerp(g(a, k), g(b, k), t);
  return { az: m('az'), r: m('r'), h: m('h'), a: m('a'), tf: m('tf'), tl: m('tl'), th: m('th'), fov: m('fov'), roll: m('roll'), top: m('top') };
}

function sample(keys: Key[], t: number): Required<Rig> {
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i];
    const [t1, b] = keys[i + 1];
    if (t <= t1 || i === keys.length - 2) return mixRig(a, b, smoother(clamp((t - t0) / (t1 - t0))));
  }
  return mixRig(keys[0][1], keys[0][1], 0);
}

export async function startScene(canvas: HTMLCanvasElement, boards: BoardText[], onFrame: (s: FrameState) => void): Promise<Scene> {
  await fontsReady();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = boards.length;
  const stationS = boards.map((_, i) => S0 + i * SPACING);
  const total = stationS[N - 1];
  const span = N - 1 + TAIL;
  const anchors = boards.map((_, i) => i / span);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.horizon, 240, 1900);
  const camera = new THREE.PerspectiveCamera(37, 1, 0.5, 9000);

  const hemi = new THREE.HemisphereLight(0xe4ecef, 0xcfae78, 1.55);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0cf, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -75;
  sun.shadow.camera.right = 75;
  sun.shadow.camera.top = 75;
  sun.shadow.camera.bottom = -75;
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 320;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);

  const line = new Line(total);
  const sky = buildSky();
  scene.add(sky);
  scene.add(buildGround(total));
  scene.add(buildHills(line, total));
  scene.add(buildLand(line, total, stationS));
  const railStart = S0 - 100;
  scene.add(buildTrack(line, railStart, total + 820));
  scene.add(buildPoles(line, -260, total + 780, stationS));
  for (let i = 0; i < N - 1; i++) scene.add(buildCrossing(line, stationS[i] + SPACING * 0.5));
  scene.add(buildTerminus(line, railStart));
  const signals: Signal[] = [];
  boards.forEach((b, i) => scene.add(buildStation(line, stationS[i], b.en, b.ur, i, signals)));
  scene.add(buildYear(line, stationS[1] + 193, '2025'));
  scene.add(buildYear(line, stationS[5] + 81, '2024'));

  const train = buildTrain();
  scene.add(train.root);
  const steam = new Steam();
  scene.add(steam.group);

  // state
  let pTarget = 0;
  let p = 0;
  let focus = 0;
  let focusTarget = 0;
  let shift = 0;
  let shiftTarget = 0;
  let lastS = S0;
  let emitAcc = 0;
  let cockAcc = 0;
  let portrait = 0;

  const readScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    pTarget = max > 0 ? clamp(window.scrollY / max) : 0;
  };
  window.addEventListener('scroll', readScroll, { passive: true });
  readScroll();
  p = pTarget;

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, w < 700 ? 1.6 : 2));
    renderer.setSize(w, h, false);
    // On a tall screen the caption covers the lower part. Show the subject in the upper part.
    portrait = clamp((1.25 - w / h) / 0.75);
    if (portrait > 0) {
      const fullH = h * (1 + 0.3 * portrait);
      camera.aspect = w / fullH;
      camera.setViewOffset(w, fullH, 0, fullH / 2 - (0.5 - 0.085 * portrait) * h, w, h);
    } else {
      camera.aspect = w / h;
      camera.clearViewOffset();
    }
    camera.updateProjectionMatrix();
    readScroll();
  };
  window.addEventListener('resize', resize);
  resize();

  const f: Frame = { p: new THREE.Vector3(), t: new THREE.Vector3(), left: new THREE.Vector3() };
  const UP = new THREE.Vector3(0, 1, 0);
  const pos = new THREE.Vector3();
  const tgt = new THREE.Vector3();
  const pos2 = new THREE.Vector3();
  const tgt2 = new THREE.Vector3();
  const up = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const vel = new THREE.Vector3();

  const place = (rig: Required<Rig>, s: number, outPos: THREE.Vector3, outTgt: THREE.Vector3) => {
    line.frame(s - rig.a, f);
    const az = THREE.MathUtils.degToRad(rig.az);
    outPos.copy(f.p).addScaledVector(f.t, rig.r * Math.cos(az)).addScaledVector(f.left, rig.r * Math.sin(az));
    outPos.y = rig.h;
    outTgt.copy(f.p).addScaledVector(f.t, rig.tf).addScaledVector(f.left, rig.tl);
    outTgt.y = rig.th;
  };

  const clock = new THREE.Clock();
  const state: FrameState = { p: 0, from: 0, to: 0, t: 0, standing: true, tail: 0, route: 0 };

  const tick = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;
    p = reduced ? pTarget : p + (pTarget - p) * (1 - Math.exp(-dt * 4.2));
    if (Math.abs(pTarget - p) < 0.00002) p = pTarget;
    focus += (focusTarget - focus) * (1 - Math.exp(-dt * 3.4));
    shift += (shiftTarget - shift) * (1 - Math.exp(-dt * 3.4));

    // where is the train?
    const x = p * span;
    const seg = Math.min(N - 2, Math.floor(x));
    const inTail = x >= N - 1;
    const t = inTail ? 1 : x - seg;
    const te = t < DWELL ? 0 : t > 1 - DWELL ? 1 : smoother((t - DWELL) / (1 - 2 * DWELL));
    const s = stationS[seg] + SPACING * te;
    const tail = inTail ? clamp((x - (N - 1)) / TAIL) : 0;
    train.setDistance(line, s);

    const speed = Math.abs(s - lastS) / Math.max(dt, 0.001);
    lastS = s;

    // camera
    const tc = clamp((t - DWELL * 0.55) / (1 - DWELL * 1.1));
    let rig = inTail ? sample(TAIL_SHOTS, smooth(tail)) : sample(SHOTS[seg], tc);
    if (reduced) rig = mixRig(RIGS.calm, RIGS.calm, 0);
    // On a tall screen the view from above keeps the track in the middle.
    const centre = 1 - portrait * rig.top;
    rig.tl *= centre;
    if (rig.top > 0.5) rig.r *= centre;
    // On a tall screen the camera stands back, so that the train and the nameboard fit.
    else {
      rig.r *= 1 + 0.2 * portrait;
      rig.tl += 5.1 * portrait;
    }
    place(rig, s, pos, tgt);
    const near = te < 0.5 ? seg : seg + 1;
    if (focus > 0.001) {
      // station stop: the camera moves in to the nameboard
      // The front of the locomotive and the nameboard share the frame.
      line.frame(stationS[near], f);
      tgt2.copy(f.p).addScaledVector(f.t, BOARD.ds * 0.5).addScaledVector(f.left, BOARD.l * 0.5);
      tgt2.y = 4.7;
      pos2.copy(f.p).addScaledVector(f.t, 15.5).addScaledVector(f.left, -8.2);
      pos2.y = 3.3;
      const k = smoother(clamp(focus));
      pos.lerp(pos2, k);
      tgt.lerp(tgt2, k);
      rig.fov = lerp(rig.fov, FOCUS_FOV, k);
      rig.roll = lerp(rig.roll, 0, k);
      rig.top = lerp(rig.top, 0, k);
    }
    // portrait screens need more width
    const fov = Math.min(96, rig.fov * (1 + portrait * 0.62) * (1 + portrait * 0.3));
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    if (Math.abs(camera.filmOffset - shift) > 0.01) {
      camera.filmOffset = shift;
      camera.updateProjectionMatrix();
    }
    camera.position.copy(pos);
    line.frame(s - rig.a, f);
    up.copy(UP).lerp(tmp.copy(f.t).negate(), rig.top).normalize();
    camera.up.copy(up);
    camera.lookAt(tgt);
    camera.rotateZ(THREE.MathUtils.degToRad(rig.roll));

    // light and shadow follow the locomotive
    line.frame(s - 30, f);
    sun.target.position.copy(f.p);
    sun.position.copy(f.p).addScaledVector(f.left, -70).addScaledVector(f.t, 46).add(tmp.set(0, 110, 0));
    sky.position.copy(camera.position);
    (sky.material as THREE.ShaderMaterial).uniforms.time.value = time;

    // steam
    if (!reduced) {
      const moving = speed > 0.5;
      const rate = moving ? clamp(4 + speed * 0.5, 4, 22) : 1.3;
      emitAcc += dt * rate;
      line.frame(s, f);
      while (emitAcc > 1) {
        emitAcc -= 1;
        train.chimney.getWorldPosition(tmp);
        const kick = moving ? 5.5 : 2.2;
        vel.set((Math.random() - 0.5) * 0.8, kick + Math.random() * 1.5, (Math.random() - 0.5) * 0.8);
        vel.addScaledVector(f.left, 0.15).addScaledVector(f.t, moving ? 0 : -0.7);
        steam.emit(tmp, vel, moving ? 1.2 : 0.8, moving ? 8 : 3.6, moving ? 3.0 : 3.6);
      }
      // steam at the cylinders when the train starts and when it stands
      const starting = te > 0 && te < 0.12;
      cockAcc += dt * (starting ? 12 : speed < 0.5 ? 0.35 : 0);
      while (cockAcc > 1) {
        cockAcc -= 1;
        for (const c of train.cylinders) {
          c.getWorldPosition(tmp);
          const side = Math.sign(c.position.x);
          vel.copy(f.left).multiplyScalar(side * (starting ? 3.6 : 1.4));
          vel.y = 0.4;
          steam.emit(tmp, vel, 0.5, starting ? 3.6 : 1.5, starting ? 1.4 : 1.8);
        }
      }
      steam.update(dt);
    }

    // signals drop when the train leaves a station
    for (let i = 0; i < signals.length; i++) {
      const gone = clamp((s - signals[i].s) / 14);
      signals[i].arm.rotation.z = -0.85 * smooth(gone);
    }

    renderer.render(scene, camera);

    state.p = p;
    state.from = inTail ? N - 1 : seg;
    state.to = inTail ? N - 1 : seg + 1;
    state.t = inTail ? 0 : te;
    state.standing = inTail || te === 0 || te === 1;
    if (!inTail && te === 1) state.from = seg + 1;
    state.tail = tail;
    state.route = inTail ? 1 : (seg + te) / (N - 1);
    onFrame(state);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  return {
    anchors,
    span,
    setFocus(on, now) {
      focusTarget = on ? 1 : 0;
      if (now) focus = focusTarget;
    },
    setShift(x, now) {
      shiftTarget = x;
      if (now) shift = x;
    },
    snap() {
      readScroll();
      p = pTarget;
    },
  };
}
