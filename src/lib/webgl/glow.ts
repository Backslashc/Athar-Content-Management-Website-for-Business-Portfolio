import { asset } from "@/lib/assets";
import { createQuad, loadTexture } from "./quad";

type Vec2 = [number, number];

/**
 * A logo that the glow can light. Coordinates are artboard units, y down. The texture holds signed
 * distances: red for the plate, green for the letters, blue for a finer band around the plate edge.
 */
type Mark = {
  texture: string;
  /** Area of the artboard covered by the texture. */
  origin: Vec2;
  extent: Vec2;
  /** Crop of the matching SVG: x, y, width, height. */
  viewBox: [number, number, number, number];
  centre: Vec2;
  /** The opening wash is composed at the wordmark's scale. */
  washScale: number;
  plate: { top: number; height: number };
  letters: { top: number; height: number };
  /** The H opens at a normal width and stretches into the long H of the logo. */
  stretchH: boolean;
  /** Fades the wash out toward the bottom, where another section follows. */
  fadeBottom: boolean;
  /** Background at the start; it always ends on the site's charcoal. */
  background: [number, number, number];
};

const CHARCOAL: [number, number, number] = [0.137, 0.137, 0.149];

export const WORDMARK: Mark = {
  texture: "textures/logo-sdf.png",
  origin: [400, 380],
  extent: [1400, 800],
  viewBox: [788, 675, 625, 206],
  centre: [1100.5, 778],
  washScale: 1,
  plate: { top: 676, height: 202 },
  letters: { top: 746, height: 63 },
  stretchH: true,
  fadeBottom: false,
  background: [0.086, 0.086, 0.094],
};

export const ARABIC_MARK: Mark = {
  texture: "textures/logo-arabic-sdf.png",
  origin: [1072, 495],
  extent: [716, 586],
  viewBox: [1272, 695, 316, 186],
  centre: [1429, 777.75],
  washScale: 625 / 310,
  plate: { top: 697.5, height: 160.5 },
  letters: { top: 736.5, height: 74.5 },
  stretchH: false,
  fadeBottom: true,
  background: CHARCOAL,
};

const f = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const vec = (...n: number[]) => `vec${n.length}(${n.map(f).join(", ")})`;

const shader = (mark: Mark) => `precision highp float;
uniform sampler2D sdf; uniform vec2 res, cen; uniform float t, k, seed;
const vec2 O = ${vec(...mark.origin)}, WH = ${vec(...mark.extent)}, PC = ${vec(...mark.centre)};
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + 3.1; a *= 0.5; } return v; }
float io(float a, float b){ float x = clamp((t - a) / (b - a), 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
float eo(float a, float b){ float x = clamp((t - a) / (b - a), 0.0, 1.0); return 1.0 - pow(1.0 - x, 3.0); }
vec3 tex(vec2 p){ return texture2D(sdf, clamp((p - O) / WH, 0.001, 0.999)).rgb; }
${
  mark.stretchH
    ? `// the letters either side make room as the H stretches
vec2 warp(vec2 p){
  float f = mix(0.3, 1.0, io(4.0, 5.3)), d = 127.5 * (1.0 - f);
  float a = 1027.0 + d * 0.5, b = 1154.5 - d * 0.5;
  if (p.x < a) return vec2(p.x - d * 0.5, p.y);
  if (p.x > b) return vec2(p.x + d * 0.5, p.y);
  return vec2(1027.0 + (p.x - a) / f, p.y);
}`
    : "vec2 warp(vec2 p){ return p; }"
}
float letterD(vec2 p){ return (tex(warp(p)).g - 0.5) * 48.0; }
vec3 ramp(float I){ // charcoal, deep red, orange, gold
  vec3 c = vec3(0.0);
  c = mix(c, vec3(0.26, 0.07, 0.025), smoothstep(0.03, 0.28, I));
  c = mix(c, vec3(0.72, 0.30, 0.08), smoothstep(0.22, 0.6, I));
  c = mix(c, vec3(0.93, 0.60, 0.18), smoothstep(0.55, 0.92, I));
  c = mix(c, vec3(0.99, 0.80, 0.38), smoothstep(0.9, 1.3, I));
  return c;
}
void main(){
  vec2 fc = gl_FragCoord.xy;
  vec2 p = PC + vec2(fc.x - cen.x, cen.y - fc.y) * k;
  vec2 pl = vec2(1100.5, 778.0) + (p - PC) * ${f(mark.washScale)};
  vec2 uv = (p - O) / WH;
  vec3 s = tex(p);
  float dP = (s.r - 0.5) * 640.0;
  if (abs(dP) < 7.0) dP = (s.b - 0.5) * 16.0;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) dP = 320.0;
  float dL = letterD(p);
  float aa = k * 0.75;
  float inP = 1.0 - smoothstep(-aa, aa, dP);
  float inL = inP * (1.0 - smoothstep(-aa, aa, dL));
  float vy = clamp((p.y - ${f(mark.plate.top)}) / ${f(mark.plate.height)}, 0.0, 1.0);
  float ny = letterD(p + vec2(0.0, 1.0)) - letterD(p - vec2(0.0, 1.0));
  float nx = letterD(p + vec2(1.0, 0.0)) - letterD(p - vec2(1.0, 0.0));
  ny /= max(length(vec2(nx, ny)), 1e-4);

  // layer 1: a wash that crosses the whole screen, free of the logo, and fades out
  vec2 wq = pl + 120.0 * vec2(fbm(pl * 0.0016 + vec2(t * 0.11, 0.0)) - 0.5, fbm(pl * 0.0016 + vec2(5.2, t * 0.09)) - 0.5);
  float flow = 0.78 + 0.42 * fbm(wq * 0.0024 + vec2(-t * 0.07, t * 0.05));
  vec2 d = normalize(vec2(1.0, 0.62));
  vec2 c = mix(vec2(380.0, 330.0), vec2(1820.0, 1220.0), eo(0.0, 3.3));
  float across = dot(wq - c, d), along = dot(wq - c, vec2(-d.y, d.x));
  float W = exp(-pow(across / 330.0, 2.0)) * (0.55 + 0.45 * (1.0 - smoothstep(-700.0, 900.0, along)));
  W *= flow * io(0.0, 0.9) * (1.0 - io(1.9, 3.4)) * 1.02;
  ${mark.fadeBottom ? "W *= smoothstep(0.0, 0.22, fc.y / res.y);" : ""}

  // layer 2: light held inside the logo. The plate glows from its lower edge upward,
  // the letters from their tops downward
  float contain = io(1.8, 3.4);
  float rise = io(2.0, 5.2);
  float plateE = exp(-(1.0 - vy) * mix(9.0, 2.0, rise)) * mix(0.55, 1.25, rise);
  plateE += exp(dP / 6.0) * (0.15 + 0.55 * vy * vy) * mix(0.4, 1.0, rise);
  plateE *= contain * (0.94 + 0.12 * fbm(p * 0.01 + 4.0));
  float ly = clamp((p.y - ${f(mark.letters.top)}) / ${f(mark.letters.height)}, 0.0, 1.0);
  float lettersOn = io(3.2, 5.0);
  float letterE = exp(-ly * mix(4.5, 1.6, lettersOn)) * lettersOn * 1.05;
  // a fine catch of light where the letter tops meet the plate
  float glint = exp(-max(dL, 0.0) / 1.6) * step(0.0, dL) * clamp(-ny * 1.3, 0.0, 1.0) * lettersOn * 0.35;

  vec3 bg = mix(${vec(...mark.background)}, ${vec(...CHARCOAL)}, io(5.8, 6.8));
  vec3 washC = 1.0 - (1.0 - bg) * (1.0 - ramp(W));
  vec3 plateC = 1.0 - (1.0 - bg) * (1.0 - ramp(plateE + glint));
  vec3 letterC = 1.0 - (1.0 - bg) * (1.0 - ramp(letterE * 0.95));
  vec3 inside = mix(plateC, letterC, inL / max(inP, 1e-4));
  vec3 col = mix(washC, max(washC, inside), inP * contain);

  // then it settles into the logo's own colours: amber plate, charcoal letters
  vec3 amber = vec3(0.961, 0.686, 0.153);
  vec3 fin = mix(bg, amber * (0.96 + 0.06 * vy), inP * (1.0 - inL / max(inP, 1e-4)));
  col = mix(col, fin, io(5.3, 6.8));
  float gr = hash(fc + fract(seed + t * 11.3) * 613.0) - 0.5;
  col += gr * (0.022 + 0.07 * dot(washC - bg, vec3(0.33)) * (1.0 - inP * contain) + 0.03 * dot(col, vec3(0.33)));
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`;

type Box = { left: number; top: number; width: number; height: number };

/** Light fills the canvas, gathers, and the mark comes into focus. Runs from t = 0 to 7 seconds. */
export function createGlow(canvas: HTMLCanvasElement, mark: Mark, onReady?: () => void) {
  const quad = createQuad(canvas, shader(mark), ["sdf", "res", "cen", "t", "k", "seed"]);
  if (!quad) return null;
  const { gl, u } = quad;

  quad.texture(0, null);
  const cancelLoad = loadTexture(asset(mark.texture), (image) => {
    quad.texture(0, image);
    onReady?.();
  });

  return {
    /** `target` is where the mark's SVG sits, relative to the canvas, in CSS pixels. */
    place(target: Box) {
      const { width, height, dpr } = quad.fit();
      const [x, y, w, h] = mark.viewBox;
      gl.uniform2f(u.res, width, height);
      gl.uniform1f(u.k, w / (target.width * dpr));
      gl.uniform2f(
        u.cen,
        (target.left + (target.width * (mark.centre[0] - x)) / w) * dpr,
        height - (target.top + (target.height * (mark.centre[1] - y)) / h) * dpr,
      );
      gl.uniform1f(u.seed, Math.random());
    },
    render(t: number) {
      gl.uniform1i(u.sdf, 0);
      gl.uniform1f(u.t, t);
      quad.draw();
    },
    destroy() {
      cancelLoad();
      quad.destroy();
    },
  };
}
