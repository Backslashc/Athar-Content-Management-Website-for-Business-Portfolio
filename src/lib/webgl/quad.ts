const VERTEX = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";
const POSITION = 0; // attribute slot shared by every program

type Uniforms<Name extends string> = Record<Name, WebGLUniformLocation | null>;

/** Starts compiling a fragment shader that covers the whole target. */
function startProgram(gl: WebGLRenderingContext, fragment: string) {
  const program = gl.createProgram();
  const shaders = [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ].map(([type, source]) => {
    const shader = gl.createShader(type as number)!;
    gl.shaderSource(shader, source as string);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  gl.bindAttribLocation(program, POSITION, "p");
  gl.linkProgram(program);
  return { program, shaders };
}

/** Waits for the shader. Returns null, and logs why, if it failed. */
function finishProgram<Name extends string>(
  gl: WebGLRenderingContext,
  { program, shaders }: ReturnType<typeof startProgram>,
  names: readonly Name[],
) {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program), ...shaders.map((s) => gl.getShaderInfoLog(s)));
    return null;
  }
  shaders.forEach((shader) => gl.deleteShader(shader));
  const u = Object.fromEntries(
    names.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Uniforms<Name>;
  return { program, u };
}

/**
 * A canvas covered by one fragment shader. Returns null when WebGL is not available.
 *
 * `layerFragments` draw into textures instead, for detail that is costly to work out but does not
 * change from frame to frame. The first fills texture unit 0, the next unit 1, and so on.
 *
 * `destroy` frees the GPU objects but keeps the context: Next.js hides visited pages instead of
 * unmounting them, so the same canvas can be set up again when the visitor returns.
 */
export function createQuad<Name extends string>(
  canvas: HTMLCanvasElement,
  fragment: string,
  names: readonly Name[],
  layerFragments: readonly string[] = [],
) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;

  // all started before the first is waited for, so the browser can compile them side by side
  const programs = [fragment, ...layerFragments].map((source) => startProgram(gl, source));
  const finished = programs.map((started) => finishProgram(gl, started, names));
  if (!finished.every((program) => program !== null)) return null;
  const [main, ...layers] = finished;
  gl.useProgram(main.program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(POSITION);
  gl.vertexAttribPointer(POSITION, 2, gl.FLOAT, false, 0, 0);

  const textures: WebGLTexture[] = [];
  const framebuffer = layers.length ? gl.createFramebuffer() : null;

  return {
    gl,
    u: main.u,
    /** Matches the drawing buffer to the size on screen and returns it in device pixels. */
    fit(maxDpr = 2) {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const width = Math.max(2, Math.round(rect.width * dpr));
      const height = Math.max(2, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      return { width, height, dpr };
    },
    /** Uploads an image to a texture unit, replacing whatever that unit held. */
    texture(unit: number, source: TexImageSource | null) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      textures[unit] ??= gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
      if (source) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      } else {
        const white = new Uint8Array([255, 255, 255, 255]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, white);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    },
    draw() {
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    /** Draws layer `unit` into its texture, one texel per pixel. */
    drawLayer(unit: number, width: number, height: number, setUniforms: (u: Uniforms<Name>) => void) {
      const layer = layers[unit];
      gl.activeTexture(gl.TEXTURE0 + unit);
      textures[unit] ??= gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        textures[unit],
        0,
      );
      gl.viewport(0, 0, width, height);
      gl.useProgram(layer.program);
      setUniforms(layer.u);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.useProgram(main.program);
    },
    destroy() {
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteFramebuffer(framebuffer);
      programs.forEach(({ program }) => gl.deleteProgram(program));
      gl.deleteBuffer(buffer);
    },
  };
}

/** Loads a texture file. Storage on another domain must allow cross-origin reads (CORS). */
export function loadTexture(src: string, onLoad: (image: HTMLImageElement) => void) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.onload = () => onLoad(image);
  image.src = src;
  return () => {
    image.onload = null;
  };
}

/** Scale that makes a texture behave like `object-fit: cover`. */
export function coverScale(width: number, height: number, image: HTMLImageElement) {
  const ratio = width / height / (image.naturalWidth / image.naturalHeight);
  return ratio > 1 ? { x: 1, y: 1 / ratio } : { x: ratio, y: 1 };
}
