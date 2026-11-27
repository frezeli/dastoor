import * as THREE from 'three';

/**
 * The lens of an era: the medium through which people saw it.
 * The scene is drawn to a texture. One full-screen pass then draws that texture through the lens.
 * Lens number = era number (0 survey sheet of the Crown ... 8 live feed).
 */
const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D tScene;
  uniform vec2 uRes;
  uniform float uTime;
  uniform int uA;
  uniform int uB;
  uniform float uMix;
  uniform float uBreak;
  uniform float uEvent;
  uniform float uMove;
  uniform float uOpen;
  varying vec2 vUv;

  vec3 toSRGB(vec3 c) {
    c = clamp(c, 0.0, 1.0);
    return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  }
  vec3 S(vec2 uv) { return toSRGB(texture2D(tScene, clamp(uv, 0.001, 0.999)).rgb); }
  float L(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
  float h1(float n) { return fract(sin(n * 91.345) * 47453.5453); }
  float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float edge(vec2 uv, float w) {
    vec2 px = w / uRes;
    float a = L(S(uv + vec2(px.x, 0.0))) - L(S(uv - vec2(px.x, 0.0)));
    float b = L(S(uv + vec2(0.0, px.y))) - L(S(uv - vec2(0.0, px.y)));
    return length(vec2(a, b));
  }
  float rbox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  float inside(vec2 uv, vec2 a, vec2 b) {
    vec2 s = step(a, uv) * step(uv, b);
    return s.x * s.y;
  }

  // 0. Survey sheet of the Crown: engraved lines on paper, a thin colour wash, a graticule. Red paint prints in imperial red.
  vec3 survey(vec2 uv) {
    vec3 c = S(uv);
    float l = L(c);
    vec2 f = uv * uRes;
    float k = uRes.y / 900.0;
    float e = smoothstep(0.06, 0.22, edge(uv, 1.2 * k));
    float t = 1.0 - l;
    // One set of fine lines in the middle tones. Pale ground stays clean paper.
    float a = sin((f.x + f.y) * 1.15 / k) * 0.5 + 0.5;
    float th = 1.0 - (t - 0.36) * 1.5;
    float hatch = smoothstep(th, th + 0.2, a) * smoothstep(0.36, 0.46, t) * 0.62;
    // Dark tones are solid ink, so that white letters on a black board stay clean.
    float solid = smoothstep(0.7, 0.8, t);
    vec3 paper = vec3(0.925, 0.89, 0.8);
    vec3 ink = vec3(0.17, 0.12, 0.1);
    vec3 col = paper * mix(vec3(1.0), c * 1.12, 0.3);
    col = mix(col, ink, clamp(max(max(e, hatch), solid), 0.0, 1.0));
    float red = smoothstep(0.36, 0.5, c.r - max(c.g, c.b));
    col = mix(col, vec3(0.74, 0.1, 0.13), red * 0.92);
    float cell = uRes.y * 0.25;
    float g = max(step(0.4965, abs(fract(f.x / cell) - 0.5)), step(0.4965, abs(fract(f.y / cell) - 0.5)));
    return mix(col, vec3(0.74, 0.1, 0.13), g * 0.24);
  }

  // 1. Gouache poster: the scene as it is painted.
  vec3 gouache(vec2 uv) { return S(uv); }

  // 2. Colour film of the 1960s: a faded print with grain, weave, scratches and a film gate.
  vec3 film(vec2 uv) {
    float fr = floor(uTime * 16.0);
    vec2 u = uv + vec2((h1(fr) - 0.5) * 0.0016, (h1(fr + 7.0) - 0.5) * 0.003);
    vec3 c = S(u);
    float l = L(c);
    // The print lost part of its colour. The shadows are warm brown. The highlights are cream.
    c = mix(vec3(l), c, 0.66);
    c = c * vec3(1.05, 0.97, 0.84) + vec3(0.075, 0.04, 0.045);
    c = mix(c, c * vec3(1.0, 0.94, 0.8) + vec3(0.02, 0.01, 0.0), smoothstep(0.45, 1.0, l));
    c += (h2(uv * uRes * 0.5 + fr) - 0.5) * 0.1;
    c *= 0.97 + 0.05 * h1(fr * 1.7);
    float sec = floor(uTime * 2.0);
    float sx = h1(sec + 3.0);
    c += step(0.55, h1(sec + 11.0)) * smoothstep(0.0012, 0.0, abs(uv.x - sx)) * 0.3;
    float asp = uRes.x / uRes.y;
    vec2 dp = vec2(h1(fr + 21.0), h1(fr + 33.0));
    c -= step(0.72, h1(fr + 5.0)) * smoothstep(0.011, 0.0, length((uv - dp) * vec2(asp, 1.0))) * 0.4;
    vec2 q = uv - 0.5;
    c *= 1.0 - dot(q, q) * 0.6;
    // The gate takes a thin part of each side only, so that it does not hide the nameboard.
    float halfW = mix(max(0.45, min(0.5, (4.0 / 3.0) / asp * 0.5)), 0.5, uOpen);
    float d = rbox(vec2(q.x * asp, q.y), vec2(halfW * asp, 0.5) - 0.012, 0.035);
    return clamp(c, 0.0, 1.0) * smoothstep(0.004, -0.004, d);
  }

  // 3. Painted hoarding: flat strong colour, a dark outline, canvas weave.
  vec3 hoarding(vec2 uv) {
    vec3 c = S(uv);
    c = clamp(mix(vec3(L(c)), c, 1.75), 0.0, 1.0);
    c = floor(c * 4.0 + 0.5) / 4.0;
    c *= vec3(1.05, 0.98, 0.88);
    float k = uRes.y / 900.0;
    float e = smoothstep(0.07, 0.2, edge(uv, 2.0 * k));
    c = mix(c, vec3(0.13, 0.08, 0.1), e * 0.9);
    vec2 f = uv * uRes / k;
    c *= 0.95 + 0.05 * sin(f.x * 0.8) * sin(f.y * 0.8);
    c *= 0.97 + 0.06 * h2(vec2(floor(f.y / 3.0), floor(f.x / 90.0)));
    return c;
  }

  // 4. Censored newsprint: black ink on paper. No colour. The censor left two spaces blank.
  vec3 newsprint(vec2 uv) {
    vec2 f = uv * uRes;
    float k = uRes.y / 900.0;
    float l = pow(smoothstep(0.05, 0.95, L(S(uv))), 0.8);
    float t = 1.0 - l;
    // A fine screen at 45 degrees. The tone of each point sets the size of its dot, so each edge stays sharp.
    float s = max(3.0, 3.6 * k);
    mat2 r = mat2(0.7071, -0.7071, 0.7071, 0.7071);
    vec2 q = fract(r * f / s) - 0.5;
    float rad = 0.565 * sqrt(t);
    float aa = 0.75 / s;
    float ink = smoothstep(rad + aa, rad - aa, length(q)) * smoothstep(0.1, 0.2, t);
    // Light tones are clean paper. Dark tones are solid ink.
    ink = max(ink, smoothstep(0.74, 0.86, t));
    ink = max(ink, smoothstep(0.08, 0.2, edge(uv, 1.3 * k)) * 0.92);
    vec3 col = mix(vec3(0.93), vec3(0.06), ink);
    // The blank spaces are in one lower corner, away from the train and the nameboard. They fill when the reader zooms in.
    vec2 px = 2.0 / uRes;
    vec2 a0 = vec2(0.845, 0.085);
    vec2 a1 = vec2(0.955, 0.3);
    vec2 b0 = vec2(0.725, 0.085);
    vec2 b1 = vec2(0.835, 0.2);
    float o = max(inside(uv, a0, a1), inside(uv, b0, b1));
    float i = max(inside(uv, a0 + px, a1 - px), inside(uv, b0 + px, b1 - px));
    float blank = 1.0 - uOpen;
    col = mix(col, vec3(0.06), o * blank);
    col = mix(col, vec3(0.93), i * blank);
    return col;
  }

  // 5. Video tape: colour bleed, scan lines, a tracking band. The tape rewinds while the train moves.
  vec3 tape(vec2 uv) {
    vec2 f = uv * uRes;
    float fr = floor(uTime * 30.0);
    float line = floor(f.y / 2.0);
    float jit = (h2(vec2(line, fr)) - 0.5) * (0.0008 + 0.01 * uMove);
    float by = fract(uv.y + uTime * (0.11 + 0.4 * uMove));
    float band = smoothstep(0.0, 0.015, by) * smoothstep(0.07, 0.03, by);
    float bars = uMove * step(0.74, sin(uv.y * 38.0 + uTime * 23.0) * 0.5 + 0.5);
    vec2 u = uv + vec2(jit + band * 0.02 * (h2(vec2(line, fr + 3.0)) - 0.2) + bars * 0.05 * (h2(vec2(line, fr)) - 0.5), 0.0);
    float off = 0.0018;
    vec3 c = vec3(S(u + vec2(off, 0.0)).r, S(u).g, S(u - vec2(off, 0.0)).b);
    c = mix(c, S(u + vec2(0.002, 0.0)), 0.2);
    c = mix(vec3(L(c)), c, 0.85) * 0.88 + 0.06;
    c *= vec3(1.0, 0.98, 1.04);
    c *= 0.93 + 0.07 * sin(f.y * 3.14159);
    c = mix(c, vec3(h2(f + fr)), band * 0.45 + bars * 0.4);
    c = mix(c, vec3(h2(vec2(floor(f.x * 0.3), fr))), step(uv.y, 0.018) * 0.7);
    return c;
  }

  // 6. Private news channels: one large set with the full picture, and three small sets beside it.
  // The small sets go dark at a station that has an emergency signal.
  vec3 tube(vec3 c, vec2 d, vec2 size, vec2 f) {
    float asp = uRes.x / uRes.y;
    vec2 h = size * vec2(asp, 1.0) * 0.5;
    float m = smoothstep(0.0, -0.004, rbox(d * size * vec2(asp, 1.0), h - 0.008, 0.028));
    c *= 0.92 + 0.08 * sin(f.y * 2.6);
    c = mix(c, c * vec3(0.9, 0.98, 1.1), 0.5) * 1.05;
    c *= 1.0 - dot(d, d) * 0.3;
    return mix(vec3(0.07, 0.075, 0.085), c, m);
  }
  vec3 wall(vec2 uv) {
    float asp = uRes.x / uRes.y;
    bool wide = asp > 1.0;
    vec2 f = uv * uRes;
    float o = 1.0 - uOpen;
    // The large set. Wide screen: the small sets are a column at the right. Tall screen: they are a row at the lower edge,
    // where the caption is.
    vec2 lo = wide ? vec2(0.0) : vec2(0.0, 0.14 * o);
    vec2 hi = wide ? vec2(1.0 - 0.16 * o, 1.0) : vec2(1.0);
    if (uv.x <= hi.x && uv.y >= lo.y) {
      vec2 size = hi - lo;
      vec2 d = (uv - lo) / size - 0.5;
      // Wide screen: almost the full width of the picture, a little narrow, so that a nameboard at the right side reads.
      vec2 su = wide ? vec2(mix(0.06 * o, 1.0, d.x + 0.5), uv.y) : uv;
      return tube(S(su + d * 0.04 * dot(d, d)), d, size, f);
    }
    vec2 b0 = wide ? vec2(hi.x, 0.0) : vec2(0.0);
    vec2 bs = max(wide ? vec2(1.0 - hi.x, 1.0) : vec2(1.0, lo.y), vec2(0.0001));
    vec2 q = (uv - b0) / bs;
    float n = wide ? 4.0 : 3.0;
    float id = floor((wide ? q.y : q.x) * n);
    vec2 d = (wide ? vec2(q.x, fract(q.y * n)) : vec2(fract(q.x * n), q.y)) - 0.5;
    vec2 size = wide ? vec2(bs.x, bs.y / n) : vec2(bs.x / n, bs.y);
    // each small set shows one part of the picture
    vec2 mid = id < 0.5 ? vec2(0.34, 0.42) : id < 1.5 ? vec2(0.5, 0.46) : id < 2.5 ? vec2(0.66, 0.5) : vec2(0.5, 0.62);
    vec3 c = S(mid + d * size * 0.9);
    c = mix(c, c * (id < 0.5 ? vec3(1.08, 0.96, 0.9) : id < 1.5 ? vec3(0.92, 1.0, 1.08) : id < 2.5 ? vec3(0.95, 1.06, 0.95) : vec3(1.04, 1.0, 0.9)), 0.7);
    float dead = smoothstep(0.15, 0.6, uEvent);
    c = mix(c, vec3(0.02, 0.025, 0.03) + h2(f + floor(uTime * 24.0)) * 0.06, dead);
    return tube(c, d, size, f);
  }

  // 7. The talk show: one large window and two small windows on a studio ground.
  vec3 vivid(vec3 c) {
    c = mix(vec3(L(c)), c, 1.3);
    return clamp((c - 0.5) * 1.08 + 0.5, 0.0, 1.0);
  }
  vec3 talk(vec2 uv) {
    float asp = uRes.x / uRes.y;
    if (uOpen > 0.5 || asp < 1.15) return vivid(S(uv));
    vec3 bg = mix(vec3(0.03, 0.09, 0.3), vec3(0.5, 0.05, 0.1), clamp(uv.x * 0.7 + 0.18 * sin(uv.y * 9.0 + uTime * 0.6), 0.0, 1.0));
    bg *= 0.9 + 0.1 * step(0.5, fract((uv.x * asp + uv.y) * 9.0 - uTime * 0.05));
    vec4 w0 = vec4(0.02, 0.17, 0.655, 0.955);
    vec4 w1 = vec4(0.675, 0.575, 0.98, 0.955);
    vec4 w2 = vec4(0.675, 0.17, 0.98, 0.55);
    vec2 px = 2.5 / uRes;
    vec3 col = bg;
    if (inside(uv, w0.xy, w0.zw) > 0.5) {
      vec2 p = (uv - w0.xy) / (w0.zw - w0.xy);
      col = vivid(S(vec2(0.5 + (p.x - 0.5) * 0.81, p.y)));
      if (inside(uv, w0.xy + px, w0.zw - px) < 0.5) col = vec3(1.0);
    } else if (inside(uv, w1.xy, w1.zw) > 0.5) {
      vec2 p = (uv - w1.xy) / (w1.zw - w1.xy);
      col = vivid(S(vec2(0.5, 0.42) + (p - 0.5) * vec2(0.32, 0.4)));
      if (inside(uv, w1.xy + px, w1.zw - px) < 0.5) col = vec3(1.0);
    } else if (inside(uv, w2.xy, w2.zw) > 0.5) {
      vec2 p = (uv - w2.xy) / (w2.zw - w2.xy);
      col = vivid(S(vec2(0.3, 0.4) + (p - 0.5) * vec2(0.32, 0.4)));
      if (inside(uv, w2.xy + px, w2.zw - px) < 0.5) col = vec3(1.0);
    }
    return col;
  }

  // 8. The live feed: a tall phone picture in the middle. The sides show the same picture, sharp and quiet,
  // so that a nameboard at the side still reads.
  vec3 feed(vec2 uv) {
    float asp = uRes.x / uRes.y;
    float halfW = mix(min(0.5, 0.5 * (9.0 / 16.0) / asp * 1.7), 0.5, uOpen);
    vec2 q = uv - 0.5;
    float d = rbox(vec2(q.x * asp, q.y), vec2(halfW * asp, 0.5 - 0.018 * (1.0 - uOpen)), 0.04 * (1.0 - uOpen) + 0.001);
    float in_ = smoothstep(0.003, -0.003, d);
    vec3 c = S(uv);
    c = clamp(mix(vec3(L(c)), c, 1.15), 0.0, 1.0);
    if (in_ > 0.999) return c;
    vec3 b = mix(vec3(L(c)), c, 0.6) * 0.66;
    float rim = smoothstep(0.005, 0.0, abs(d)) * 0.35;
    return mix(b + rim, c, in_);
  }

  vec3 lens(int id, vec2 uv) {
    if (id == 0) return survey(uv);
    if (id == 2) return film(uv);
    if (id == 3) return hoarding(uv);
    if (id == 4) return newsprint(uv);
    if (id == 5) return tape(uv);
    if (id == 6) return wall(uv);
    if (id == 7) return talk(uv);
    if (id == 8) return feed(uv);
    return gouache(uv);
  }

  void main() {
    vec2 uv = vUv;
    // A cut between two eras: the picture rolls one time and flashes one time.
    if (uBreak > 0.0) {
      uv.y = fract(uv.y + uBreak * 0.4);
      uv.x += (h1(floor(uv.y * 40.0) + floor(uTime * 30.0)) - 0.5) * 0.03 * uBreak;
    }
    vec3 col = lens(uA, uv);
    if (uMix > 0.001) col = mix(col, lens(uB, uv), uMix);
    col = mix(col, vec3(1.0), smoothstep(0.55, 1.0, uBreak) * 0.8);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export class Lens {
  private target: THREE.WebGLRenderTarget;
  private quad: THREE.Mesh;
  private post = new THREE.Scene();
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  uniforms = {
    tScene: { value: null as THREE.Texture | null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uA: { value: 8 },
    uB: { value: 8 },
    uMix: { value: 0 },
    uBreak: { value: 0 },
    uEvent: { value: 0 },
    uMove: { value: 0 },
    uOpen: { value: 0 },
  };

  constructor() {
    this.target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthBuffer: true });
    this.uniforms.tScene.value = this.target.texture;
    const mat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    this.quad.frustumCulled = false;
    this.post.add(this.quad);
  }

  setSize(w: number, h: number): void {
    this.target.setSize(w, h);
    this.uniforms.uRes.value.set(w, h);
  }

  render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera): void {
    renderer.setRenderTarget(this.target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(this.post, this.cam);
  }
}
