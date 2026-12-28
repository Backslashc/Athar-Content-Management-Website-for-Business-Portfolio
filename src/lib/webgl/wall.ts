import { clamp, easeInOutQuad, follow, prefersReducedMotion } from "@/lib/motion";
import { kelvinToRgb } from "./kelvin";
import { createQuad } from "./quad";

// The stone is honed panels: soft bevelled joints, gentle undulation, mottling in the colour only.
// Working it out is slow, and slow to compile: as a single shader with the light it froze browsers for
// half a minute. So the stone is drawn once per size into two layers, and only the light runs per frame.
const STONE = `precision highp float;
  uniform vec2 res; uniform float margin;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), w.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), w.x), w.y); }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 7.3; a *= 0.5; } return v; }
  vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
  // irregular rubble stones: x = edge distance, y = cell id, zw = offset from the stone centre
  vec4 vor(vec2 p){ vec2 n = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0; vec2 id = vec2(0.0), mr = vec2(0.0);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 o = 0.12 + 0.76 * h2(n + g);
      vec2 r = g + o - f; float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; id = n + g; mr = r; } else if (d < d2) d2 = d; }
    return vec4(sqrt(d2) - sqrt(d1), hash(id), -mr); }
  vec2 warp(vec2 p){ return p * vec2(3.3, 4.1) + 0.22 * vec2(noise(p * 2.6), noise(p * 2.6 + 9.0)); }
`;

// Height, stored across two channels because one has too few steps for smooth shading.
const HEIGHTS = `${STONE}
  vec2 pits(vec2 p){ vec2 n = floor(p), f = fract(p); float m = 1.0; vec2 id = vec2(0.0);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 r = g + h2(n + g) - f; float d = dot(r, r); if (d < m) { m = d; id = n + g; } }
    return vec2(m, hash(id)); }
  float H(vec2 p){
    vec4 v = vor(warp(p));
    float joint = smoothstep(0.0, 0.045, v.x);
    vec2 tilt = (h2(vec2(v.y * 91.0, v.y * 17.0)) - 0.5) * 0.8;
    float face = 0.5 + 0.18 * smoothstep(0.0, 0.35, v.x) + dot(v.zw, tilt) + 0.2 * (v.y - 0.5);
    // chipped facets: small angular planes broken off the face
    vec4 c = vor(p * 15.0 + v.y * 7.0);
    vec2 ct = (h2(vec2(c.y * 53.0, c.y * 29.0)) - 0.5) * 1.6;
    float ce = smoothstep(0.0, 0.18, c.x); float chip = (0.10 * dot(c.zw, ct) - 0.06 * c.y) * ce - 0.04 * (1.0 - ce);
    float rg = 1.0 - abs(2.0 * fbm(p * 9.0 + v.y * 13.0) - 1.0); float rough = chip + 0.22 * rg * rg + 0.08 * fbm(p * 24.0 + v.y) + 0.035 * noise(p * 60.0);
    vec2 pa = pits(p * 26.0 + v.y * 5.0), pb = pits(p * 55.0 + v.y * 3.0);
    rough -= 0.10 * smoothstep(0.55, 0.75, pa.y) * (1.0 - smoothstep(0.0, 0.16 + 0.2 * pa.y, pa.x));
    rough -= 0.035 * step(0.7, pb.y) * (1.0 - smoothstep(0.0, 0.3, pb.x));
    return joint * (face + rough) + (1.0 - joint) * 0.05 * noise(p * 40.0);
  }
  void main(){
    float h = clamp((H((gl_FragCoord.xy - margin) / res.y) + 0.5) / 2.0, 0.0, 1.0) * 255.0;
    gl_FragColor = vec4(floor(h) / 255.0, fract(h), 0.0, 1.0);
  }`;

const READ_LAYERS = `
  uniform sampler2D heights, colours; uniform vec2 size;
  vec2 at(vec2 p){ return (p * res.y + margin) / size; }
  float H(vec2 p){ vec2 v = texture2D(heights, at(p)).rg; return (v.r + v.g / 255.0) * 2.0 - 0.5; }`;

const COLOURS = `${STONE}${READ_LAYERS}
  void main(){
    vec2 p = (gl_FragCoord.xy - margin) / res.y; float h = H(p);
    vec4 v = vor(warp(p));
    vec3 base = mix(vec3(0.82, 0.77, 0.68), vec3(0.72, 0.66, 0.56), v.y);
    base *= 0.9 + 0.2 * fbm(p * 6.0 + v.y * 4.0);
    base = mix(base, base * vec3(0.96, 0.88, 0.70), smoothstep(0.55, 0.8, fbm(p * 3.3 + 2.0)) * 0.5);
    gl_FragColor = vec4(base * mix(0.3, 1.08, smoothstep(0.05, 0.75, h)), 1.0);
  }`;

const LIGHT = `precision highp float;
  uniform vec2 res; uniform float margin, t, mA, mB, mx, cx; uniform vec3 c1, c2, c3;${READ_LAYERS}
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  vec3 albedo(vec2 p){ return texture2D(colours, at(p)).rgb; }
  const float Z = 0.036;
  float shade(vec3 P, vec3 L){ vec2 dir = L.xy - P.xy; float dl = length(dir); dir /= max(dl, 1e-4);
    float s = 1.0;
    for (int k = 1; k <= 7; k++) { float t = float(k) * 0.0085; float rz = P.z + (L.z - P.z) * t / dl;
      float hz = H(P.xy + dir * t) * Z; s = min(s, clamp(1.0 + (rz - hz) / (0.55 * Z * t / 0.0085), 0.0, 1.0)); }
    return s * s; }
  float pointL(vec3 P, vec3 n, vec3 L, float I){ vec3 d = L - P; float r2 = dot(d, d); return I * max(dot(n, normalize(d)), 0.0) / (1.0 + r2 * 9.0); }
  float graze(vec3 P, vec3 n, float x, float z, float I){ vec3 L = vec3(x, 1.02, z); vec3 d = L - P; float r = length(d);
    float cone = smoothstep(0.62, 0.95, dot(normalize(-d), vec3(0.0, -1.0, 0.0)));
    float nl = max(dot(n, normalize(d)), 0.0); if (nl * cone < 0.002) return 0.0; return I * nl * cone * shade(P, L) / (1.0 + r * r * 3.0); }
  float lightOf(float m, vec3 P, vec3 n, float asp){
    if (m < 0.5) { float s = 0.0; for (int i = -1; i < 5; i++) { float x = (float(i) + 0.5) * asp / 4.0 + (cx - 0.5) * 0.12 * asp; s += pointL(P, n, vec3(x, 1.12, 0.55), 1.5); } return s; }
    if (m < 1.5) return graze(P, n, cx * asp, 0.075, 4.2);
    if (m < 2.5) { float dyy = max(1.0 - P.y, 0.0); vec3 Ld = normalize(vec3(0.0, dyy + 0.02, 0.10));
      return (0.25 + 1.05 * cx) * max(dot(n, Ld), 0.0) * exp(-dyy * 2.6) * 1.25; }
    vec3 L = vec3(cx * asp, -0.02, 0.07); vec3 d = P - L; float r = length(d);
    float cone = smoothstep(0.80, 0.97, dot(normalize(d), vec3(0.0, 1.0, 0.0)));
    float nl = max(dot(n, normalize(-d)), 0.0); if (nl * cone < 0.002) return 0.0; return 2.6 * nl * cone * shade(P, L) / (1.0 + r * r * 2.2);
  }
  void main(){
    vec2 fc = gl_FragCoord.xy; float asp = res.x / res.y;
    vec2 p = fc / res.y; float e = 1.0 / res.y; // one texel
    float h0 = H(p), dx = (H(p + vec2(e, 0.0)) - H(p - vec2(e, 0.0))) / (2.0 * e), dy = (H(p + vec2(0.0, e)) - H(p - vec2(0.0, e))) / (2.0 * e);
    vec3 n = normalize(vec3(-dx * Z, -dy * Z, 1.0)); vec3 P = vec3(p, h0 * Z);
    vec3 col;
    if (mB > 3.5) { // three fixtures, each with its own colour temperature
      float a = asp;
      vec3 l = c1 * graze(P, n, 0.2 * a, 0.09, 2.4) + c2 * graze(P, n, 0.5 * a, 0.09, 2.4) + c3 * graze(P, n, 0.8 * a, 0.09, 2.4);
      col = albedo(p) * (vec3(0.025, 0.024, 0.026) + l);
    } else {
      float l = mix(lightOf(mA, P, n, asp), lightOf(mB, P, n, asp), mx);
      col = albedo(p) * (vec3(0.025, 0.024, 0.026) + vec3(1.0, 0.83, 0.62) * l);
    }
    col = 1.0 - exp(-col * 2.1);
    col += (hash(fc + t) - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }`;

const UNIFORMS = [
  "res",
  "margin",
  "size",
  "heights",
  "colours",
  "t",
  "mA",
  "mB",
  "mx",
  "cx",
  "c1",
  "c2",
  "c3",
] as const;
const MARGIN = 0.07; // stone kept beyond each edge, in canvas heights, for shadows that start outside
const MAX_DPR = 1.5;
const TECHNIQUE_MS = 700;
const TEMPERATURE_MS = 830;

/** Values the shader understands for mA and mB. */
export const TECHNIQUE = { washing: 0, grazing: 1, linear: 2, uplight: 3 } as const;
export type Technique = keyof typeof TECHNIQUE;
const THREE_FIXTURES = 4;

/** The lit wall, without a light set yet. `fit` redraws the stone when the canvas changes size. */
function createWall(canvas: HTMLCanvasElement) {
  const quad = createQuad(canvas, LIGHT, UNIFORMS, [HEIGHTS, COLOURS]);
  if (!quad) return null;
  const { gl, u: light } = quad;
  let drawn = "";

  function fit() {
    const { width, height } = quad!.fit(MAX_DPR);
    if (drawn === `${width}x${height}`) return;
    drawn = `${width}x${height}`;
    const margin = Math.ceil(height * MARGIN);
    const size = [width + 2 * margin, height + 2 * margin] as const;
    const setLayout = (u: typeof light) => {
      gl.uniform2f(u.res, width, height);
      gl.uniform1f(u.margin, margin);
      gl.uniform2f(u.size, ...size);
      gl.uniform1i(u.heights, 0);
      gl.uniform1i(u.colours, 1);
    };
    quad!.drawLayer(0, ...size, setLayout);
    quad!.drawLayer(1, ...size, setLayout);
    setLayout(light);
  }
  return { ...quad, fit };
}

/** The wall lit by one technique; the pointer moves the light. */
export function createTechniqueWall(canvas: HTMLCanvasElement, initial: Technique) {
  const wall = createWall(canvas);
  if (!wall) return null;
  const { gl, u } = wall;
  const still = prefersReducedMotion();

  let from: number = TECHNIQUE[initial];
  let to = from;
  let blend = 1;
  let x = 0.5;
  let targetX = 0.5;
  let lastMove = -Infinity;
  let visible = false;
  let lastFrame = 0;
  let raf = 0;

  function frame(now: number) {
    raf = 0;
    if (!visible) return;
    const elapsed = now - lastFrame;
    lastFrame = now;
    if (!still && now - lastMove > 3000) targetX = 0.5 + 0.3 * Math.sin(now / 2600);
    x += (targetX - x) * (still ? 1 : follow(0.09, elapsed));
    blend = still ? 1 : Math.min(1, blend + elapsed / TECHNIQUE_MS);

    wall!.fit();
    gl.uniform1f(u.t, now / 1000);
    gl.uniform1f(u.mA, from);
    gl.uniform1f(u.mB, to);
    gl.uniform1f(u.mx, easeInOutQuad(blend));
    gl.uniform1f(u.cx, x);
    wall!.draw();
    if (!still) raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (raf || !visible) return;
    lastFrame = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function onMove(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    targetX = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    lastMove = performance.now();
    kick();
  }

  canvas.addEventListener("pointermove", onMove);
  const inView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    kick();
  });
  inView.observe(canvas);
  const resized = new ResizeObserver(kick);
  resized.observe(canvas);

  return {
    setTechnique(technique: Technique) {
      const next = TECHNIQUE[technique];
      if (next === to) return;
      from = to;
      to = next;
      blend = 0;
      kick();
    },
    destroy() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove);
      inView.disconnect();
      resized.disconnect();
      wall.destroy();
    },
  };
}

export type Temperatures = [number, number, number];

/** The wall lit by three fixtures, each with its own colour temperature. */
export function createFixtureWall(
  canvas: HTMLCanvasElement,
  initial: Temperatures,
  onChange: (temperatures: Temperatures) => void,
) {
  const wall = createWall(canvas);
  if (!wall) return null;
  const { gl, u } = wall;

  let from = initial;
  let to = initial;
  let progress = 1;
  let startedAt = 0;
  let raf = 0;

  function draw() {
    const eased = easeInOutQuad(progress);
    wall!.fit();
    gl.uniform1f(u.t, 0);
    gl.uniform1f(u.mA, THREE_FIXTURES);
    gl.uniform1f(u.mB, THREE_FIXTURES);
    gl.uniform1f(u.mx, 1);
    gl.uniform1f(u.cx, 0.5);
    [u.c1, u.c2, u.c3].forEach((location, i) => {
      const a = kelvinToRgb(from[i]);
      const b = kelvinToRgb(to[i]);
      const [red, green, blue] = a.map((v, j) => v + (b[j] - v) * eased);
      gl.uniform3f(location, red, green, blue);
    });
    wall!.draw();
  }
  function step(now: number) {
    progress = prefersReducedMotion() ? 1 : clamp((now - startedAt) / TEMPERATURE_MS, 0, 1);
    draw();
    const eased = easeInOutQuad(progress);
    onChange(from.map((v, i) => Math.round((v + (to[i] - v) * eased) / 100) * 100) as Temperatures);
    raf = progress < 1 ? requestAnimationFrame(step) : 0;
  }

  // also fires once on observe, which gives the first frame
  const resized = new ResizeObserver(() => {
    if (!raf) draw();
  });
  resized.observe(canvas);

  return {
    setTemperatures(next: Temperatures) {
      if (next === to) return;
      from = to;
      to = next;
      progress = 0;
      startedAt = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(step);
    },
    destroy() {
      cancelAnimationFrame(raf);
      resized.disconnect();
      wall.destroy();
    },
  };
}
