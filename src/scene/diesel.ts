import * as THREE from 'three';
import { C, box, cyl, cylX, cylZ, mesh, toon, toonMap } from './util';
import { GAUGE } from './track';
import { chevronTexture, dieselCabTexture, dieselSideTexture, dieselWindowsTexture, hazardTexture, noseTexture, plateTexture, type DieselLivery } from './textures';

const HALF = GAUGE / 2;
const D = THREE.DoubleSide;
/** Height of the top of the frame above the rail. */
const DECK = 1.5;

/**
 * nose: a full-width body with a round nose (ALCo DL500).
 * hood: a narrow engine hood, a cab and a low short hood (GMU-30, HBU-20, PHA-20, RGE-24, HGMU-30).
 * wide: a full-width body with a wide cab and a low nose (ZCU-30).
 */
export type DieselForm = 'nose' | 'hood' | 'wide';

export interface DieselSpec {
  form: DieselForm;
  length: number;
  livery: DieselLivery;
  /** Colour of the pale band of the DL500. */
  band?: string;
  /** False for the DL500: its photo shows a red beam and no yellow and black plate. */
  hazard: boolean;
}

// Each paint scheme comes from one reference photo in Partition-Archive-Images/Railway-Eras.
const WHITE = '#f2efe4';
const RED = '#b3202a';
const YELLOW = '#e8c21f';

export const DIESELS: Record<number, DieselSpec> = {
  // ALCo DL500 No. 3806: dark green, a pale band with red lines, a red beam.
  2: {
    form: 'nose',
    length: 17.6,
    band: '#e6dba2',
    hazard: false,
    livery: {
      body: '#1d3a2c',
      dark: '#10231a',
      light: '#3f6a52',
      stripes: [
        [0.34, 0.3, '#e6dba2'],
        [0.325, 0.018, RED],
        [0.64, 0.018, RED],
      ],
      chevron: [],
      number: '3806',
      cls: 'DL500',
      text: '#e6dba2',
    },
  },
  // GMU-30 No. 4734: dark green, two white lines, a white V on the nose, yellow numbers.
  3: {
    form: 'hood',
    length: 18.2,
    hazard: true,
    livery: {
      body: '#1c4a33',
      dark: '#0f2b1e',
      light: '#3d7a58',
      stripes: [
        [0.12, 0.035, WHITE],
        [0.2, 0.035, WHITE],
      ],
      chevron: [WHITE, WHITE],
      number: '4734',
      cls: 'GMU-30',
      text: YELLOW,
    },
  },
  // HBU-20 No. 8075: dark green, one white line, a white V on the nose.
  4: {
    form: 'hood',
    length: 16.4,
    hazard: true,
    livery: {
      body: '#1f4f39',
      dark: '#102c20',
      light: '#3f7d5d',
      stripes: [[0.3, 0.04, WHITE]],
      chevron: [WHITE, WHITE],
      number: '8075',
      cls: 'HBU-20',
      text: YELLOW,
    },
  },
  // PHA-20 No. 8318: green, a red V with white edges.
  5: {
    form: 'hood',
    length: 16.8,
    hazard: true,
    livery: {
      body: '#2c7a50',
      dark: '#17472e',
      light: '#58a67b',
      stripes: [
        [0.3, 0.03, WHITE],
        [0.33, 0.05, '#c8202a'],
        [0.38, 0.03, WHITE],
      ],
      chevron: [WHITE, '#c8202a', WHITE],
      number: '8318',
      cls: 'PHA-20',
      text: YELLOW,
    },
  },
  // RGE-24 No. 5206: light green, a V of white, red and yellow.
  6: {
    form: 'hood',
    length: 17.2,
    hazard: true,
    livery: {
      body: '#4f9a3f',
      dark: '#2c6126',
      light: '#7fc56c',
      stripes: [
        [0.3, 0.035, WHITE],
        [0.335, 0.035, RED],
        [0.37, 0.04, YELLOW],
      ],
      chevron: [WHITE, RED, YELLOW],
      number: '5206',
      cls: 'RGE-24',
      text: YELLOW,
    },
  },
  // HGMU-30 No. 8203: green, two white lines, a white V.
  7: {
    form: 'hood',
    length: 18.6,
    hazard: true,
    livery: {
      body: '#3d8a3a',
      dark: '#225423',
      light: '#6db868',
      stripes: [
        [0.16, 0.035, WHITE],
        [0.26, 0.035, WHITE],
      ],
      chevron: [WHITE, WHITE],
      number: '8203',
      cls: 'HGMU-30',
      text: YELLOW,
    },
  },
  // ZCU-30 No. 6354: dark green, lines of white, red and white, a wide cab.
  8: {
    form: 'wide',
    length: 19.4,
    hazard: true,
    livery: {
      body: '#1f4d3a',
      dark: '#102b20',
      light: '#3f7a5f',
      stripes: [
        [0.42, 0.035, WHITE],
        [0.455, 0.05, RED],
        [0.505, 0.035, WHITE],
      ],
      chevron: [WHITE, RED, WHITE],
      number: '6354',
      cls: 'ZCU-30',
      text: YELLOW,
    },
  },
};

export interface Spinner {
  obj: THREE.Object3D;
  r: number;
  phase: number;
}

/** A solid wheel. Two bolts off the centre show that it turns. Its axle is on X. */
function disc(R: number): THREE.Group {
  const g = new THREE.Group();
  g.add(cylX(R, 0.14, toon(C.steel), 0, 0, 0, 28));
  for (const side of [1, -1]) {
    g.add(cylX(R * 0.8, 0.02, toon(C.frame), side * 0.075, 0, 0, 24));
    g.add(cylX(R * 0.22, 0.06, toon(C.steel), side * 0.09, 0, 0, 12));
    g.add(cylX(0.05, 0.05, toon(C.steel), side * 0.09, R * 0.52, 0, 8));
    g.add(cylX(0.05, 0.05, toon(C.steel), side * 0.09, -R * 0.52, 0, 8));
  }
  return g;
}

function buffer(x: number, y: number, z: number, dir: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  g.add(cylZ(0.09, 0.11, 0.4, toon(C.frame), 0, 0, dir * 0.2, 12));
  g.add(cylZ(0.27, 0.27, 0.07, toon(C.steel), 0, 0, dir * 0.42, 20));
  g.position.set(x, y, z);
  return g;
}

/** A flat panel with a texture. side: 1 left, -1 right, 0 front, 2 rear. */
function panel(w: number, h: number, mat: THREE.Material, x: number, y: number, z: number, face: 'left' | 'right' | 'front' | 'rear'): THREE.Mesh {
  const m = mesh(new THREE.PlaneGeometry(w, h), mat, x, y, z);
  m.rotation.y = face === 'left' ? Math.PI / 2 : face === 'right' ? -Math.PI / 2 : face === 'rear' ? Math.PI : 0;
  m.castShadow = false;
  return m;
}

function archedRoof(w: number, len: number, mat: THREE.Material, y: number, z: number): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(w / 2 + 0.05, w / 2 + 0.05, len, 20, 1, false, -Math.PI / 2, Math.PI);
  geo.rotateX(Math.PI / 2);
  geo.rotateZ(Math.PI / 2);
  const roof = mesh(geo, mat, 0, y, z);
  roof.scale.set(1, 0.26, 1);
  return roof;
}

/** A diesel locomotive. Local +Z is the front. The origin is the centre, at the top of the rail. */
export function buildDiesel(spec: DieselSpec, spinners: Spinner[]): { group: THREE.Group; stack: THREE.Object3D } {
  const g = new THREE.Group();
  const lv = spec.livery;
  const L = spec.length;
  const bodyHex = new THREE.Color(lv.body).getHex();
  const bodyM = toon(bodyHex);
  const darkM = toon(new THREE.Color(lv.dark).getHex());
  const frameM = toon(C.frame);
  const redM = toon(0xc5281f);
  const steelM = toon(C.steel);
  const creamM = new THREE.MeshBasicMaterial({ color: C.cream });

  // frame, beams, buffers and the plate below each beam
  g.add(box(2.9, 0.34, L, frameM, 0, DECK - 0.17, 0));
  const hazardM = spec.hazard ? new THREE.MeshBasicMaterial({ map: hazardTexture() }) : redM;
  for (const dir of [1, -1] as const) {
    g.add(box(2.92, 0.74, 0.22, redM, 0, 1.2, dir * (L / 2 - 0.11)));
    for (const sx of [1, -1]) g.add(buffer(sx * 0.98, 1.2, dir * (L / 2 - 0.02), dir));
    g.add(box(2.6, 0.56, 0.1, frameM, 0, 0.5, dir * (L / 2 - 0.2)));
    g.add(panel(2.6, 0.56, hazardM, 0, 0.5, dir * (L / 2 - 0.14), dir > 0 ? 'front' : 'rear'));
    g.add(box(0.14, 0.22, 0.36, frameM, 0, 1.0, dir * (L / 2 + 0.12)));
    // steps at each corner
    for (const sx of [1, -1]) {
      g.add(box(0.5, 0.06, 0.5, frameM, sx * 1.22, 0.62, dir * (L / 2 - 0.75)));
      g.add(box(0.5, 0.06, 0.5, frameM, sx * 1.22, 1.02, dir * (L / 2 - 0.75)));
    }
  }
  // fuel tank and two bogies with three axles each
  g.add(box(2.3, 0.8, 3.6, frameM, 0, 0.72, 0));
  g.add(cylZ(0.3, 0.3, 2.2, frameM, 1.0, 0.9, 2.9, 12));
  for (const bz of [L / 2 - 3.7, -(L / 2 - 3.7)]) {
    g.add(box(2.4, 0.42, 4.5, frameM, 0, 0.66, bz));
    for (const sx of [1, -1]) {
      for (const dz of [-1.6, 0, 1.6]) {
        const w = disc(0.52);
        w.position.set(sx * HALF, 0.52, bz + dz);
        g.add(w);
        spinners.push({ obj: w, r: 0.52, phase: bz + dz });
        g.add(box(0.16, 0.3, 0.42, frameM, sx * 1.12, 0.52, bz + dz));
        g.add(box(0.1, 0.07, 1.1, frameM, sx * 1.14, 0.84, bz + dz));
      }
      g.add(box(0.12, 0.18, 4.4, frameM, sx * 1.1, 0.4, bz));
    }
  }

  const stack = new THREE.Object3D();
  const sideM = (panels: number, letters: boolean) => toonMap(dieselSideTexture(lv, panels, letters));
  const cabM = toonMap(dieselCabTexture(lv));
  const winM = toonMap(dieselWindowsTexture(lv));
  const numberM = toonMap(plateTexture(lv.number, '#17161a', '#f1e7c9'));

  /** Lamps and number boards above the windows. */
  const lamps = (y: number, z: number) => {
    g.add(box(0.62, 0.52, 0.3, bodyM, 0, y, z - 0.12));
    for (const [dx, dy] of [
      [-0.14, 0.11],
      [0.14, 0.11],
      [-0.14, -0.11],
      [0.14, -0.11],
    ]) {
      g.add(cylZ(0.1, 0.1, 0.03, creamM, dx, y + dy, z + 0.045, 12));
    }
    for (const sx of [1, -1]) g.add(panel(0.72, 0.15 * 1.9, numberM, sx * 0.86, y, z + 0.02, 'front'));
  };

  if (spec.form === 'hood') {
    const plat = 0.95;
    const noseLen = 2.2;
    const cabLen = 2.5;
    const hoodW = 2.1;
    const hoodH = 2.5;
    const noseH = 1.55;
    const cabH = 2.85;
    const noseZ = L / 2 - plat - noseLen / 2;
    const cabZ = L / 2 - plat - noseLen - cabLen / 2;
    const hoodLen = L - plat * 2 - noseLen - cabLen;
    const hoodZ = cabZ - cabLen / 2 - hoodLen / 2;

    // long hood
    g.add(box(hoodW, hoodH, hoodLen, bodyM, 0, DECK + hoodH / 2, hoodZ));
    const longM = sideM(9, true);
    g.add(panel(hoodLen, hoodH, longM, hoodW / 2 + 0.008, DECK + hoodH / 2, hoodZ, 'left'));
    g.add(panel(hoodLen, hoodH, longM, -hoodW / 2 - 0.008, DECK + hoodH / 2, hoodZ, 'right'));
    g.add(box(hoodW + 0.08, 0.1, hoodLen, darkM, 0, DECK + hoodH + 0.05, hoodZ));
    for (const dz of [-hoodLen * 0.3, -hoodLen * 0.08]) g.add(cyl(0.55, 0.55, 0.14, darkM, 0, DECK + hoodH + 0.14, hoodZ + dz, 20));
    g.add(box(0.5, 0.34, 0.8, frameM, 0, DECK + hoodH + 0.2, hoodZ + hoodLen / 2 - 1.4));
    stack.position.set(0, DECK + hoodH + 0.5, hoodZ + hoodLen / 2 - 1.4);

    // cab
    g.add(box(2.86, cabH, cabLen, bodyM, 0, DECK + cabH / 2, cabZ));
    g.add(panel(cabLen, cabH, cabM, 1.438, DECK + cabH / 2, cabZ, 'left'));
    g.add(panel(cabLen, cabH, cabM, -1.438, DECK + cabH / 2, cabZ, 'right'));
    g.add(panel(2.86, cabH, winM, 0, DECK + cabH / 2, cabZ + cabLen / 2 + 0.008, 'front'));
    g.add(panel(2.86, cabH, winM, 0, DECK + cabH / 2, cabZ - cabLen / 2 - 0.008, 'rear'));
    g.add(box(3.02, 0.12, cabLen + 0.34, darkM, 0, DECK + cabH + 0.06, cabZ));
    lamps(DECK + cabH + 0.36, cabZ + cabLen / 2 + 0.16);

    // short hood, with the V of Pakistan Railways on its end
    g.add(box(hoodW, noseH, noseLen, bodyM, 0, DECK + noseH / 2, noseZ));
    g.add(panel(hoodW, noseH, toonMap(chevronTexture(lv)), 0, DECK + noseH / 2, noseZ + noseLen / 2 + 0.008, 'front'));
    g.add(box(hoodW + 0.06, 0.08, noseLen + 0.04, darkM, 0, DECK + noseH + 0.04, noseZ));

    // hand rails along the walkways and across the front
    for (const sx of [1, -1]) {
      g.add(box(0.05, 0.05, L - 1.0, steelM, sx * 1.42, DECK + 1.0, 0));
      for (let z = -L / 2 + 0.5; z <= L / 2 - 0.5; z += 1.75) g.add(box(0.05, 1.0, 0.05, steelM, sx * 1.42, DECK + 0.5, z));
    }
    for (const dir of [1, -1]) {
      for (const x of [-0.95, -0.35, 0.35, 0.95]) g.add(box(0.05, 1.0, 0.05, steelM, x, DECK + 0.5, dir * (L / 2 - 0.2)));
      for (const sx of [1, -1]) g.add(box(0.72, 0.05, 0.05, steelM, sx * 1.06, DECK + 1.0, dir * (L / 2 - 0.2)));
    }
  } else {
    const noseLen = spec.form === 'nose' ? 2.3 : 1.3;
    const bodyH = spec.form === 'nose' ? 2.75 : 2.85;
    const bodyLen = L - noseLen;
    const bodyZ = -noseLen / 2;
    const front = bodyZ + bodyLen / 2;

    // full-width body
    g.add(box(2.9, bodyH, bodyLen, bodyM, 0, DECK + bodyH / 2, bodyZ));
    const longM = sideM(11, spec.form === 'wide');
    g.add(panel(bodyLen, bodyH, longM, 1.458, DECK + bodyH / 2, bodyZ, 'left'));
    g.add(panel(bodyLen, bodyH, longM, -1.458, DECK + bodyH / 2, bodyZ, 'right'));
    g.add(archedRoof(2.9, bodyLen, toon(new THREE.Color(lv.dark).getHex(), D), DECK + bodyH, bodyZ));
    for (const dz of [-bodyLen * 0.28, -bodyLen * 0.05]) g.add(cyl(0.55, 0.55, 0.14, frameM, 0, DECK + bodyH + 0.36, bodyZ + dz, 20));
    g.add(box(0.5, 0.3, 0.8, frameM, 0, DECK + bodyH + 0.4, bodyZ + bodyLen * 0.2));
    stack.position.set(0, DECK + bodyH + 0.7, bodyZ + bodyLen * 0.2);

    // cab at the front of the body
    const cabLen = 2.4;
    g.add(panel(cabLen, bodyH, cabM, 1.466, DECK + bodyH / 2, front - cabLen / 2, 'left'));
    g.add(panel(cabLen, bodyH, cabM, -1.466, DECK + bodyH / 2, front - cabLen / 2, 'right'));
    g.add(panel(2.9, bodyH, winM, 0, DECK + bodyH / 2, front + 0.008, 'front'));
    g.add(panel(2.9, bodyH, toonMap(dieselSideTexture(lv, 2, false)), 0, DECK + bodyH / 2, bodyZ - bodyLen / 2 - 0.008, 'rear'));

    if (spec.form === 'nose') {
      // round nose of the DL500, with one large lamp
      const nose = mesh(new THREE.SphereGeometry(1, 28, 18), toonMap(noseTexture(lv, spec.band ?? '#e6dba2')), 0, DECK + 0.72, front - 0.1);
      nose.scale.set(1.44, 0.95, noseLen + 0.1);
      g.add(nose);
      g.add(cylZ(0.28, 0.28, 0.3, frameM, 0, DECK + 1.2, L / 2 - 0.42, 18));
      g.add(cylZ(0.23, 0.23, 0.02, creamM, 0, DECK + 1.2, L / 2 - 0.26, 18));
      for (const sx of [1, -1]) g.add(panel(0.72, 0.29, numberM, sx * 0.9, DECK + bodyH - 0.2, front + 0.02, 'front'));
    } else {
      // low nose of the ZCU-30, with the V on its end
      g.add(box(2.9, 1.5, noseLen, bodyM, 0, DECK + 0.75, L / 2 - noseLen / 2));
      g.add(panel(2.9, 1.5, toonMap(chevronTexture(lv)), 0, DECK + 0.75, L / 2 + 0.008, 'front'));
      g.add(box(2.94, 0.08, noseLen + 0.04, darkM, 0, DECK + 1.54, L / 2 - noseLen / 2));
      lamps(DECK + bodyH + 0.1, front + 0.16);
    }
    for (const sx of [1, -1]) {
      // hand rail beside the cab door
      g.add(box(0.05, 1.5, 0.05, steelM, sx * 1.5, DECK + 0.9, front - cabLen + 0.1));
    }
  }
  g.add(stack);
  return { group: g, stack };
}
