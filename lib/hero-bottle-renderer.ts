import type { HeroFrame } from "./hero-frame-sequence";

type Renderer = {
  draw: (frame: HeroFrame, x: number, y: number, width: number, height: number) => void;
  dispose: () => void;
};

// The black-matted Blender footage stores premultiplied light in RGB. Its red
// channel is the glass coverage. Restore that alpha in the drawing buffer so
// the browser composites each pose as a normal transparent canvas.
const vertex = `attribute vec2 corner;
uniform vec4 destination;
uniform vec4 crop;
varying vec2 uv;
void main() {
  gl_Position = vec4(destination.xy + corner * destination.zw, 0.0, 1.0);
  uv = crop.xy + corner * crop.zw;
}`;
const fragment = `precision highp float;
varying vec2 uv;
uniform sampler2D artwork;
uniform float motion;
void main() {
  vec4 pixel = texture2D(artwork, uv);
  gl_FragColor = vec4(pixel.rgb, mix(pixel.a, pixel.r, motion));
}`;

function canvasRenderer(canvas: HTMLCanvasElement): Renderer | null {
  const ctx = canvas.getContext("2d", { alpha: true, willReadFrequently: true });
  if (!ctx) return null;
  return {
    draw(frame, x, y, width, height) {
      const { crop, image } = frame;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, x, y, width, height);
      if (frame.source === "lossless") return;
      const left = Math.floor(x), top = Math.floor(y);
      const pixels = ctx.getImageData(left, top, Math.ceil(x + width) - left, Math.ceil(y + height) - top);
      const data = pixels.data;
      // ImageData exposes straight colour, including coverage at the crop edge.
      for (let i = 0; i < data.length; i += 4) {
        const red = data[i];
        data[i + 3] *= red / 255;
        if (!red) continue;
        data[i] = 255;
        data[i + 1] *= 255 / red;
        data[i + 2] *= 255 / red;
      }
      ctx.putImageData(pixels, left, top);
    },
    dispose() {},
  };
}

export function createHeroRenderer(canvas: HTMLCanvasElement): Renderer | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return canvasRenderer(canvas);
  if (gl.isContextLost()) return null;
  const program = gl.createProgram();
  const corners = gl.createBuffer();
  const texture = gl.createTexture();
  const dispose = () => { gl.deleteTexture(texture); gl.deleteBuffer(corners); gl.deleteProgram(program); };
  if (!program || !corners || !texture) { dispose(); return null; }
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { dispose(); return null; }
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return null; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const destination = gl.getUniformLocation(program, "destination");
  const crop = gl.getUniformLocation(program, "crop");
  const motion = gl.getUniformLocation(program, "motion");
  let lastSheet: ImageBitmap | undefined;
  return {
    draw(frame, x, y, width, height) {
      const image = frame.image;
      const iw = "videoWidth" in image ? image.videoWidth : "displayWidth" in image ? image.displayWidth : image.width;
      const ih = "videoHeight" in image ? image.videoHeight : "displayHeight" in image ? image.displayHeight : image.height;
      if (image !== lastSheet) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        lastSheet = image instanceof ImageBitmap ? image : undefined;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(destination, 2 * x / canvas.width - 1, 1 - 2 * y / canvas.height, 2 * width / canvas.width, -2 * height / canvas.height);
      const pose = frame.crop;
      gl.uniform4f(crop, pose.x / iw, pose.y / ih, pose.width / iw, pose.height / ih);
      gl.uniform1f(motion, frame.source === "lossless" ? 0 : 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose,
  };
}
