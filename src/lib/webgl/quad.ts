const VERTEX = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";

/**
 * A canvas covered by one fragment shader. Returns null when WebGL is not available.
 *
 * `destroy` frees the GPU objects but keeps the context: Next.js hides visited pages instead of
 * unmounting them, so the same canvas can be set up again when the visitor returns.
 */
export function createQuad<Name extends string>(
  canvas: HTMLCanvasElement,
  fragment: string,
  names: readonly Name[],
) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;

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
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program), ...shaders.map((s) => gl.getShaderInfoLog(s)));
    return null;
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const u = Object.fromEntries(
    names.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Record<Name, WebGLUniformLocation | null>;

  const textures: WebGLTexture[] = [];

  return {
    gl,
    u,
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
    destroy() {
      textures.forEach((texture) => gl.deleteTexture(texture));
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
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
