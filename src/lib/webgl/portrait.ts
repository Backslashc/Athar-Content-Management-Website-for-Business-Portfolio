import { asset } from "@/lib/assets";
import { clamp, follow, prefersReducedMotion } from "@/lib/motion";
import { createQuad, loadTexture } from "./quad";

/** A person cut out of a photograph, with the shape the light needs. */
type Figure = {
  /** The cut-out, transparent around the person. */
  cutout: string;
  /** Same framing: red and green hold the way the surface faces, blue how far it stands forward. */
  relief: string;
  /** Same framing: his blurred outline, red for the shadow, green for the light around his edges. */
  soft: string;
  /** Width over height of both files. */
  ratio: number;
};

export const FOUNDER: Figure = {
  cutout: "images/team/wissam-allaf-cutout.webp",
  relief: "textures/wissam-allaf-relief.webp",
  soft: "textures/wissam-allaf-soft.webp",
  ratio: 820 / 960,
};

// Units: the figure is 1 tall and stands on y = 0, x = 0 is its centre, z comes toward the viewer.
// The wall is at z = 0, the figure at z = STAND, the moving light at z = LAMP.
const SCENE = `precision highp float;
  uniform sampler2D cutout, relief, soft; uniform vec2 res, origin, lamp, view; uniform float unit, ratio, drawn, key, t;
  const float STAND = 0.24, LAMP = 0.85;
  const vec3 WARM = vec3(1.0, 0.80, 0.56), AMBER = vec3(1.0, 0.56, 0.13), CHARCOAL = vec3(0.01268, 0.01268, 0.01518);
  // the arch of light behind the figure
  const float HALF = 0.315, SPRING = 0.765, LENGTH = SPRING + HALF * 1.5708;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float plaster(vec2 p){ return 0.5 * noise(p * vec2(5.0, 7.0)) + 0.3 * noise(p * vec2(17.0, 23.0) + 4.0) + 0.2 * noise(p * vec2(70.0, 90.0)); }

  vec2 uv(vec2 p){ return vec2(p.x / ratio + 0.5, 1.0 - p.y); }
  float inside(vec2 q){ vec2 s = step(0.0, q) * step(q, vec2(1.0)); return s.x * s.y; }
  float standing(vec2 p){ return smoothstep(0.02, 0.26, p.y); } // the light runs out toward the waist
  // x = distance to the arch line, y = how much of that part is switched on
  vec2 arch(vec2 p){
    float d, s;
    if (p.y < SPRING) { d = abs(abs(p.x) - HALF); s = p.y; }
    else { vec2 c = vec2(abs(p.x), p.y - SPRING); d = abs(length(c) - HALF); s = SPRING + HALF * atan(c.y, c.x); }
    float on = 1.0 - smoothstep(drawn - 0.16, drawn, s / LENGTH);
    return vec2(d, on * smoothstep(-0.02, 0.3, p.y));
  }

  float shadow(vec2 p){ // where the line from the wall to the lamp passes through him
    return texture2D(soft, uv(lamp + (p - lamp) * (LAMP - STAND) / LAMP)).r; }

  void main(){
    vec2 p = (gl_FragCoord.xy - origin) / unit;

    // the wall sits further away, so it shifts the other way as the view moves
    vec2 w = p + view * 0.022;
    vec2 a = arch(w);
    float glow = a.y * (0.020 / (a.x + 0.022) * exp(-a.x * 3.4));
    float line = a.y * smoothstep(0.0052, 0.0030, a.x);
    vec3 toLamp = vec3(lamp - w, LAMP); float r2 = dot(toLamp, toLamp);
    float pool = key * 0.80 * pow(LAMP / sqrt(r2), 3.0) / (0.45 + r2);
    float skin = 0.72 + 0.56 * plaster(w);
    vec3 col = CHARCOAL + 0.165 * skin * (AMBER * glow * 0.95 + WARM * pool * (1.0 - 0.94 * shadow(w)));
    col += (AMBER * 0.9 + vec3(0.0, 0.18, 0.16)) * line * 1.25;

    // the figure: nearer parts shift further
    vec2 f = p - view * 0.010; vec2 q = uv(f);
    for (int i = 0; i < 3; i++) q = uv(f - view * 0.034 * (texture2D(relief, clamp(q, 0.0, 1.0)).b - 0.4));
    vec4 c = texture2D(cutout, q) * inside(q);
    float alpha = c.a;
    if (alpha > 0.002) {
      vec3 body = pow(c.rgb / max(c.a, 0.01), vec3(2.2)); vec3 m = texture2D(relief, q).rgb;
      vec3 n = vec3(m.rg * 2.0 - 1.0, 0.0); n.z = sqrt(max(0.02, 1.0 - dot(n.xy, n.xy))); n = normalize(n);
      vec3 P = vec3(f, STAND + m.b * 0.14), D = vec3(lamp, LAMP) - P; float d2 = dot(D, D); vec3 l = D / sqrt(d2);
      float lit = max(0.0, (dot(n, l) + 0.22) / 1.22);
      float spot = key * mix(lit, lit * lit, 0.5) * 2.1 / (0.5 + d2);
      float gloss = key * pow(max(0.0, dot(n, normalize(l + vec3(0.0, 0.0, 1.0)))), 26.0) * 0.022 / (0.3 + d2);
      // light from the arch wraps the edges that turn away from the viewer
      vec2 b = arch(f + n.xy * 0.07); float back = b.y * exp(-b.x * 7.0); float round = pow(1.0 - n.z, 1.3);
      // only along his outline, never on folds inside it
      float edge = 1.0 - texture2D(soft, q).g; float rim = edge * edge * (0.5 + round) * back;
      vec3 person = body * (vec3(0.09, 0.094, 0.105) * (0.3 + 0.7 * key) + mix(vec3(1.0), WARM, 0.36) * spot + AMBER * rim * 5.0);
      person += WARM * gloss + AMBER * 0.22 * rim;
      person = mix(CHARCOAL * 0.8, person, standing(f));
      col = mix(col, person, alpha);
    }

    // dissolve into the page above the arch and at his waist
    float top = smoothstep(res.y, res.y - 0.16 * unit, gl_FragCoord.y);
    col = mix(CHARCOAL, col, top * smoothstep(0.01, 0.24, p.y));
    col = pow(col / (1.0 + 0.18 * col), vec3(1.0 / 2.2));
    gl_FragColor = vec4(col + (hash(gl_FragCoord.xy + t) - 0.5) / 255.0, 1.0);
  }`;

const UNIFORMS = [
  "cutout",
  "relief",
  "soft",
  "res",
  "origin",
  "lamp",
  "view",
  "unit",
  "ratio",
  "drawn",
  "key",
  "t",
] as const;
const MAX_DPR = 1.5;
const ARCH_S = 1.9; // the arch draws itself up from the floor
const KEY_AT = 1.3; // then the light comes up on him
const KEY_S = 1.8;
const IDLE_MS = 2600;
const REST = { x: -0.34, y: 0.98 };

const ease = (p: number) => 1 - Math.pow(1 - clamp(p, 0, 1), 3);

/**
 * The figure standing in front of a wall. The canvas covers `scene`; the figure stands on the bottom
 * edge of `spot` and is as tall as it. The pointer carries the light. `onReady` runs after the first
 * frame: until then the canvas is black.
 */
export function createPortrait(
  canvas: HTMLCanvasElement,
  scene: HTMLElement,
  spot: HTMLElement,
  figure: Figure,
  onReady: () => void,
) {
  const quad = createQuad(canvas, SCENE, UNIFORMS);
  if (!quad) return null;
  const { gl, u } = quad;
  const still = prefersReducedMotion();

  const lamp = { ...REST };
  let target = { ...REST };
  let lastMove = -Infinity;
  let elapsedS = still ? Infinity : 0;
  let waiting = 3;
  let visible = false;
  let shown = false;
  let lastFrame = 0;
  let raf = 0;

  /** The figure's place, in CSS pixels from the top left of the canvas. */
  function place() {
    const outer = canvas.getBoundingClientRect();
    const inner = spot.getBoundingClientRect();
    return {
      x: inner.left - outer.left + inner.width / 2,
      floor: inner.bottom - outer.top,
      unit: inner.height,
      height: outer.height,
    };
  }

  function frame(now: number) {
    raf = 0;
    if (!visible || waiting) return;
    const elapsed = Math.min(100, now - lastFrame);
    lastFrame = now;
    elapsedS += elapsed / 1000;
    if (!still && now - lastMove > IDLE_MS) {
      target = { x: -0.5 * Math.cos(elapsedS / 2.7), y: 0.92 + 0.14 * Math.sin(elapsedS / 1.9) };
    }
    const share = still ? 1 : follow(0.06, elapsed);
    lamp.x += (target.x - lamp.x) * share;
    lamp.y += (target.y - lamp.y) * share;

    const { width, height, dpr } = quad!.fit(MAX_DPR);
    const at = place();
    gl.uniform1i(u.cutout, 0);
    gl.uniform1i(u.relief, 1);
    gl.uniform1i(u.soft, 2);
    gl.uniform2f(u.res, width, height);
    gl.uniform2f(u.origin, at.x * dpr, (at.height - at.floor) * dpr);
    gl.uniform1f(u.unit, at.unit * dpr);
    gl.uniform1f(u.ratio, figure.ratio);
    gl.uniform2f(u.lamp, lamp.x, lamp.y);
    gl.uniform2f(u.view, still ? 0 : clamp(lamp.x, -1, 1), still ? 0 : clamp(lamp.y - 0.7, -0.6, 0.6));
    gl.uniform1f(u.drawn, 1.2 * ease(elapsedS / ARCH_S));
    gl.uniform1f(u.key, ease((elapsedS - KEY_AT) / KEY_S));
    gl.uniform1f(u.t, still ? 0 : now / 1000);
    quad!.draw();
    if (!shown) {
      shown = true;
      onReady();
    }
    if (!still) raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (raf || !visible) return;
    lastFrame = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function onMove(event: PointerEvent) {
    const outer = canvas.getBoundingClientRect();
    const at = place();
    target = {
      x: clamp((event.clientX - outer.left - at.x) / at.unit, -1.1, 1.1),
      y: clamp((at.floor - (event.clientY - outer.top)) / at.unit, 0.25, 1.25),
    };
    lastMove = performance.now();
    kick();
  }

  // colour carries its own transparency, so the edges stay clean when the file is scaled
  const loads = [figure.cutout, figure.relief, figure.soft].map((path, unit) =>
    loadTexture(asset(path), (image) => {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, unit === 0);
      quad.texture(unit, image);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      waiting--;
      kick();
    }),
  );

  scene.addEventListener("pointermove", onMove);
  const inView = new IntersectionObserver(
    (entries) => {
      // coming back to the page reports "hidden" and "visible" together: the last one counts
      visible = entries[entries.length - 1].isIntersecting;
      kick();
    },
    { threshold: 0.2 },
  );
  inView.observe(spot);
  const resized = new ResizeObserver(kick);
  resized.observe(scene);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      loads.forEach((cancel) => cancel());
      scene.removeEventListener("pointermove", onMove);
      inView.disconnect();
      resized.disconnect();
      quad.destroy();
    },
  };
}
