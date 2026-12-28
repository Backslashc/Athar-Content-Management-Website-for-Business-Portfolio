import { asset } from "@/lib/assets";
import { clamp, easeInOutQuad, follow, prefersReducedMotion } from "@/lib/motion";
import { coverScale, createQuad, loadTexture } from "./quad";

// The map marks the light lines in green and the order in which they switch on in red.
const SCENE = `precision mediump float;
uniform sampler2D img, mp; uniform vec2 sc, of, res, mouse; uniform float pg, dpr, spotR, spotA, amb;
void main(){
  vec2 q = (gl_FragCoord.xy / res - 0.5) * sc + of; q.y = 1.0 - q.y;
  vec3 c = texture2D(img, q).rgb; vec4 m = texture2D(mp, q);
  float w = m.g, tm = m.r;
  vec2 pc = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / dpr;
  float d = length(pc - mouse) / spotR;
  float spot = exp(-d * d * 1.5) * spotA;                          // a soft pool of light under the cursor
  float L = amb + (1.0 - amb) * spot;
  vec3 col = c * L * mix(vec3(1.0), vec3(1.04, 0.98, 0.9), spot);  // the pool is slightly warmer
  float lit = clamp((pg - tm) / 0.03, 0.0, 1.0);
  col *= 1.0 - 0.55 * w * (1.0 - lit);                              // unlit linear profiles read as dark slots
  col = mix(col, c, w * lit);                                       // lit lines glow at full strength in the dark
  float head = exp(-pow((pg - tm) / 0.018, 2.0)) * step(0.001, pg) * step(pg, 1.04);
  col += head * w * vec3(1.0, 0.82, 0.56) * 0.45;
  gl_FragColor = vec4(col, 1.0);
}`;

const LINES_MS = 5600;
const DELAY_MS = 600;
const ALL_LIT = 1.06;

export type HeroScene = NonNullable<ReturnType<typeof createHeroScene>>;

/** A dark court where the light lines switch on and the cursor carries a spotlight. */
export function createHeroScene(
  hero: HTMLElement,
  canvas: HTMLCanvasElement,
  photo: HTMLImageElement,
) {
  const quad = createQuad(canvas, SCENE, [
    "img",
    "mp",
    "sc",
    "of",
    "res",
    "mouse",
    "pg",
    "dpr",
    "spotR",
    "spotA",
    "amb",
  ]);
  if (!quad) {
    canvas.hidden = true; // the darkened photograph underneath stands in
    return null;
  }
  const { gl, u } = quad;

  let state: "off" | "running" | "still" = "off";
  let photoReady = false;
  let mapReady = false;
  let startedAt = 0;
  let lastFrame = 0;
  let lastMove = -Infinity;
  let visible = true;
  let raf = 0;
  const light = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };

  function restingPlace() {
    const { width, height } = hero.getBoundingClientRect();
    return { x: width * (width < 700 ? 0.6 : 0.66), y: height * 0.46 };
  }
  function rest() {
    Object.assign(light, restingPlace());
    Object.assign(target, light);
  }

  function draw(progress: number, spot: number) {
    if (!photoReady || !mapReady) return;
    const { width, height, dpr } = quad!.fit();
    const w = width / dpr;
    const h = height / dpr;
    const scale = coverScale(width, height, photo);
    const [px, py] = getComputedStyle(photo)
      .objectPosition.split(" ")
      .map((v) => parseFloat(v) / 100);
    gl.uniform1i(u.img, 0);
    gl.uniform1i(u.mp, 1);
    gl.uniform2f(u.sc, scale.x, scale.y);
    // the photograph is flipped vertically, so its vertical position is mirrored
    gl.uniform2f(u.of, px * (1 - scale.x) + scale.x / 2, (1 - py) * (1 - scale.y) + scale.y / 2);
    gl.uniform2f(u.res, width, height);
    gl.uniform1f(u.dpr, dpr);
    gl.uniform2f(u.mouse, light.x, light.y);
    gl.uniform1f(u.pg, progress);
    gl.uniform1f(u.spotR, Math.min(w, h) * (w < 700 ? 0.42 : 0.3));
    gl.uniform1f(u.spotA, spot);
    gl.uniform1f(u.amb, 0.24);
    quad!.draw();
  }

  function frame(now: number) {
    raf = 0;
    if (!visible || state === "off") return;
    if (state === "still") {
      Object.assign(light, target);
      draw(ALL_LIT, 1);
      return;
    }
    const elapsed = now - startedAt;
    // when nobody is moving, the light wanders slowly across the court
    if (now - lastMove > 3500) {
      const home = restingPlace();
      const { width, height } = hero.getBoundingClientRect();
      target.x = home.x + Math.sin((now / 1000) * 0.21) * width * 0.16;
      target.y = home.y + Math.cos((now / 1000) * 0.27) * height * 0.14;
    }
    const share = follow(0.085, now - lastFrame);
    lastFrame = now;
    light.x += (target.x - light.x) * share;
    light.y += (target.y - light.y) * share;
    draw(
      easeInOutQuad(clamp((elapsed - DELAY_MS) / LINES_MS, 0, 1)) * ALL_LIT,
      easeInOutQuad(clamp(elapsed / 1400, 0, 1)),
    );
    raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (raf || !visible || state === "off") return;
    lastFrame = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function refresh() {
    if (state === "off") {
      rest();
      draw(0, 0);
    } else kick();
  }

  function onMove(event: PointerEvent) {
    const rect = hero.getBoundingClientRect();
    target.x = event.clientX - rect.left;
    target.y = event.clientY - rect.top;
    lastMove = performance.now();
    kick();
  }
  function onPhoto() {
    if (!photo.naturalWidth) return;
    quad!.texture(0, photo);
    photoReady = true;
    refresh();
  }

  rest();
  hero.addEventListener("pointermove", onMove);
  photo.addEventListener("load", onPhoto);
  if (photo.complete) onPhoto();
  const cancelLoad = loadTexture(asset("textures/hero-light-map.png"), (map) => {
    quad.texture(1, map);
    mapReady = true;
    refresh();
  });
  const inView = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    kick();
  });
  inView.observe(hero);
  const resized = new ResizeObserver(refresh);
  resized.observe(hero);

  return {
    /** Switches the lights on. With reduced motion they are simply on. */
    start() {
      if (state !== "off") return;
      state = prefersReducedMotion() ? "still" : "running";
      startedAt = performance.now();
      kick();
    },
    destroy() {
      cancelAnimationFrame(raf);
      cancelLoad();
      hero.removeEventListener("pointermove", onMove);
      photo.removeEventListener("load", onPhoto);
      inView.disconnect();
      resized.disconnect();
      quad.destroy();
    },
  };
}
