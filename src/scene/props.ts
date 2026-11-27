import * as THREE from 'three';
import { C, box, clamp, cyl, cylZ, lerp, mesh, rng, smoother, toon, toonMap } from './util';
import { GAUGE, RAIL_TOP, type Line } from './track';
import { FONT_URDU, brush, canvas, setFont, tex } from './textures';

/**
 * The objects of each era at a station.
 * The lens gives the medium of the era. These objects give the place: each one is a thing of Pakistan in that era.
 * The words on the objects are station data or plain names (a city, a province, an institution). They state no new fact.
 * Not verified: that each object belongs to its era. The user confirms each one.
 */

const D = THREE.DoubleSide;
/** Height of the platform. */
const PT = 1.12;
const FONT_SCRIPT = '"Pacifico", cursive';

export interface PropInfo {
  id: string;
  era: number;
  kind: string;
  signal?: string;
  /** Date as on the nameboard, in English and in Urdu. */
  en: string;
  ur: string;
  title: string;
}

// ---- text on a canvas ----

function latin(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, maxW: number, weight = 800, stretch = 'expanded'): void {
  setFont(ctx, weight, px, stretch);
  while (ctx.measureText(text).width > maxW && px > 18) {
    px -= 3;
    setFont(ctx, weight, px, stretch);
  }
  ctx.fillText(text, x, y);
}

function urdu(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, maxW: number): void {
  ctx.save();
  ctx.direction = 'rtl';
  ctx.font = `600 ${px}px ${FONT_URDU}`;
  while (ctx.measureText(text).width > maxW && px > 18) {
    px -= 3;
    ctx.font = `600 ${px}px ${FONT_URDU}`;
  }
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Break a line into two lines of about the same length. */
function twoLines(text: string): string[] {
  const words = text.split(' ');
  if (words.length < 3 || text.length < 18) return [text];
  let best = 1;
  let diff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
    if (d < diff) {
      diff = d;
      best = i;
    }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

// ---- boards ----

/** A board on two posts. Its origin is on the ground. It reads from local +Z. */
function stand(map: THREE.Texture, w: number, h: number, y: number, frame: number = C.boardBlack, posts = true): THREE.Group {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
  p.position.set(0, y, 0.1);
  g.add(p);
  g.add(box(w + 0.16, h + 0.16, 0.16, toon(frame), 0, y, 0));
  if (posts) {
    const len = y - h / 2 + 0.2;
    for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) g.add(box(0.26, len, 0.26, toon(frame), x, len / 2, -0.16));
  }
  return g;
}

/** Era 8. Three lanes: Parliament, elections, courts. The lane of this station is lit. */
function laneTexture(active: number): THREE.CanvasTexture {
  const [c, ctx] = canvas(768, 480);
  ctx.fillStyle = '#11161c';
  ctx.fillRect(0, 0, c.width, c.height);
  const rows: [string, string][] = [
    ['PARLIAMENT', 'پارلیمان'],
    ['ELECTIONS', 'انتخابات'],
    ['COURTS', 'عدالتیں'],
  ];
  ctx.textBaseline = 'middle';
  rows.forEach(([en, ur], i) => {
    const y = 34 + i * 142;
    const on = i === active;
    ctx.fillStyle = on ? '#f4f6f8' : '#222a33';
    ctx.fillRect(28, y, 712, 124);
    ctx.fillStyle = on ? '#16a34a' : '#3a4450';
    ctx.beginPath();
    ctx.arc(88, y + 62, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = on ? '#11161c' : '#7f8b97';
    ctx.textAlign = 'left';
    latin(ctx, en, 132, y + 66, 58, 330, 800, 'normal');
    ctx.textAlign = 'right';
    urdu(ctx, ur, 716, y + 56, 62, 230);
  });
  return tex(c);
}

/** A plain route board: Urdu above, Latin below. Source of the form: the Sangla Hill and Kotri boards. */
function routeTexture(en: string, ur: string, ground = '#efe9d8', ink = '#1f1a17', frame = '#9fb7a2'): THREE.CanvasTexture {
  const [c, ctx] = canvas(640, 256);
  ctx.fillStyle = frame;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = ground;
  ctx.fillRect(14, 14, c.width - 28, c.height - 28);
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = en.split('\n');
  urdu(ctx, ur, c.width / 2, lines.length > 1 ? 66 : 84, lines.length > 1 ? 62 : 78, c.width - 70);
  lines.forEach((ln, i) => latin(ctx, ln, c.width / 2, (lines.length > 1 ? 150 : 188) + i * 54, lines.length > 1 ? 46 : 60, c.width - 70));
  return tex(c);
}

/** Era 5. A wall with election posters. At a takeover an order is pasted over them. */
function posterTexture(info: PropInfo, seed: number): THREE.CanvasTexture {
  const [c, ctx] = canvas(1024, 560);
  ctx.fillStyle = '#8a4b38';
  ctx.fillRect(0, 0, c.width, c.height);
  brush(ctx, c.width, c.height, seed, '#5f2f22', '#a9654e', 300);
  ctx.fillStyle = 'rgba(40, 20, 14, 0.35)';
  for (let y = 0; y < c.height; y += 40) {
    ctx.fillRect(0, y, c.width, 4);
    for (let x = (y / 40) % 2 === 0 ? 0 : 60; x < c.width; x += 120) ctx.fillRect(x, y, 4, 40);
  }
  const r = rng(seed * 7 + 5);
  const inks: [string, string][] = [
    ['#1f8a8a', '#f6efd8'],
    ['#c2337a', '#f6efd8'],
    ['#efe6c8', '#1f3a5a'],
    ['#e2b33c', '#3a1d14'],
    ['#2f6fb3', '#f6efd8'],
  ];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) {
    const [paper, ink] = inks[Math.floor(r() * inks.length)];
    ctx.save();
    ctx.translate(110 + (i % 4) * 250 + r() * 60, 150 + Math.floor(i / 4) * 250 + r() * 40);
    ctx.rotate((r() - 0.5) * 0.16);
    ctx.fillStyle = paper;
    ctx.fillRect(-100, -130, 200, 260);
    ctx.fillStyle = ink;
    urdu(ctx, 'ووٹ', 0, -34, 110, 170);
    latin(ctx, 'VOTE', 0, 84, 46, 170);
    ctx.restore();
  }
  // chalk on the wall
  ctx.fillStyle = 'rgba(250, 248, 240, 0.86)';
  urdu(ctx, `انتخابات ${info.ur.split(' ').pop() ?? ''}`, 190, 500, 64, 330);
  if (info.signal === 'takeover') {
    ctx.save();
    ctx.translate(c.width / 2 + 40, c.height / 2 - 6);
    ctx.rotate(0.045);
    ctx.fillStyle = '#f6f4ec';
    ctx.fillRect(-170, -210, 340, 420);
    ctx.fillStyle = '#17161a';
    latin(ctx, 'ORDER', 0, -146, 84, 290);
    urdu(ctx, 'حکم نامہ', 0, -40, 74, 290);
    for (let y = 40; y < 130; y += 26) ctx.fillRect(-130, y, 260, 7);
    latin(ctx, info.en, 0, 168, 40, 290, 800, 'normal');
    ctx.restore();
  }
  return tex(c);
}

/** Era 4. One sheet of a newspaper. The censor left two spaces blank. */
function newspaperTexture(info: PropInfo): THREE.CanvasTexture {
  const [c, ctx] = canvas(384, 512);
  ctx.fillStyle = '#eceae2';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#141414';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  urdu(ctx, 'اخبار', c.width / 2, 52, 80, 300);
  ctx.fillRect(20, 110, c.width - 40, 5);
  urdu(ctx, info.ur, c.width / 2, 138, 26, 300);
  ctx.fillRect(20, 164, c.width - 40, 2);
  // three columns of text, and the blank spaces
  const blank: [number, number, number, number][] = [
    [140, 190, 224, 130],
    [20, 360, 108, 132],
  ];
  for (let col = 0; col < 3; col++) {
    const x = 20 + col * 118;
    for (let y = 184; y < 496; y += 11) {
      if (blank.some(([bx, by, bw, bh]) => x + 108 > bx && x < bx + bw && y > by - 8 && y < by + bh)) continue;
      ctx.fillRect(x, y, 108 - ((y * 7 + col * 13) % 30), 4);
    }
  }
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#141414';
  for (const [bx, by, bw, bh] of blank) ctx.strokeRect(bx, by, bw, bh);
  return tex(c);
}

/** Era 3. A hand-painted hoarding with the name and the date of the station. At the 1977 martial law, bills cover it. */
function hoardingTexture(info: PropInfo, seed: number): THREE.CanvasTexture {
  const [c, ctx] = canvas(1024, 560);
  ctx.fillStyle = '#b3201c';
  ctx.fillRect(0, 0, c.width, c.height);
  // rays from the lower edge
  for (let i = 0; i < 26; i += 2) {
    const a0 = Math.PI + (i / 26) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 26) * Math.PI;
    ctx.fillStyle = '#e9a927';
    ctx.beginPath();
    ctx.moveTo(c.width / 2, c.height + 60);
    ctx.lineTo(c.width / 2 + Math.cos(a0) * 1200, c.height + 60 + Math.sin(a0) * 1200);
    ctx.lineTo(c.width / 2 + Math.cos(a1) * 1200, c.height + 60 + Math.sin(a1) * 1200);
    ctx.closePath();
    ctx.fill();
  }
  brush(ctx, c.width, c.height, seed, '#7a1512', '#f3c75a', 260);
  // a border of painted flowers
  ctx.fillStyle = '#1f4f8f';
  ctx.fillRect(0, 0, c.width, 34);
  ctx.fillRect(0, c.height - 34, c.width, 34);
  ctx.fillRect(0, 0, 34, c.height);
  ctx.fillRect(c.width - 34, 0, 34, c.height);
  const flower = (x: number, y: number, k: number) => {
    ctx.fillStyle = k % 2 === 0 ? '#f6efd8' : '#f08aa8';
    for (let p = 0; p < 5; p++) {
      ctx.beginPath();
      ctx.arc(x + Math.cos((p / 5) * Math.PI * 2) * 8, y + Math.sin((p / 5) * Math.PI * 2) * 8, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e9a927';
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  };
  let k = 0;
  for (let x = 40; x < c.width; x += 59) {
    flower(x, 17, k);
    flower(x, c.height - 17, k++);
  }
  for (let y = 76; y < c.height - 40; y += 59) {
    flower(17, y, k);
    flower(c.width - 17, y, k++);
  }
  // the name in painted script, with a hard shade
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = twoLines(info.title);
  let px = lines.length > 1 ? 104 : 124;
  ctx.font = `400 ${px}px ${FONT_SCRIPT}`;
  while (Math.max(...lines.map((ln) => ctx.measureText(ln).width)) > c.width - 150 && px > 40) {
    px -= 4;
    ctx.font = `400 ${px}px ${FONT_SCRIPT}`;
  }
  lines.forEach((ln, i) => {
    const y = (lines.length > 1 ? 150 : 210) + i * px * 1.16;
    ctx.fillStyle = '#2a1410';
    ctx.fillText(ln, c.width / 2 + 6, y + 7);
    ctx.fillStyle = '#fbf3da';
    ctx.fillText(ln, c.width / 2, y);
  });
  ctx.fillStyle = '#2a1410';
  ctx.fillRect(c.width / 2 - 260, 396, 520, 96);
  ctx.fillStyle = '#f3c75a';
  latin(ctx, info.en, c.width / 2, 446, 66, 480);
  if (info.signal === 'takeover') {
    // bills pasted on the hoarding
    const r = rng(seed * 3 + 1);
    for (let i = 0; i < 22; i++) {
      ctx.save();
      ctx.translate(70 + r() * (c.width - 140), 60 + r() * (c.height - 120));
      ctx.rotate((r() - 0.5) * 0.4);
      ctx.fillStyle = r() > 0.3 ? '#f4f1e6' : '#e6dfc4';
      ctx.fillRect(-64, -84, 128, 168);
      ctx.fillStyle = '#2a2622';
      ctx.fillRect(-48, -66, 96, 16);
      for (let y = -36; y < 70; y += 16) ctx.fillRect(-48, y, 60 + r() * 36, 5);
      ctx.restore();
    }
  }
  return tex(c);
}

/** Era 3. The cover of the Constitution as a printed book. */
function bookTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(384, 512);
  ctx.fillStyle = '#17482f';
  ctx.fillRect(0, 0, c.width, c.height);
  brush(ctx, c.width, c.height, 61, '#0c2a1b', '#2c6a48', 120);
  ctx.strokeStyle = '#d9b85a';
  ctx.lineWidth = 6;
  ctx.strokeRect(22, 22, c.width - 44, c.height - 44);
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, c.width - 68, c.height - 68);
  ctx.fillStyle = '#e3c873';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  urdu(ctx, 'آئینِ پاکستان', c.width / 2, 150, 70, 290);
  ctx.fillRect(110, 246, 164, 4);
  latin(ctx, 'THE CONSTITUTION', c.width / 2, 312, 34, 290, 800, 'normal');
  latin(ctx, '1973', c.width / 2, 392, 84, 290);
  return tex(c);
}

/** Era 2. One wing of the country as a route board: a line with its stops. */
function wingTexture(en: string, ur: string, stops: [string, string][]): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 640);
  ctx.fillStyle = '#e9e2cc';
  ctx.fillRect(0, 0, c.width, c.height);
  brush(ctx, c.width, c.height, 71, '#b9ad8f', '#ffffff', 120);
  ctx.fillStyle = '#1f1a17';
  ctx.fillRect(0, 0, c.width, 176);
  ctx.fillStyle = '#efe9d8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  urdu(ctx, ur, c.width / 2, 56, 62, 440);
  latin(ctx, en, c.width / 2, 132, 50, 440);
  // the line and its stops
  const top = 236;
  const gap = Math.min(110, 360 / Math.max(1, stops.length - 1));
  ctx.fillStyle = '#1f1a17';
  ctx.fillRect(66, top, 10, gap * (stops.length - 1));
  stops.forEach(([sen, sur], i) => {
    const y = top + i * gap;
    ctx.fillStyle = '#1f1a17';
    ctx.beginPath();
    ctx.arc(71, y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e9e2cc';
    ctx.beginPath();
    ctx.arc(71, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f1a17';
    ctx.textAlign = 'left';
    latin(ctx, sen, 112, y + 3, 44, 230, 800, 'normal');
    ctx.textAlign = 'right';
    urdu(ctx, sur, 486, y - 6, 46, 150);
  });
  return tex(c);
}

/** Era 2. The plan of the new capital: white lines on blue paper. */
function planTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(512, 384);
  ctx.fillStyle = '#1f4f8f';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = 'rgba(240, 244, 250, 0.9)';
  ctx.lineWidth = 3;
  for (let x = 40; x <= 472; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 36);
    ctx.lineTo(x, 250);
    ctx.stroke();
  }
  for (let y = 36; y <= 250; y += 71.3) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(472, y);
    ctx.stroke();
  }
  ctx.lineWidth = 1.5;
  for (let x = 40; x < 472; x += 72) {
    for (let y = 36; y < 250; y += 71.3) ctx.strokeRect(x + 14, y + 14, 44, 43);
  }
  ctx.fillStyle = '#f0f4fa';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  latin(ctx, 'ISLAMABAD', 170, 312, 44, 250);
  latin(ctx, 'MASTER PLAN', 170, 352, 24, 250, 700, 'normal');
  urdu(ctx, 'اسلام آباد', 390, 316, 54, 180);
  return tex(c);
}

/** An enamel sign: white letters on deep blue, with a white edge. */
function enamelTexture(en: string, ur: string, sub = ''): THREE.CanvasTexture {
  const [c, ctx] = canvas(768, 300);
  ctx.fillStyle = '#f2efe4';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#16305e';
  ctx.fillRect(12, 12, c.width - 24, c.height - 24);
  ctx.fillStyle = '#f2efe4';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (ur) urdu(ctx, ur, c.width / 2, 86, 76, c.width - 90);
  latin(ctx, en, c.width / 2, ur ? 196 : 120, ur ? 70 : 110, c.width - 90);
  if (sub) latin(ctx, sub, c.width / 2, ur ? 256 : 222, 34, c.width - 90, 700, 'normal');
  // chips at the screw holes, where the enamel is lost
  ctx.fillStyle = '#3a2c22';
  for (const [x, y] of [
    [34, 34],
    [c.width - 34, 34],
    [34, c.height - 34],
    [c.width - 34, c.height - 34],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  return tex(c);
}

// ---- symbols of the Crown (era 0) ----

const IMPERIAL_RED = '#c8141c';
const CROWN_GOLD = '#e8c766';

/** A plain crown: a band, two arches, an orb and a cross. `w` is its width. Its height is 0.83 w. */
function crown(ctx: CanvasRenderingContext2D, cx: number, top: number, w: number, fill: string): void {
  const u = w / 48;
  ctx.save();
  ctx.translate(cx - 24 * u, top);
  ctx.scale(u, u);
  ctx.fillStyle = fill;
  ctx.fillRect(22.5, 0, 3, 9);
  ctx.fillRect(19.5, 3, 9, 3);
  ctx.beginPath();
  ctx.arc(24, 11.5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fill(new Path2D('M6 30C2 18 12 12 24 14 36 12 46 18 42 30h-5c2-8-4-12-11.5-11v11h-3V19C15 18 9 22 11 30z'));
  ctx.fillRect(6, 30, 36, 6);
  ctx.fillRect(8, 37, 32, 2.5);
  ctx.restore();
}

/** The board of the railway under the Crown: a crown above the letters, on imperial red. */
function crestTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(768, 384);
  ctx.fillStyle = '#f2efe4';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = IMPERIAL_RED;
  ctx.fillRect(12, 12, c.width - 24, c.height - 24);
  ctx.strokeStyle = CROWN_GOLD;
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, c.width - 52, c.height - 52);
  crown(ctx, c.width / 2, 44, 132, CROWN_GOLD);
  ctx.fillStyle = '#f6ecd2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  latin(ctx, 'N. W. R.', c.width / 2, 232, 104, c.width - 110);
  latin(ctx, 'NORTH WESTERN RAILWAY', c.width / 2, 318, 36, c.width - 110, 700, 'normal');
  return tex(c);
}

/** The Union flag, 1 : 2. */
function unionFlagTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(600, 300);
  const W = c.width;
  const H = c.height;
  const u = H / 30;
  ctx.fillStyle = '#012169';
  ctx.fillRect(0, 0, W, H);
  // white diagonals
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6 * u;
  for (const [x0, y0, x1, y1] of [
    [0, 0, W, H],
    [0, H, W, 0],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  // red diagonals: each arm is on one side of the middle line of its white diagonal
  ctx.fillStyle = IMPERIAL_RED;
  for (const [cx, cy] of [
    [0, 0],
    [W, 0],
    [W, H],
    [0, H],
  ]) {
    const dx = cx - W / 2;
    const dy = cy - H / 2;
    const len = Math.hypot(dx, dy);
    const nx = (-dy / len) * 2 * u;
    const ny = (dx / len) * 2 * u;
    ctx.beginPath();
    ctx.moveTo(W / 2, H / 2);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + nx, cy + ny);
    ctx.lineTo(W / 2 + nx, H / 2 + ny);
    ctx.closePath();
    ctx.fill();
  }
  // the white cross and the red cross
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(W / 2 - 5 * u, 0, 10 * u, H);
  ctx.fillRect(0, H / 2 - 5 * u, W, 10 * u);
  ctx.fillStyle = IMPERIAL_RED;
  ctx.fillRect(W / 2 - 3 * u, 0, 6 * u, H);
  ctx.fillRect(0, H / 2 - 3 * u, W, 6 * u);
  return tex(c);
}

/** A flag on a staff, for the tower of the station. */
function flagStaff(map: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  g.add(cyl(0.07, 0.1, 6.4, toon(C.cream), 0, 3.2, 0, 8));
  g.add(mesh(new THREE.SphereGeometry(0.17, 10, 8), toon(C.brass), 0, 6.5, 0));
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), new THREE.MeshBasicMaterial({ map, side: D }));
  flag.position.set(2.27, 5.2, 0);
  g.add(flag);
  return g;
}

/** A red pillar box with the royal cypher. */
function pillarBox(): THREE.Group {
  const g = new THREE.Group();
  const [c, ctx] = canvas(1024, 512);
  ctx.fillStyle = IMPERIAL_RED;
  ctx.fillRect(0, 0, c.width, c.height);
  // The middle of the texture is on the side of the box that the visitor sees.
  const x = c.width / 2;
  ctx.fillStyle = '#17110f';
  ctx.fillRect(x - 96, 70, 192, 30);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = CROWN_GOLD;
  latin(ctx, 'POST OFFICE', x, 150, 34, 230, 800, 'normal');
  crown(ctx, x, 206, 104, CROWN_GOLD);
  latin(ctx, 'G R I', x, 356, 92, 230, 800, 'normal');
  const body = cyl(0.46, 0.46, 1.6, toonMap(tex(c)), 0, 1.1, 0, 28);
  body.rotation.y = Math.PI;
  g.add(body);
  g.add(cyl(0.5, 0.52, 0.3, toon(0x17110f), 0, 0.15, 0, 28));
  g.add(cyl(0.56, 0.56, 0.1, toon(0xc8141c), 0, 1.95, 0, 28));
  g.add(cyl(0.2, 0.52, 0.22, toon(0xc8141c), 0, 2.11, 0, 28));
  return g;
}

// ---- small objects ----

/** Trunks, a bedroll and a basket, each with a luggage tag. */
function luggage(): THREE.Group {
  const g = new THREE.Group();
  const strap = toon(0x2a2227);
  const tag = new THREE.MeshBasicMaterial({ color: C.cream });
  const trunk = (w: number, h: number, d: number, col: number, x: number, y: number, z: number, yaw: number) => {
    const t = new THREE.Group();
    t.add(box(w, h, d, toon(col), 0, h / 2, 0));
    t.add(box(w + 0.02, 0.07, d + 0.02, strap, 0, h * 0.72, 0));
    for (const sx of [-w * 0.28, w * 0.28]) t.add(box(0.07, h + 0.02, d + 0.02, strap, sx, h / 2, 0));
    t.add(box(0.2, 0.28, 0.02, tag, w * 0.1, h * 0.36, d / 2 + 0.02));
    t.position.set(x, y, z);
    t.rotation.y = yaw;
    g.add(t);
  };
  trunk(1.5, 0.7, 0.9, 0x6a4a36, 0, 0, 0, 0.1);
  trunk(1.2, 0.55, 0.8, 0x3f5a48, 0.1, 0.7, 0.02, -0.14);
  trunk(1.0, 0.6, 0.7, 0x8a6b3e, 1.5, 0, 0.3, 0.5);
  trunk(0.9, 0.5, 0.6, 0x55606a, -1.4, 0, -0.2, -0.3);
  const roll = cylZ(0.3, 0.3, 1.1, toon(0xb9a27a), 0.1, 1.55, 0, 14);
  roll.rotation.y = 1.3;
  g.add(roll);
  for (const dx of [-0.3, 0.3]) g.add(box(0.06, 0.64, 0.64, strap, 0.1 + dx * Math.cos(1.3), 1.55, -dx * Math.sin(1.3)));
  g.add(cyl(0.34, 0.26, 0.5, toon(0xc9a968), -1.3, 0.75, -0.15, 12));
  return g;
}

/** A surveying instrument on three legs. */
function theodolite(): THREE.Group {
  const g = new THREE.Group();
  const wood = toon(C.wood);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = cyl(0.04, 0.05, 1.75, wood, Math.cos(a) * 0.36, 0.8, Math.sin(a) * 0.36, 6);
    leg.rotation.z = -Math.cos(a) * 0.42;
    leg.rotation.x = Math.sin(a) * 0.42;
    g.add(leg);
  }
  g.add(cyl(0.16, 0.16, 0.08, toon(C.brass), 0, 1.62, 0, 14));
  g.add(box(0.2, 0.3, 0.12, toon(C.brass), 0, 1.82, 0));
  g.add(cylZ(0.06, 0.07, 0.6, toon(C.frame), 0, 1.92, 0, 10));
  return g;
}

/** A ballot box on a table. */
function ballotBox(): THREE.Group {
  const g = new THREE.Group();
  g.add(box(1.6, 0.08, 1.0, toon(C.wood), 0, 0.82, 0));
  for (const [x, z] of [
    [-0.7, -0.4],
    [0.7, -0.4],
    [-0.7, 0.4],
    [0.7, 0.4],
  ]) {
    g.add(box(0.08, 0.8, 0.08, toon(C.wood), x, 0.4, z));
  }
  g.add(box(0.8, 0.62, 0.62, toon(0x2f5a3c), 0, 1.17, 0));
  g.add(box(0.84, 0.05, 0.66, toon(C.frame), 0, 1.5, 0));
  g.add(box(0.4, 0.02, 0.06, new THREE.MeshBasicMaterial({ color: 0x0c0c0e }), 0, 1.535, 0));
  g.add(box(0.14, 0.2, 0.03, toon(C.brass), 0, 1.2, 0.33));
  return g;
}

/** A drawing on an easel. */
function easel(map: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const wood = toon(C.wood);
  for (const x of [-0.75, 0.75]) {
    const leg = box(0.08, 2.7, 0.08, wood, x, 1.3, -0.1);
    leg.rotation.x = 0.16;
    g.add(leg);
  }
  const back = box(0.08, 2.6, 0.08, wood, 0, 1.25, -0.75);
  back.rotation.x = -0.36;
  g.add(back);
  g.add(box(1.9, 0.08, 0.16, wood, 0, 0.95, 0.12));
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.58), new THREE.MeshBasicMaterial({ map }));
  sheet.position.set(0, 1.82, 0.1);
  sheet.rotation.x = -0.16;
  g.add(sheet);
  g.add(box(2.16, 1.64, 0.04, toon(C.cream), 0, 1.82, 0.07).rotateX(-0.16));
  return g;
}

/** A stack of television sets. Each set has a round screen corner, as a tube set has. */
function televisions(dark: boolean): THREE.Group {
  const g = new THREE.Group();
  const caseM = toon(0x33363c);
  const spots: [number, number, number][] = [
    [-0.6, 0, 0],
    [0.6, 0, 0.06],
    [1.8, 0, -0.04],
    [0, 0.9, 0.02],
    [1.2, 0.9, 0],
  ];
  const cols = [0x4a7fd6, 0x58c7ff, 0xffb000, 0x4a7fd6, 0x7fe0a0];
  spots.forEach(([x, y, z], i) => {
    g.add(box(1.1, 0.86, 0.9, caseM, x, y + 0.43, z));
    const on = !dark || i === 3;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.6), new THREE.MeshBasicMaterial({ color: on ? cols[i] : 0x08090b }));
    screen.position.set(x - 0.1, y + 0.45, z + 0.455);
    g.add(screen);
    g.add(box(0.1, 0.5, 0.02, toon(0x1b1d21), x + 0.42, y + 0.45, z + 0.455));
  });
  for (const dx of [-0.2, 0.2]) {
    const rod = cyl(0.015, 0.015, 0.9, toon(C.steel), 1.2 + dx, 2.15, 0, 5);
    rod.rotation.z = -dx * 2.2;
    g.add(rod);
  }
  return g;
}

/** A television camera on three legs. */
function tvCamera(): THREE.Group {
  const g = new THREE.Group();
  const black = toon(0x1b1d21);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const leg = cyl(0.035, 0.045, 1.7, black, Math.cos(a) * 0.36, 0.78, Math.sin(a) * 0.36, 6);
    leg.rotation.z = -Math.cos(a) * 0.42;
    leg.rotation.x = Math.sin(a) * 0.42;
    g.add(leg);
  }
  g.add(box(0.42, 0.42, 0.9, toon(0x3a3e45), 0, 1.82, 0));
  g.add(cylZ(0.14, 0.17, 0.42, black, 0, 1.82, 0.62, 14));
  g.add(box(0.24, 0.18, 0.3, black, 0, 2.12, -0.2));
  return g;
}

/** A satellite dish for the roof of the station. */
function dish(): THREE.Group {
  const g = new THREE.Group();
  g.add(cyl(0.07, 0.09, 1.1, toon(C.steel), 0, 0.55, 0, 8));
  const bowl = mesh(new THREE.SphereGeometry(1.25, 22, 10, 0, Math.PI * 2, 0, 0.72), toon(0xd9dcd9, D), 0, 1.2, 0);
  bowl.rotation.set(Math.PI + 0.9, 0, 0);
  bowl.position.set(0, 2.0, 0.75);
  g.add(bowl);
  const arm = cyl(0.025, 0.025, 1.1, toon(C.frame), 0, 1.45, -0.1, 5);
  arm.rotation.x = -0.9;
  g.add(arm);
  return g;
}

/** A stand with three sheets of a newspaper and a pile of copies. */
function newsstand(info: PropInfo): THREE.Group {
  const g = new THREE.Group();
  const wood = toon(C.wood);
  g.add(box(3.0, 0.1, 1.0, wood, 0, 0.9, 0));
  for (const [x, z] of [
    [-1.4, -0.4],
    [1.4, -0.4],
    [-1.4, 0.4],
    [1.4, 0.4],
  ]) {
    g.add(box(0.1, 0.9, 0.1, wood, x, 0.45, z));
  }
  g.add(box(3.0, 1.9, 0.08, wood, 0, 1.9, -0.46));
  const paper = new THREE.MeshBasicMaterial({ map: newspaperTexture(info) });
  for (const x of [-0.98, 0, 0.98]) {
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), paper);
    sheet.position.set(x, 1.95, -0.38);
    sheet.rotation.x = -0.12;
    g.add(sheet);
  }
  g.add(box(0.7, 0.24, 0.5, new THREE.MeshBasicMaterial({ color: 0xe4e2da }), -0.9, 1.07, 0.1));
  g.add(box(0.7, 0.16, 0.5, new THREE.MeshBasicMaterial({ color: 0xdad8cf }), 0.9, 1.03, 0.14));
  return g;
}

/** The Constitution as a printed book, on a plinth. */
function book(): THREE.Group {
  const g = new THREE.Group();
  g.add(box(1.5, 1.0, 1.1, toon(0xe3d3a9), 0, 0.5, 0));
  g.add(box(1.7, 0.1, 1.3, toon(C.cream), 0, 1.05, 0));
  const b = new THREE.Group();
  b.add(box(1.5, 2.0, 0.34, toon(0x17482f), 0, 0, 0));
  b.add(box(1.42, 1.92, 0.3, new THREE.MeshBasicMaterial({ color: 0xf1e7c9 }), 0.05, 0, 0));
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), new THREE.MeshBasicMaterial({ map: bookTexture() }));
  cover.position.z = 0.175;
  b.add(cover);
  b.add(box(0.06, 2.0, 0.36, toon(0x0f3321), -0.75, 0, 0));
  b.position.set(0, 2.14, -0.1);
  b.rotation.x = -0.2;
  g.add(b);
  return g;
}

// ---- branch tracks ----

/** Extrude a cross-section along the line, at a lateral offset that changes with the distance. */
function sweep(line: Line, sA: number, sB: number, n: number, lat: (u: number) => number, profile: [number, number][]): THREE.BufferGeometry {
  const pos: number[] = [];
  const pa = new THREE.Vector3();
  const pb = new THREE.Vector3();
  const pc = new THREE.Vector3();
  const pd = new THREE.Vector3();
  const at = (u: number, l: number, y: number, out: THREE.Vector3) => {
    const f = line.frame(lerp(sA, sB, u));
    out.copy(f.p).addScaledVector(f.left, lat(u) + l).setY(y);
  };
  for (let i = 0; i < n; i++) {
    const u0 = i / n;
    const u1 = (i + 1) / n;
    for (let k = 0; k < profile.length - 1; k++) {
      const [l0, y0] = profile[k];
      const [l1, y1] = profile[k + 1];
      at(u0, l0, y0, pa);
      at(u0, l1, y1, pb);
      at(u1, l0, y0, pc);
      at(u1, l1, y1, pd);
      pos.push(pa.x, pa.y, pa.z, pc.x, pc.y, pc.z, pb.x, pb.y, pb.z);
      pos.push(pb.x, pb.y, pb.z, pc.x, pc.y, pc.z, pd.x, pd.y, pd.z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/**
 * Branch tracks that leave the main line in front of the train and run beside it, each to a board with a name.
 * Era 7: the provincial routes at the Eighteenth Amendment. Era 8: the track to the Federal Constitutional Court.
 */
function yard(line: Line, s: number, names: [string, string][]): THREE.Group {
  const g = new THREE.Group();
  const sA = s + 16;
  const sB = s - 62;
  const len = sA - sB;
  const h = GAUGE / 2;
  names.forEach(([en, ur], k) => {
    const end = -(5.2 + k * 5);
    const lat = (u: number) => end * smoother(clamp(u * 1.7));
    const ballast = new THREE.Mesh(
      sweep(line, sA, sB, 40, lat, [
        [2.5, 0.012],
        [1.75, 0.33],
        [-1.75, 0.33],
        [-2.5, 0.012],
      ]),
      toon(C.ballast, D),
    );
    ballast.receiveShadow = true;
    g.add(ballast);
    for (const c of [h, -h]) {
      g.add(
        new THREE.Mesh(
          sweep(line, sA, sB, 40, lat, [
            [c + 0.06, 0.4],
            [c + 0.045, RAIL_TOP],
            [c - 0.045, RAIL_TOP],
            [c - 0.06, 0.4],
          ]),
          toon(C.rail, D),
        ),
      );
    }
    const count = Math.floor(len / 0.72);
    const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(2.75, 0.14, 0.27), toon(C.sleeper), count);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const u = i / count;
      const du = 0.01;
      // The track goes back along the line, so the turn of a sleeper has the other sign.
      const slope = (lat(u + du) - lat(u)) / (du * len);
      line.place(dummy, lerp(sA, sB, u), lat(u), 0.37, -Math.atan(slope));
      dummy.updateMatrix();
      sleepers.setMatrixAt(i, dummy.matrix);
    }
    g.add(sleepers);
    // buffer stop and name board at the end
    const stop = new THREE.Group();
    for (const x of [h, -h]) stop.add(box(0.18, 1.3, 0.18, toon(C.rail), x, 0.65, 0));
    stop.add(box(2.6, 0.44, 0.24, toon(C.red), 0, 1.12, 0.14));
    line.place(stop, sB + 0.4, end, RAIL_TOP);
    g.add(stop);
    const board = stand(routeTexture(en, ur), 3.9, 1.56, 3.0);
    line.place(board, sB - 1.6, end, 0);
    g.add(board);
  });
  return g;
}

const PROVINCES: [string, string][] = [
  ['PUNJAB', 'پنجاب'],
  ['SINDH', 'سندھ'],
  ['KHYBER\nPAKHTUNKHWA', 'خیبر پختونخوا'],
  ['BALOCHISTAN', 'بلوچستان'],
];

/** The objects of one station. `index` gives each station its own paint marks. */
export function buildProps(line: Line, s: number, info: PropInfo, index: number): THREE.Group {
  const g = new THREE.Group();
  const put = (obj: THREE.Object3D, ds: number, l: number, y = 0, yaw = 0) => {
    line.place(obj, s + ds, l, y, yaw);
    g.add(obj);
    return obj;
  };
  /** A large board behind the platform, between the nameboard and the building. It faces the train. */
  const large = (map: THREE.Texture, w: number, h: number, frame?: number) => put(stand(map, w, h, 2.6 + h / 2, frame), -19, 15.4, 0, -0.9);
  /** A small object on the platform, beside the front of the train. */
  const small = (obj: THREE.Object3D, yaw = -1.0) => put(obj, -4.6, 6.2, PT, yaw);
  const roof = (obj: THREE.Object3D) => put(obj, -54, 15.2, PT + 7.0, -1.2);

  switch (info.era) {
    case 8: {
      large(laneTexture(info.kind === 'instrument' ? 0 : 2), 7.4, 4.6, 0x11161c);
      if (info.id === 'twenty-seventh-amendment') g.add(yard(line, s, [['FEDERAL\nCONSTITUTIONAL COURT', 'وفاقی آئینی عدالت']]));
      break;
    }
    case 7: {
      small(tvCamera());
      roof(dish());
      if (info.id === 'eighteenth-amendment') g.add(yard(line, s, PROVINCES));
      break;
    }
    case 6: {
      small(televisions(info.signal === 'emergency'), -0.9);
      roof(dish());
      break;
    }
    case 5: {
      large(posterTexture(info, index + 3), 9.2, 5.0, 0x5f2f22);
      break;
    }
    case 4: {
      small(newsstand(info), -1.05);
      break;
    }
    case 3: {
      large(hoardingTexture(info, index + 5), 9.2, 5.0, 0x2a1410);
      if (info.id === 'constitution-1973') small(book(), -1.0);
      break;
    }
    case 2: {
      // The two wings of the country, as two route boards on one frame.
      const west = stand(
        wingTexture('WEST PAKISTAN', 'مغربی پاکستان', [
          ['KARACHI', 'کراچی'],
          ['LAHORE', 'لاہور'],
          ['RAWALPINDI', 'راولپنڈی'],
          ['PESHAWAR', 'پشاور'],
        ]),
        4.2,
        5.25,
        5.4,
      );
      const east = stand(
        wingTexture('EAST PAKISTAN', 'مشرقی پاکستان', [
          ['DACCA', 'ڈھاکہ'],
          ['CHITTAGONG', 'چٹاگانگ'],
        ]),
        4.2,
        5.25,
        5.4,
      );
      put(west, -21.4, 13.6, 0, -0.9);
      if (info.signal === 'break') {
        // 16 December 1971: the east board is off its frame. It leans on the ground beside the west board.
        const fallen = put(east, -15.6, 17.6, -2.9, -0.9);
        fallen.rotation.z = -0.3;
        fallen.rotation.x = -0.12;
      } else put(east, -17.6, 16.9, 0, -0.9);
      if (info.id === 'election-1970') {
        small(ballotBox());
        put(stand(routeTexture('GENERAL ELECTION', 'عام انتخابات'), 3.4, 1.36, 2.5), -8.4, 7.9, PT, -1.0);
      }
      if (info.id === 'constitution-1962') small(easel(planTexture()), -1.0);
      break;
    }
    case 1: {
      large(enamelTexture('KARACHI  ·  DACCA', 'کراچی  ·  ڈھاکہ'), 8.2, 3.2, 0xf2efe4);
      small(luggage(), -0.6);
      break;
    }
    default: {
      // Under the Crown: the crest of the railway, the flag on the tower, a pillar box and a surveying instrument.
      large(crestTexture(), 7.4, 3.7, 0xf2efe4);
      put(flagStaff(unionFlagTexture()), -44, 15.2, PT + 10.4, -0.9);
      put(pillarBox(), -1.2, 8.3, PT, -1.9);
      small(theodolite());
    }
  }
  return g;
}
