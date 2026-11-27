import * as THREE from 'three';
import { rng } from './util';

export const FONT_LATIN = '"Archivo Variable", "Archivo", sans-serif';
export const FONT_URDU = '"Noto Nastaliq Urdu Variable", "Noto Nastaliq Urdu", serif';

export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

export function tex(c: HTMLCanvasElement, repeat = false): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function setFont(ctx: CanvasRenderingContext2D, weight: number, px: number, stretch: string, family = FONT_LATIN) {
  ctx.font = `${weight} ${px}px ${family}`;
  // Width axis of the variable font.
  (ctx as unknown as { fontStretch: string }).fontStretch = stretch;
}

/** Dry-brush marks, so that a flat colour reads as paint. */
export function brush(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number, dark: string, light: string, n = 260, horizontal = true) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const y = r() * h;
    const len = (horizontal ? w : h) * (0.05 + r() * 0.22);
    const th = 1 + r() * (horizontal ? h : w) * 0.012;
    ctx.globalAlpha = 0.03 + r() * 0.07;
    ctx.fillStyle = r() > 0.5 ? dark : light;
    if (horizontal) ctx.fillRect(x - len / 2, y, len, th);
    else ctx.fillRect(x, y - len / 2, th, len);
  }
  ctx.globalAlpha = 1;
}

/**
 * Station nameboard.
 * black: white wide capitals on black, Urdu below. Source: the Lahore board from before Partition.
 * white: Urdu above, black capitals below, on a pale board with a green frame. Source: the Sangla Hill and Kotri boards.
 */
export function nameboardTexture(en: string, ur: string, style: 'black' | 'white' = 'black'): THREE.CanvasTexture {
  const W = 1536;
  const H = 640;
  const [c, ctx] = canvas(1024, 427);
  ctx.scale(1024 / W, 427 / H);
  const white = style === 'white';
  const ground = white ? '#efe9d8' : '#1d1a1c';
  const ink = white ? '#1f1a17' : '#f4efe2';
  ctx.fillStyle = white ? '#9fb7a2' : ground;
  ctx.fillRect(0, 0, W, H);
  if (white) {
    ctx.fillStyle = ground;
    ctx.fillRect(34, 34, W - 68, H - 68);
    brush(ctx, W, H, 13, '#b9ad8f', '#ffffff', 160);
  } else {
    brush(ctx, W, H, 11, '#000000', '#4a4448', 120);
    ctx.strokeStyle = '#efe9da';
    ctx.lineWidth = 10;
    ctx.strokeRect(22, 22, W - 44, H - 44);
  }
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  // The Latin line is in the upper part on a black board and in the lower part on a white board.
  const latinBase = white ? 560 : 300;
  const urduTop = white ? 60 : 378;
  let px = white ? 190 : 250;
  setFont(ctx, 800, px, 'expanded');
  while (ctx.measureText(en).width > W - 170 && px > 80) {
    px -= 6;
    setFont(ctx, 800, px, 'expanded');
  }
  ctx.fillText(en, W / 2, latinBase);
  if (!white) ctx.fillRect(70, 350, W - 140, 6);
  // The Urdu line must stay clear of the Latin line and of the frame.
  ctx.direction = 'rtl';
  const room = white ? 300 : 204;
  let base = urduTop + room * 0.7;
  for (let upx = white ? 170 : 126; upx > 70; upx -= 6) {
    ctx.font = `600 ${upx}px ${FONT_URDU}`;
    const m = ctx.measureText(ur);
    const need = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    if (need <= room) {
      base = urduTop + m.actualBoundingBoxAscent + (room - need) / 2;
      break;
    }
  }
  ctx.fillText(ur, W / 2, base);
  return tex(c);
}

/** Small plain board, one line. */
export function signTexture(en: string, ur: string): THREE.CanvasTexture {
  const [c, ctx] = canvas(1024, 512);
  ctx.fillStyle = '#1d1a1c';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#efe9da';
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, c.width - 32, c.height - 32);
  ctx.fillStyle = '#f4efe2';
  ctx.textAlign = 'center';
  const lines = en.split('\n');
  setFont(ctx, 800, 104, 'semi-expanded');
  lines.forEach((ln, i) => ctx.fillText(ln, c.width / 2, 140 + i * 112));
  ctx.direction = 'rtl';
  ctx.font = `600 92px ${FONT_URDU}`;
  ctx.fillText(ur, c.width / 2, 430);
  return tex(c);
}

/** Colours of a coach side, from the top down: the upper part, the band at the windows, the lower part. */
export interface CoachLivery {
  upper: string;
  band: string;
  lower: string;
  /** Thin lines above and below the band. */
  line: string;
  /** Dark and light paint marks. */
  dark: string;
  light: string;
}

/** Coach side: three bands of colour, a row of shaded windows and three doors. */
export function coachSideTexture(seed: number, lv: CoachLivery): THREE.CanvasTexture {
  const [c, ctx] = canvas(2048, 340);
  ctx.fillStyle = lv.upper;
  ctx.fillRect(0, 0, c.width, 52);
  ctx.fillStyle = lv.band;
  ctx.fillRect(0, 52, c.width, 148);
  ctx.fillStyle = lv.lower;
  ctx.fillRect(0, 200, c.width, 140);
  brush(ctx, c.width, c.height, seed, lv.dark, lv.light, 300);
  // waist line and cant rail
  ctx.fillStyle = lv.line;
  ctx.fillRect(0, 196, c.width, 6);
  ctx.fillRect(0, 48, c.width, 5);
  ctx.fillStyle = lv.dark;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(0, 300, c.width, 40);
  ctx.globalAlpha = 1;
  const doors = [70, 990, 1900];
  const drawDoor = (x: number) => {
    ctx.fillStyle = lv.lower;
    ctx.fillRect(x - 46, 52, 92, 250);
    ctx.strokeStyle = lv.dark;
    ctx.lineWidth = 4;
    ctx.strokeRect(x - 46, 52, 92, 250);
    ctx.fillStyle = '#26252e';
    ctx.fillRect(x - 28, 74, 56, 84);
    ctx.fillStyle = '#d9b85a';
    ctx.fillRect(x + 26, 190, 10, 30);
  };
  doors.forEach(drawDoor);
  let x = 150;
  while (x < 1830) {
    if (doors.some((d) => Math.abs(d - (x + 46)) < 120)) {
      x += 30;
      continue;
    }
    // window with frame and louvre shade
    ctx.fillStyle = lv.light;
    ctx.fillRect(x - 6, 66, 104, 112);
    ctx.fillStyle = '#26252e';
    ctx.fillRect(x, 72, 92, 100);
    ctx.fillStyle = '#4b4a58';
    ctx.fillRect(x, 72, 92, 26);
    ctx.fillStyle = lv.light;
    ctx.fillRect(x + 44, 72, 4, 100);
    x += 128;
  }
  return tex(c);
}

/** Tender side: black, lined in red, with the letters of the railway. Source: SPS No. 3157. */
export function tenderSideTexture(letters: string): THREE.CanvasTexture {
  const [c, ctx] = canvas(1536, 420);
  ctx.fillStyle = '#232024';
  ctx.fillRect(0, 0, c.width, c.height);
  brush(ctx, c.width, c.height, 5, '#0f0d10', '#4d484f', 240);
  ctx.strokeStyle = '#b3352a';
  ctx.lineWidth = 6;
  ctx.strokeRect(46, 44, c.width - 92, c.height - 88);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setFont(ctx, 700, 120, 'expanded');
  // the letters stand far apart, as on the tender of No. 3157
  const parts = letters.split(' ');
  const span = c.width * 0.5;
  parts.forEach((ch, i) => {
    const x = c.width / 2 + (parts.length === 1 ? 0 : (i / (parts.length - 1) - 0.5) * span);
    ctx.fillStyle = '#5a3a1c';
    ctx.fillText(ch, x + 4, c.height / 2 + 10);
    ctx.fillStyle = '#d9b85a';
    ctx.fillText(ch, x, c.height / 2 + 6);
  });
  return tex(c);
}

/** Cab side: black, with a red window shutter and a number plate. Source: SPS No. 3157. */
export function cabSideTexture(number: string, cls: string): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 640);
  ctx.fillStyle = '#232024';
  ctx.fillRect(0, 0, c.width, c.height);
  brush(ctx, c.width, c.height, 8, '#0f0d10', '#4d484f', 120);
  // window opening and its red shutter
  ctx.fillStyle = '#141216';
  ctx.fillRect(150, 70, 250, 220);
  ctx.fillStyle = '#c5412c';
  ctx.fillRect(96, 70, 92, 220);
  ctx.fillStyle = '#8f2a1c';
  for (let y = 84; y < 282; y += 22) ctx.fillRect(96, y, 92, 5);
  // number plate
  ctx.strokeStyle = '#d9b85a';
  ctx.lineWidth = 6;
  ctx.strokeRect(150, 372, 212, 150);
  ctx.fillStyle = '#d9b85a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setFont(ctx, 800, 84, 'normal');
  ctx.fillText(number, 256, 428);
  setFont(ctx, 700, 40, 'normal');
  ctx.fillText(cls, 256, 492);
  return tex(c);
}

/** Paint scheme of a diesel locomotive. Each scheme comes from one reference photo. */
export interface DieselLivery {
  body: string;
  dark: string;
  light: string;
  /** Lines along the side: position from the top (0 to 1), height (0 to 1) and colour. */
  stripes: [number, number, string][];
  /** Colours of the V on the nose, from the outer line to the inner line. */
  chevron: string[];
  number: string;
  cls: string;
  /** Colour of the numbers and the letters. */
  text: string;
}

/** Long side of a diesel body: paint, lines, doors, louvres and the letters P R. */
export function dieselSideTexture(lv: DieselLivery, panels: number, letters = true): THREE.CanvasTexture {
  const [c, ctx] = canvas(2048, 400);
  ctx.fillStyle = lv.body;
  ctx.fillRect(0, 0, c.width, c.height);
  brush(ctx, c.width, c.height, 31, lv.dark, lv.light, 320);
  // doors of the engine room, with louvres in every second door
  const w = c.width / panels;
  for (let i = 0; i < panels; i++) {
    ctx.strokeStyle = lv.dark;
    ctx.lineWidth = 4;
    ctx.strokeRect(i * w + 8, 26, w - 16, c.height - 60);
    if (i % 2 === 0) {
      ctx.fillStyle = lv.dark;
      for (let y = 250; y < 340; y += 14) ctx.fillRect(i * w + 30, y, w - 60, 7);
    }
  }
  for (const [y, h, col] of lv.stripes) {
    ctx.fillStyle = col;
    ctx.fillRect(0, y * c.height, c.width, h * c.height);
  }
  if (letters) {
    ctx.fillStyle = lv.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    setFont(ctx, 800, 86, 'expanded');
    ctx.fillText('P', c.width / 2 - 120, 205);
    ctx.fillText('R', c.width / 2 + 120, 205);
  }
  return tex(c);
}

/** Cab side of a diesel: one window, a door, the number and the class. */
export function dieselCabTexture(lv: DieselLivery): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 560);
  ctx.fillStyle = lv.body;
  ctx.fillRect(0, 0, c.width, c.height);
  brush(ctx, c.width, c.height, 17, lv.dark, lv.light, 120);
  ctx.fillStyle = lv.light;
  ctx.fillRect(150, 50, 300, 170);
  ctx.fillStyle = '#1c2026';
  ctx.fillRect(162, 62, 276, 146);
  ctx.fillStyle = '#39424d';
  ctx.fillRect(162, 62, 276, 40);
  ctx.strokeStyle = lv.dark;
  ctx.lineWidth = 5;
  ctx.strokeRect(30, 40, 96, 480);
  ctx.fillStyle = lv.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setFont(ctx, 700, 34, 'normal');
  ctx.fillText(lv.cls, 300, 290);
  setFont(ctx, 800, 100, 'normal');
  ctx.fillText(lv.number, 300, 370);
  return tex(c);
}

/** Cab end with two windows. */
export function dieselWindowsTexture(lv: DieselLivery): THREE.CanvasTexture {
  const [c, ctx] = canvas(640, 512);
  ctx.fillStyle = lv.body;
  ctx.fillRect(0, 0, c.width, c.height);
  brush(ctx, c.width, c.height, 23, lv.dark, lv.light, 100);
  for (const x of [40, 340]) {
    ctx.fillStyle = lv.light;
    ctx.fillRect(x, 60, 260, 180);
    ctx.fillStyle = '#1c2026';
    ctx.fillRect(x + 12, 72, 236, 156);
    ctx.fillStyle = '#39424d';
    ctx.fillRect(x + 12, 72, 236, 44);
  }
  return tex(c);
}

/** Nose end: the V lines of Pakistan Railways and the number. */
export function chevronTexture(lv: DieselLivery): THREE.CanvasTexture {
  const [c, ctx] = canvas(640, 480);
  ctx.fillStyle = lv.body;
  ctx.fillRect(0, 0, c.width, c.height);
  brush(ctx, c.width, c.height, 29, lv.dark, lv.light, 100);
  const band = 44;
  lv.chevron.forEach((col, i) => {
    const top = 150 + i * (band + (lv.chevron.length > 2 ? 0 : 34));
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, top);
    ctx.lineTo(c.width / 2, top + 190);
    ctx.lineTo(c.width, top);
    ctx.lineTo(c.width, top + band);
    ctx.lineTo(c.width / 2, top + 190 + band);
    ctx.lineTo(0, top + band);
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillStyle = lv.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setFont(ctx, 800, 92, 'normal');
  ctx.fillText(lv.number, c.width / 2, 86);
  return tex(c);
}

/** Plate below the buffer beam: yellow and black lines at an angle. */
export function hazardTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 128);
  ctx.fillStyle = '#e8c21f';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#17161a';
  for (let x = -128; x < c.width + 128; x += 76) {
    ctx.beginPath();
    ctx.moveTo(x, c.height);
    ctx.lineTo(x + 38, c.height);
    ctx.lineTo(x + 38 + 90, 0);
    ctx.lineTo(x + 90, 0);
    ctx.closePath();
    ctx.fill();
  }
  return tex(c);
}

/** Paint for the round nose of the DL500: dark above, a pale band with dark lines, dark below. */
export function noseTexture(lv: DieselLivery, band: string): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 512);
  ctx.fillStyle = lv.body;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = band;
  ctx.fillRect(0, 150, c.width, 150);
  ctx.fillStyle = lv.body;
  for (const y of [186, 220, 254]) ctx.fillRect(0, y, c.width, 9);
  brush(ctx, c.width, c.height, 37, lv.dark, lv.light, 160);
  return tex(c);
}

/** Station wall with arched openings. The colour sets the material: brick, stucco or stone. */
export function facadeTexture(base: string, dark: string, light: string, seed: number, bays: number): THREE.CanvasTexture {
  const [c, ctx] = canvas(2048, 640);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, c.width, c.height);
  brush(ctx, c.width, c.height, seed, dark, light, 420);
  // courses
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = dark;
  for (let y = 30; y < c.height; y += 34) ctx.fillRect(0, y, c.width, 3);
  ctx.globalAlpha = 1;
  // cornice and plinth
  ctx.fillStyle = '#efe4c2';
  ctx.fillRect(0, 0, c.width, 54);
  ctx.fillStyle = dark;
  ctx.fillRect(0, 54, c.width, 10);
  ctx.fillRect(0, c.height - 60, c.width, 60);
  const bw = c.width / bays;
  for (let i = 0; i < bays; i++) {
    const cx = bw * (i + 0.5);
    const door = i === Math.floor(bays / 2) || i % 3 === 0;
    const w = door ? 150 : 124;
    const top = 190;
    const bottom = door ? c.height - 60 : 470;
    ctx.fillStyle = '#efe4c2';
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 - 16, bottom);
    ctx.lineTo(cx - w / 2 - 16, top + w / 2);
    ctx.arc(cx, top + w / 2, w / 2 + 16, Math.PI, 0);
    ctx.lineTo(cx + w / 2 + 16, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = door ? '#3b2b25' : '#2b2a33';
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, bottom);
    ctx.lineTo(cx - w / 2, top + w / 2);
    ctx.arc(cx, top + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(cx + w / 2, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#efe4c2';
    ctx.fillRect(cx - 3, top, 6, bottom - top);
    if (!door) ctx.fillRect(cx - w / 2, top + w / 2 + 70, w, 6);
  }
  return tex(c);
}

/** Canopy edge: a wooden valance with a saw-tooth lower edge. */
export function valanceTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(1024, 128);
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#efe4c2';
  const n = 32;
  const w = c.width / n;
  ctx.fillRect(0, 0, c.width, 70);
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.moveTo(i * w, 68);
    ctx.lineTo(i * w + w / 2, 124);
    ctx.lineTo((i + 1) * w, 68);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#94503c';
  ctx.fillRect(0, 0, c.width, 12);
  const t = tex(c, true);
  return t;
}

/** One steam puff: a flat cream shape with a cool underside. */
export function puffTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 256);
  const blob = (x: number, y: number, r: number, col: string) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.filter = 'blur(1.5px)';
  const under = '#c3c4c2';
  blob(128, 142, 80, under);
  blob(82, 152, 56, under);
  blob(180, 148, 58, under);
  blob(140, 86, 48, under);
  const top = '#f8f2de';
  blob(122, 128, 76, top);
  blob(78, 140, 52, top);
  blob(172, 134, 54, top);
  blob(134, 80, 46, top);
  const hi = '#fffaea';
  blob(108, 104, 40, hi);
  blob(150, 112, 30, hi);
  return tex(c);
}

/** Large year numerals that stand in the landscape. */
export function yearTexture(text: string): THREE.CanvasTexture {
  const [c, ctx] = canvas(1024, 450);
  ctx.scale(0.5, 0.5);
  return yearPaint(c, ctx, text);
}

function yearPaint(real: HTMLCanvasElement, ctx: CanvasRenderingContext2D, text: string): THREE.CanvasTexture {
  const c = { width: 2048, height: 900 };
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  setFont(ctx, 900, 860, 'extra-condensed');
  ctx.fillStyle = 'rgba(92, 70, 52, 0.55)';
  ctx.fillText(text, c.width / 2 + 22, 800);
  ctx.fillStyle = '#f7f0da';
  ctx.fillText(text, c.width / 2, 780);
  // dry-brush gaps in the paint
  ctx.globalCompositeOperation = 'destination-out';
  const r = rng(text.length * 31 + text.charCodeAt(3));
  for (let i = 0; i < 420; i++) {
    ctx.globalAlpha = 0.05 + r() * 0.16;
    ctx.fillRect(r() * c.width, r() * c.height, 30 + r() * 240, 1 + r() * 3);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  return tex(real);
}

/** Ground paint: large soft patches and long dry-brush marks. It repeats. */
export function groundTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(1024, 1024);
  ctx.fillStyle = '#d6b673';
  ctx.fillRect(0, 0, c.width, c.height);
  const r = rng(77);
  const cols = ['#c49f5b', '#e2c887', '#cdae6c', '#e8d094', '#bb9453', '#d9c07a'];
  for (let i = 0; i < 90; i++) {
    const x = r() * c.width;
    const y = r() * c.height;
    const rad = 40 + r() * 150;
    ctx.globalAlpha = 0.16 + r() * 0.2;
    ctx.fillStyle = cols[Math.floor(r() * cols.length)];
    for (const dx of [-c.width, 0, c.width])
      for (const dy of [-c.height, 0, c.height]) {
        ctx.beginPath();
        ctx.ellipse(x + dx, y + dy, rad * (1.2 + r()), rad * 0.5, r() * 0.6 - 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
  }
  ctx.globalAlpha = 1;
  brush(ctx, c.width, c.height, 78, '#b08a4f', '#ecd59c', 700);
  return tex(c, true);
}

/** Plate with raised letters: the nameplate and the number on the buffer beam. */
export function plateTexture(text: string, ground = '#9c2f22', letters = '#e8cf7c'): THREE.CanvasTexture {
  const [c, ctx] = canvas(768, 160);
  ctx.fillStyle = letters;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = ground;
  ctx.fillRect(12, 12, c.width - 24, c.height - 24);
  ctx.fillStyle = letters;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  setFont(ctx, 800, 96, 'expanded');
  ctx.fillText(text, c.width / 2, c.height / 2 + 6);
  return tex(c);
}

/** Paint for a boiler: brush marks along the barrel and one long highlight on each side. */
export function boilerTexture(base: string, dark: string, light: string, seed: number): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 512);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, c.width, c.height);
  // u runs round the barrel, v runs along it
  brush(ctx, c.width, c.height, seed, dark, light, 260, false);
  for (const u of [0.2, 0.7]) {
    const x = u * c.width;
    const g = ctx.createLinearGradient(x - 26, 0, x + 26, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, light);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = g;
    ctx.fillRect(x - 26, 0, 52, c.height);
    ctx.globalAlpha = 1;
  }
  return tex(c);
}

/** A field: paint with an irregular brushed edge and furrow lines. White, so that each field takes its own colour. */
export function fieldTexture(): THREE.CanvasTexture {
  const S = 512;
  const M = 44;
  const [c, ctx] = canvas(S, S);
  ctx.clearRect(0, 0, S, S);
  const r = rng(404);
  // the outline wanders, as the edge of a brushed area does
  const wob = (t: number, k: number) => 10 * Math.sin(t * 0.021 + k) + 6 * Math.sin(t * 0.057 + k * 2.3) + 3 * Math.sin(t * 0.13 + k * 5.1);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(M, M + wob(M, 1));
  for (let x = M; x <= S - M; x += 5) ctx.lineTo(x, M + wob(x, 1));
  for (let y = M; y <= S - M; y += 5) ctx.lineTo(S - M + wob(y, 2), y);
  for (let x = S - M; x >= M; x -= 5) ctx.lineTo(x, S - M + wob(x, 3));
  for (let y = S - M; y >= M; y -= 5) ctx.lineTo(M + wob(y, 4), y);
  ctx.closePath();
  ctx.fill();
  // round dabs along the edge: some add paint, some leave the ground bare
  for (let i = 0; i < 260; i++) {
    const t = M + r() * (S - 2 * M);
    const side = Math.floor(r() * 4);
    const off = (r() - 0.5) * 22;
    const rad = 3 + r() * 10;
    let x = t;
    let y = t;
    if (side === 0) y = M + wob(t, 1) + off;
    else if (side === 1) y = S - M + wob(t, 3) + off;
    else if (side === 2) x = M + wob(t, 4) + off;
    else x = S - M + wob(t, 2) + off;
    ctx.globalCompositeOperation = r() > 0.45 ? 'source-over' : 'destination-out';
    ctx.beginPath();
    ctx.ellipse(x, y, rad * (1 + r()), rad * 0.7, r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // furrows: darker lines that waver a little
  ctx.globalCompositeOperation = 'source-atop';
  ctx.strokeStyle = '#000000';
  for (let y = 10; y < S; y += 22) {
    ctx.globalAlpha = 0.1 + r() * 0.09;
    ctx.lineWidth = 4 + r() * 3;
    ctx.beginPath();
    const k = r() * 6;
    ctx.moveTo(0, y);
    for (let x = 0; x <= S; x += 16) ctx.lineTo(x, y + 2.5 * Math.sin(x * 0.03 + k));
    ctx.stroke();
  }
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.05 + r() * 0.06;
    ctx.fillStyle = r() > 0.5 ? '#000000' : '#ffffff';
    ctx.beginPath();
    ctx.ellipse(r() * S, r() * S, 30 + r() * 80, 2 + r() * 4, (r() - 0.5) * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  return tex(c);
}

export async function fontsReady(): Promise<void> {
  const f = document.fonts;
  await Promise.all([
    f.load(`800 80px ${FONT_LATIN}`, 'NOV 2025'),
    f.load(`600 80px ${FONT_URDU}`, '۱۴ نومبر ۲۰۲۵ زیرِ تعمیر'),
    f.load('400 80px "Pacifico"', 'Constitution 1973'),
  ]).catch(() => undefined);
}
