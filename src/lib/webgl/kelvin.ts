import { coverScale, createQuad } from "./quad";

/** Tanner Helland's approximation, normalised so the brightest channel is 1. */
export function kelvinToRgb(kelvin: number): [number, number, number] {
  const t = kelvin / 100;
  const red = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const green =
    t <= 66
      ? 99.4708025861 * Math.log(t) - 161.1195681661
      : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const blue = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const channels = [red, green, blue].map((v) => Math.max(0, Math.min(255, v)) / 255);
  const max = Math.max(...channels);
  return [channels[0] / max, channels[1] / max, channels[2] / max];
}

const REGRADE = `precision mediump float; uniform sampler2D img; uniform vec2 res, sc; uniform vec3 m;
void main(){
  vec2 q = (gl_FragCoord.xy / res - 0.5) * sc + 0.5; q.y = 1.0 - q.y;
  vec3 lin = pow(texture2D(img, q).rgb, vec3(2.2)) * m;
  gl_FragColor = vec4(pow(clamp(lin, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

// the photograph is warm; treat it as lit at about 2600K
const REFERENCE = kelvinToRgb(2600);

/** One photograph, regraded live to the chosen colour temperature. */
export function createRegrade(canvas: HTMLCanvasElement, image: HTMLImageElement, initial: number) {
  const quad = createQuad(canvas, REGRADE, ["img", "res", "sc", "m"]);
  if (!quad) return null;
  const { gl, u } = quad;
  let kelvin = initial;
  let uploaded = false;

  function draw() {
    if (!image.complete || !image.naturalWidth) return;
    if (!uploaded) {
      quad!.texture(0, image);
      uploaded = true;
    }
    const { width, height } = quad!.fit();
    const scale = coverScale(width, height, image);
    const gain = kelvinToRgb(kelvin).map((v, i) => v / REFERENCE[i]);
    const luminance = 0.2126 * gain[0] + 0.7152 * gain[1] + 0.0722 * gain[2];
    gl.uniform1i(u.img, 0);
    gl.uniform2f(u.res, width, height);
    gl.uniform2f(u.sc, scale.x, scale.y);
    gl.uniform3f(u.m, gain[0] / luminance, gain[1] / luminance, gain[2] / luminance);
    quad!.draw();
  }
  // the browser may swap in a sharper file after a resize
  function onLoad() {
    uploaded = false;
    draw();
  }

  image.addEventListener("load", onLoad);
  const resized = new ResizeObserver(draw);
  resized.observe(canvas);

  return {
    setKelvin(next: number) {
      kelvin = next;
      draw();
    },
    destroy() {
      image.removeEventListener("load", onLoad);
      resized.disconnect();
      quad.destroy();
    },
  };
}
