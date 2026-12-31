// Turns a product live on a <canvas>, at the refresh rate of the screen and at any angle, from still
// photos: no in-between pictures, so nothing ghosts or jumps.
// - Cup: it is round, so its outline never changes. What turns is the inside of the photo (moved along
//   the curve of the glass) and the sticker, wrapped around the glass.
// - Bag: a small 3D shape measured from the photos, with each face of the real bag on it.

type Turn = { load(photo: HTMLImageElement): Promise<boolean>; draw(yaw: number, pitch?: number): void };

const CUP_VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

// Everything is measured on the photo (880 x 1325), in fractions of its width and height.
const CUP_FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D photo, seal; uniform float yaw; uniform vec2 sealAt, sealR;
float halfWidth(float y){                                 // half the width of the cup at height y
  float dome = .288 * sqrt(max(0., 1. - pow(clamp((.345 - y) / .135, 0., 1.), 2.)));
  float body = mix(.268, .190, clamp((y - .395) / .565, 0., 1.));
  return mix(dome, body, smoothstep(.33, .42, y));
}
void main(){
  float r = halfWidth(uv.y), q = (uv.x - .5085) / max(r, .001), s = sin(yaw);
  vec2 at = uv;
  if (abs(q) < 1.) {
    float bell = 1. - q * q;
    float hold = smoothstep(.365, .45, uv.y) * (1. - smoothstep(.93, .965, uv.y));
    at.x -= r * .62 * s * bell * mix(1., bell, .35) * hold;
  }
  color = texture(photo, at);
  // Pixel size taken from uv, not from the wrapped position, which jumps at the edge of the glass.
  vec2 dx = dFdx(uv) / sealR, dy = dFdy(uv) / sealR; float px = max(length(dx), length(dy)) * 1.3;
  float R = halfWidth(sealAt.y), qs = (uv.x - sealAt.x) / R;
  if (abs(qs) < 1.) {
    float phi = asin(qs), wide = asin(sealR.x / R);
    vec2 d = vec2((phi - yaw) / wide, (uv.y - sealAt.y - .006 * (cos(phi) - 1.)) / sealR.y);
    float l = length(d);
    float shade = 1. - smoothstep(.98, 1.07, l);            // soft contact shadow on the glass
    color.rgb *= 1. - .35 * shade * color.a;
    float ink = 1. - smoothstep(1. - px, 1. + px * .5, l);
    vec3 paper = vec3(.93, .915, .885) * mix(1.03, .97, uv.y * 2. - .7) * (1. - .42 * pow(abs(qs), 3.)) * (1. - .05 * smoothstep(.93, 1., l));
    vec3 print = textureGrad(seal, d * .5 + .5, dx * .5, dy * .5).rgb;
    color = mix(color, vec4(paper * print, 1.), ink);
  }
}`;

const BAG_VERT = `#version 300 es
in vec3 p; in vec3 n; in vec2 t; out vec2 uv; out vec3 nor; out vec3 pos;
uniform vec2 turn; uniform float focal; uniform vec4 frame;  // frame: centre x, centre y, half width, half height
void main(){
  float c = cos(turn.x), s = sin(turn.x), a = cos(turn.y), b = sin(turn.y);
  vec3 v = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); v = vec3(v.x, v.y * a - v.z * b, v.y * b + v.z * a);
  vec3 m = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c);
  uv = t; nor = m; pos = v;
  float w = (focal - v.z) / focal;
  gl_Position = vec4((v.x - frame.x) / frame.z, (v.y - frame.y) / frame.w, -v.z * .5 * w, w);
}`;

const BAG_FRAG = `#version 300 es
precision highp float;
in vec2 uv; in vec3 nor; in vec3 pos; out vec4 color;
uniform sampler2D photo;
void main(){
  vec4 c = texture(photo, uv);
  if (c.a < .5) discard;
  vec3 n = normalize(nor), light = normalize(vec3(-.45, .35, .82));
  float lit = .74 + .36 * max(0., dot(n, light));
  float shine = pow(max(0., dot(n, normalize(light + vec3(0., 0., 1.)))), 26.) * .10;   // satin sweep as it turns
  color = vec4(c.rgb / c.a * lit + shine, 1.);
}`;

// Width and depth of the bag from top to bottom, and the focal length, as fractions of its height.
const BAG_W = [.510, .504, .499, .494, .491, .488, .485, .484, .483, .483, .482, .482, .482, .482, .483, .484, .486, .488, .491, .495, .498, .502, .506, .510];
const BAG_D = [.049, .071, .096, .123, .154, .187, .219, .249, .276, .300, .319, .335, .348, .358, .367, .373, .379, .383, .387, .390, .392, .394, .396, .397];
const BAG_F = 3.142;

function program(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  return prog;
}

function texture(gl: WebGL2RenderingContext, unit: number, image: TexImageSource) {
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fine = gl.getExtension('EXT_texture_filter_anisotropic');
  if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return tex;
}

const pictures = new Map<string, Promise<HTMLImageElement | null>>();
export function picture(url: string) {
  if (!pictures.has(url)) pictures.set(url, (async () => {
    const im = new Image(); im.src = url;
    try { await im.decode(); return im; } catch { pictures.delete(url); return null; }
  })());
  return pictures.get(url)!;
}

// Pixels drawn per CSS pixel, at most. The page lowers it on phones that cannot keep up.
let detail = 2;
const fits: (() => void)[] = [];
export function setDetail(n: number) { detail = n; fits.forEach(fit => fit()); }

// Shared by both products: keeps the canvas at the size it is shown and swaps the photo.
function stage(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, paint: (yaw: number, pitch: number) => void): Turn {
  let asked: HTMLImageElement | null = null, tex: WebGLTexture | null = null, lost = false, box = { w: 0, h: 0 }, shown = '';
  canvas.addEventListener('webglcontextlost', () => { lost = true; canvas.closest('.has-turn')?.classList.remove('has-turn'); });
  let size = { width: 0, height: 0 };
  const fit = () => { const dpr = Math.min(devicePixelRatio || 1, detail); box = { w: Math.round(size.width * dpr), h: Math.round(size.height * dpr) }; };
  fits.push(fit);
  new ResizeObserver(([entry]) => { size = entry.contentRect; fit(); }).observe(canvas);
  return {
    async load(photo) {
      // Decoded off the main thread, so changing product does not freeze the turn.
      asked = photo;
      const ready = await createImageBitmap(photo, { premultiplyAlpha: 'premultiply' }).catch(() => photo);
      if (asked !== photo || lost) return false;
      const old = tex;
      tex = texture(gl, 0, ready); shown = '';
      if (old) gl.deleteTexture(old);
      if (ready !== photo) (ready as ImageBitmap).close();
      return true;
    },
    draw(yaw, pitch = 0) {
      if (!tex || lost || !box.w) return;
      // The same picture is not drawn again: while the page scrolls, that leaves the phone free for the scroll.
      const next = `${yaw.toFixed(2)} ${pitch.toFixed(2)} ${box.w} ${box.h}`;
      if (next === shown) return;
      shown = next;
      if (canvas.width !== box.w || canvas.height !== box.h) { canvas.width = box.w; canvas.height = box.h; }
      gl.viewport(0, 0, box.w, box.h);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      paint(yaw * Math.PI / 180, pitch * Math.PI / 180);
    },
  };
}

const options = { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' } as const;

export async function cupTurn(canvas: HTMLCanvasElement, sealUrl: string): Promise<Turn | null> {
  const seal = await picture(sealUrl), gl = seal && canvas.getContext('webgl2', { ...options, antialias: false, depth: false });  // it only fills a rectangle
  const prog = gl && program(gl, CUP_VERT, CUP_FRAG);
  if (!seal || !gl || !prog) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, 'p'), yawAt = gl.getUniformLocation(prog, 'yaw');
  gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  texture(gl, 1, seal);
  gl.uniform1i(gl.getUniformLocation(prog, 'photo'), 0); gl.uniform1i(gl.getUniformLocation(prog, 'seal'), 1);
  gl.uniform2f(gl.getUniformLocation(prog, 'sealAt'), .508, .5802); gl.uniform2f(gl.getUniformLocation(prog, 'sealR'), .1597, .1094);
  return stage(canvas, gl, yaw => { gl.uniform1f(yawAt, yaw); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
}

export function bagTurn(canvas: HTMLCanvasElement): Turn | null {
  const gl = canvas.getContext('webgl2', options), prog = gl && program(gl, BAG_VERT, BAG_FRAG);
  if (!gl || !prog) return null;
  const rows = BAG_W.length, cols = 10, data: number[] = [], index: number[] = [];
  // Faces of the photo sheet, left to right: left side, front, right side.
  const faces = [[2, 202], [202, 822], [822, 1022]].map(([a, b]) => [(a + .8) / 1024, (b - .8) / 1024]);
  faces.forEach(([u0, u1], face) => {
    const start = data.length / 8;
    for (let i = 0; i < rows; i++) for (let j = 0; j <= cols; j++) {
      const v = i / (rows - 1), u = j / cols, w = BAG_W[i] / 2, d = BAG_D[i] / 2;
      const full = Math.sin(Math.PI * Math.min(1, Math.max(0, (v - .12) / .88))), arc = 1 - (2 * u - 1) ** 2;
      const x = face === 1 ? (2 * u - 1) * w : (face ? 1 : -1) * (w - .035 * full * (1 - Math.abs(2 * u - 1)));
      const z = face === 1 ? d + .022 * full * arc : (face ? 1 - 2 * u : 2 * u - 1) * d;
      const n = face === 1 ? [(2 * u - 1) * .3, .12 - v * .1, 1] : [face ? 1 : -1, 0, (z / (d + .01)) * .25];
      data.push(x, .5 - v, z, ...n, u0 + (u1 - u0) * u, v);
      if (i < rows - 1 && j < cols) { const k = start + i * (cols + 1) + j; index.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1); }
    }
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  ([['p', 3, 0], ['n', 3, 12], ['t', 2, 24]] as const).forEach(([name, size, offset]) => {
    const at = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 32, offset);
  });
  gl.enable(gl.DEPTH_TEST);
  const turnAt = gl.getUniformLocation(prog, 'turn');
  gl.uniform1f(gl.getUniformLocation(prog, 'focal'), BAG_F);
  // The bag takes 78% of the height of its 4:5 photo, standing where it stands there.
  gl.uniform4f(gl.getUniformLocation(prog, 'frame'), 0, -.012, .8 * .638, .638);
  return stage(canvas, gl, (yaw, pitch) => { gl.uniform2f(turnAt, yaw, pitch); gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0); });
}
