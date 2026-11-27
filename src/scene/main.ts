import * as THREE from 'three';
import { C, clamp, lerp, smooth, smoother } from './util';
import { Line, buildTrack, type Frame } from './track';
import { buildTrain, type Train } from './train';
import { Steam } from './steam';
import { ANCHORS, buildCrossing, buildGround, buildHills, buildLand, buildPoles, buildSky, buildStation, buildTerminus, buildYear, type Signal } from './world';
import { fontsReady } from './textures';
import { Lens } from './lens';
import { buildProps } from './props';

export interface BoardText {
  /** Station id, kind and title. The objects of the era at the station use them. */
  id: string;
  kind: string;
  title: string;
  en: string;
  ur: string;
  /** Era number, 0 to 8. It sets the lens, the train and the nameboard. */
  era: number;
  year: string;
  /** emergency: the television sets go dark. break: the film breaks. */
  signal?: string;
}

/** How the visitor enters an era from the older era. */
export type EraEntry = 'start' | 'cut' | 'blend';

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
  /** Position on the route line: 0 at the first station of the line, 1 at the last. Below 0 in the colonial section. */
  route: number;
  /** Stations that the train stands back from the start of the line, into the colonial section. 0 on the line. */
  back: number;
  /** 1: the train moves forward in time. -1: it moves back. */
  dir: 1 | -1;
  /** Era of the train now. */
  era: number;
  /** True between the last station of one era and the first station of the next era. */
  boundary: boolean;
  /** The era that the train moves to at the boundary. */
  eraTo: number;
}

export interface Point {
  x: number;
  y: number;
  ok: boolean;
}

export interface Scene {
  /** Scroll progress of each station. Below 0 for a station of the colonial section. */
  anchors: number[];
  /** Number of station-to-station steps in the whole scroll, with the end part. */
  span: number;
  /** Zoom level of the camera. 1: the line. 2: the station. 3: one place at the station. */
  setView(level: 1 | 2 | 3, anchor?: number, now?: boolean): void;
  setShift(x: number, now?: boolean): void;
  /** Stand back from the start of the line, into the colonial section. 0 to the number of stations there. */
  setBack(stations: number, now?: boolean): void;
  /** Take the scroll position without the ease. */
  snap(): void;
  /** Screen position of one place at the station where the train stands. */
  project(anchor: number, out: Point): void;
  places: number;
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
  side: { az: -88, r: 36, h: 4.7, a: 9, th: 4.5, fov: 34 },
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
  calm: { az: -56, r: 40, h: 7, a: 4, tl: 5.2, th: 3.4, fov: 38 },
} satisfies Record<string, Rig>;

type Key = [number, Rig];

/** Camera positions for each stretch between two stations. The list repeats along the line: its last position is its first. */
// The view from above and the far views are for the journey. At a station the camera is near, so that the nameboard reads.
const SHOTS: Key[][] = [
  [[0, RIGS.hero], [0.5, RIGS.wheels], [1, RIGS.side]],
  [[0, RIGS.side], [0.32, RIGS.rear], [0.68, RIGS.wide], [1, RIGS.frontHigh]],
  [[0, RIGS.frontHigh], [0.36, RIGS.high], [0.7, RIGS.top], [1, RIGS.quarter]],
  [[0, RIGS.quarter], [0.5, RIGS.topRoll], [1, RIGS.low]],
  [[0, RIGS.low], [0.36, RIGS.front], [0.72, RIGS.chase], [1, RIGS.calm]],
  [[0, RIGS.calm], [0.5, RIGS.sideWide], [1, RIGS.side]],
  [[0, RIGS.side], [0.5, RIGS.wheels], [1, RIGS.hero]],
];

const S0 = 130;
const SPACING = 330;
const TAIL = 0.7;
const DWELL = 0.15;
/** Seconds of one cut between two eras. */
const BREAK = 0.45;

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

export async function startScene(
  canvas: HTMLCanvasElement,
  boards: BoardText[],
  entry: Record<number, EraEntry>,
  /** Number of stations before the start of the line. The scroll does not reach them. `setBack` does. */
  prelude: number,
  onFrame: (s: FrameState) => void,
): Promise<Scene> {
  await fontsReady();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = boards.length;
  const stationS = boards.map((_, i) => S0 + i * SPACING);
  const total = stationS[N - 1];
  const span = N - 1 - prelude + TAIL;
  const anchors = boards.map((_, i) => (i - prelude) / span);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const lens = new Lens();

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
  // Before 1958 the nameboard is black with white letters. After that it is pale with black letters, Urdu above.
  boards.forEach((b, i) => {
    scene.add(buildStation(line, stationS[i], b.en, b.ur, i, signals, b.era <= 1 ? 'black' : 'white'));
    // the objects of the era: boards, posters, branch tracks and small things on the platform
    scene.add(buildProps(line, stationS[i], b, i));
  });
  // The year stands in the fields before the first station of that year.
  scene.add(buildYear(line, stationS[0] + 150, boards[0].year));
  for (let i = 1; i < N; i++) {
    if (boards[i].year !== boards[i - 1].year) scene.add(buildYear(line, stationS[i] - 150, boards[i].year));
  }

  // One train for each era. Only one shows.
  const trains = new Map<number, Train>();
  const trainOf = (era: number): Train => {
    let t = trains.get(era);
    if (!t) {
      t = buildTrain(era);
      t.root.visible = false;
      scene.add(t.root);
      trains.set(era, t);
    }
    return t;
  };
  let trainEra = boards[prelude].era;
  let train = trainOf(trainEra);
  train.root.visible = true;
  // Make the other trains in spare time, so that a change of era does not stop the picture.
  const todo = [...new Set(boards.map((b) => b.era))].filter((e) => e !== trainEra);
  const makeNext = () => {
    const e = todo.shift();
    if (e === undefined) return;
    trainOf(e);
    window.setTimeout(makeNext, 220);
  };
  window.setTimeout(makeNext, 900);

  const steam = new Steam();
  scene.add(steam.group);

  // state
  let pTarget = 0;
  let p = 0;
  let view2 = 0;
  let view2Target = 0;
  let view3 = 0;
  let view3Target = 0;
  let place = 0;
  let shift = 0;
  let shiftTarget = 0;
  let lastS = S0 + prelude * SPACING;
  let back = 0;
  let backTarget = 0;
  let dir: 1 | -1 = 1;
  let emitAcc = 0;
  let cockAcc = 0;
  let portrait = 0;
  let breakLeft = 0;
  let move = 0;
  let event = 0;
  let wasStanding = true;

  const readScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    pTarget = max > 0 ? clamp(window.scrollY / max) : 0;
  };
  window.addEventListener('scroll', readScroll, { passive: true });
  readScroll();
  p = pTarget;

  const size = new THREE.Vector2();
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, w < 700 ? 1.6 : 2));
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(size);
    lens.setSize(size.x, size.y);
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
  const f2: Frame = { p: new THREE.Vector3(), t: new THREE.Vector3(), left: new THREE.Vector3() };
  const UP = new THREE.Vector3(0, 1, 0);
  const pos = new THREE.Vector3();
  const tgt = new THREE.Vector3();
  const pos2 = new THREE.Vector3();
  const tgt2 = new THREE.Vector3();
  const pos3 = new THREE.Vector3();
  const spot = new THREE.Vector3();
  const up = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const vel = new THREE.Vector3();
  const ndc = new THREE.Vector3();
  let near = 0;

  const put = (rig: Required<Rig>, s: number, outPos: THREE.Vector3, outTgt: THREE.Vector3) => {
    line.frame(s - rig.a, f);
    const az = THREE.MathUtils.degToRad(rig.az);
    outPos.copy(f.p).addScaledVector(f.t, rig.r * Math.cos(az)).addScaledVector(f.left, rig.r * Math.sin(az));
    outPos.y = rig.h;
    outTgt.copy(f.p).addScaledVector(f.t, rig.tf).addScaledVector(f.left, rig.tl);
    outTgt.y = rig.th;
  };

  /** World position of one place at a station. */
  const placeAt = (station: number, i: number, out: THREE.Vector3) => {
    const [ds, l, y] = ANCHORS[i % ANCHORS.length];
    line.frame(stationS[station] + ds, f2);
    out.copy(f2.p).addScaledVector(f2.left, l);
    // A station with more details than places puts the next details higher.
    out.y = y + Math.floor(i / ANCHORS.length) * 2.4;
  };

  const clock = new THREE.Clock();
  const state: FrameState = { p: 0, from: prelude, to: prelude, t: 0, standing: true, tail: 0, route: 0, back: 0, dir: 1, era: trainEra, boundary: false, eraTo: trainEra };

  const tick = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;
    p = reduced ? pTarget : p + (pTarget - p) * (1 - Math.exp(-dt * 4.2));
    if (Math.abs(pTarget - p) < 0.00002) p = pTarget;
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 3.4);
    view2 += (view2Target - view2) * ease;
    view3 += (view3Target - view3) * ease;
    shift += (shiftTarget - shift) * ease;
    back = reduced ? backTarget : back + (backTarget - back) * (1 - Math.exp(-dt * 2.6));
    if (Math.abs(backTarget - back) < 0.0005) back = backTarget;

    // where is the train? The scroll moves it on the line. `back` moves it into the colonial section.
    const x = Math.max(0, prelude + p * span - back);
    const seg = Math.min(N - 2, Math.floor(x));
    const inTail = x >= N - 1;
    const t = inTail ? 1 : x - seg;
    const te = t < DWELL ? 0 : t > 1 - DWELL ? 1 : smoother((t - DWELL) / (1 - 2 * DWELL));
    const s = stationS[seg] + SPACING * te;
    const tail = inTail ? clamp((x - (N - 1)) / TAIL) : 0;
    near = te < 0.5 ? seg : seg + 1;
    const standing = inTail || te === 0 || te === 1;

    // which era? The lens of a lawful change blends. The lens of a break cuts.
    const eraA = boards[seg].era;
    const eraB = boards[seg + 1].era;
    const boundary = eraA !== eraB;
    const cut = boundary && entry[eraB] === 'cut';
    let mix = 0;
    if (boundary) mix = cut ? (te >= 0.5 ? 1 : 0) : smooth(clamp((te - 0.3) / 0.4));
    const eraNow = boundary && te >= 0.5 ? eraB : eraA;
    if (eraNow !== trainEra) {
      train.root.visible = false;
      train = trainOf(eraNow);
      train.root.visible = true;
      trainEra = eraNow;
      if (cut && !reduced) breakLeft = BREAK;
    }
    train.setDistance(line, s);

    const speed = Math.abs(s - lastS) / Math.max(dt, 0.001);
    if (Math.abs(s - lastS) > 0.002) dir = s > lastS ? 1 : -1;
    lastS = s;

    // camera
    const tc = clamp((t - DWELL * 0.55) / (1 - DWELL * 1.1));
    // The first station of the line has the first camera position.
    const shots = SHOTS[(((seg - prelude) % SHOTS.length) + SHOTS.length) % SHOTS.length];
    // After the last station the camera stays behind and the train leaves.
    let rig = inTail ? mixRig(shots[shots.length - 1][1], RIGS.farewell, smoother(smooth(tail))) : sample(shots, tc);
    if (reduced) rig = mixRig(RIGS.calm, RIGS.calm, 0);
    // On a tall screen the view from above keeps the track in the middle.
    const centre = 1 - portrait * rig.top;
    rig.tl *= centre;
    if (rig.top > 0.5) rig.r *= centre;
    // On a tall screen the camera stands back, so that the train and the nameboard fit.
    else {
      // At a station it stands back a little more and turns to the nameboard.
      const stop = 1 - clamp(Math.min(te, 1 - te) * 8);
      rig.r *= 1 + (0.2 + 0.1 * stop) * portrait;
      rig.tl += (5.1 + 2.4 * stop) * portrait;
    }
    put(rig, s, pos, tgt);
    if (view2 > 0.001) {
      // zoom level 2: the camera stands off the end of the platform and shows the whole station
      line.frame(stationS[near], f);
      tgt2.copy(f.p).addScaledVector(f.t, -19).addScaledVector(f.left, 5.5);
      tgt2.y = 3.8;
      pos2.copy(f.p).addScaledVector(f.t, 25).addScaledVector(f.left, -17.5 - 6 * portrait);
      pos2.y = 8.8;
      const k = smoother(clamp(view2));
      pos.lerp(pos2, k);
      tgt.lerp(tgt2, k);
      rig.fov = lerp(rig.fov, 46, k);
      rig.roll = lerp(rig.roll, 0, k);
      rig.top = lerp(rig.top, 0, k);
      if (view3 > 0.001) {
        // zoom level 3: the camera moves in to one place
        placeAt(near, place, spot);
        pos3.copy(pos2).sub(spot).normalize().multiplyScalar(12).add(spot);
        pos3.y = Math.max(2.6, pos3.y);
        const k3 = smoother(clamp(view3));
        pos.lerp(pos3, k3);
        tgt.lerp(spot, k3);
        rig.fov = lerp(rig.fov, 34, k3);
      }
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

    // steam of a steam locomotive, thin grey exhaust of a diesel
    const moving = speed > 0.5;
    if (!reduced) {
      line.frame(s, f);
      if (train.kind === 'steam') {
        const rate = moving ? clamp(4 + speed * 0.5, 4, 22) : 1.3;
        emitAcc += dt * rate;
        while (emitAcc > 1) {
          emitAcc -= 1;
          train.stack.getWorldPosition(tmp);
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
      } else {
        emitAcc += dt * (moving ? clamp(2 + speed * 0.2, 2, 9) : 0.8);
        while (emitAcc > 1) {
          emitAcc -= 1;
          train.stack.getWorldPosition(tmp);
          vel.set((Math.random() - 0.5) * 0.5, (moving ? 3.2 : 1.4) + Math.random(), (Math.random() - 0.5) * 0.5);
          steam.emit(tmp, vel, 0.5, moving ? 3.4 : 1.6, moving ? 1.5 : 2.0, 0x6b6660);
        }
      }
      steam.update(dt);
    }

    // signals drop when the train leaves a station
    for (let i = 0; i < signals.length; i++) {
      const gone = clamp((s - signals[i].s) / 14);
      signals[i].arm.rotation.z = -0.85 * smooth(gone);
    }

    // the lens
    const sig = boards[near].signal;
    if (standing && !wasStanding && sig === 'break' && !reduced) breakLeft = BREAK;
    wasStanding = standing;
    move += ((moving ? 1 : 0) - move) * (1 - Math.exp(-dt * 5));
    event += ((standing && sig === 'emergency' ? 1 : 0) - event) * (1 - Math.exp(-dt * 2.2));
    breakLeft = Math.max(0, breakLeft - dt);
    const u = lens.uniforms;
    u.uTime.value = reduced ? 0 : time;
    u.uA.value = eraA;
    u.uB.value = eraB;
    u.uMix.value = mix;
    u.uBreak.value = breakLeft > 0 ? Math.sin((1 - breakLeft / BREAK) * Math.PI) : 0;
    u.uEvent.value = event;
    u.uMove.value = reduced ? 0 : move;
    u.uOpen.value = smoother(clamp(view2));
    lens.render(renderer, scene, camera);

    state.p = p;
    state.from = inTail ? N - 1 : seg;
    state.to = inTail ? N - 1 : seg + 1;
    state.t = inTail ? 0 : te;
    state.standing = standing;
    if (!inTail && te === 1) state.from = seg + 1;
    state.tail = tail;
    state.route = inTail ? 1 : (seg + te - prelude) / (N - 1 - prelude);
    state.back = back;
    state.dir = dir;
    state.era = eraNow;
    state.boundary = boundary && !standing;
    state.eraTo = dir > 0 ? eraB : eraA;
    onFrame(state);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  return {
    anchors,
    span,
    places: ANCHORS.length,
    setView(level, anchor, now) {
      view2Target = level >= 2 ? 1 : 0;
      view3Target = level >= 3 ? 1 : 0;
      if (anchor !== undefined) place = anchor;
      if (now) {
        view2 = view2Target;
        view3 = view3Target;
      }
    },
    setShift(x, now) {
      shiftTarget = x;
      if (now) shift = x;
    },
    setBack(n, now) {
      backTarget = clamp(n, 0, prelude);
      if (now) back = backTarget;
    },
    snap() {
      readScroll();
      p = pTarget;
      back = backTarget;
    },
    project(anchor, out) {
      placeAt(near, anchor, ndc);
      ndc.project(camera);
      out.ok = ndc.z > -1 && ndc.z < 1 && Math.abs(ndc.x) < 0.98 && Math.abs(ndc.y) < 0.98;
      out.x = (ndc.x * 0.5 + 0.5) * window.innerWidth;
      out.y = (-ndc.y * 0.5 + 0.5) * window.innerHeight;
    },
  };
}
