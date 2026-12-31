// The things that float in the 404 page: how each one looks in 3D and the shape it collides with. Everything is drawn
// here, without image files. The unit is the height of the digits; y goes up in the drawing and down in the physics.
import { BoxGeometry, BufferGeometry, CanvasTexture, Color, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Path, Shape, ShapeGeometry, SRGBColorSpace } from 'three';

type P = [number, number];
/** `solid`: convex pieces of the collision shape. `lean`: the angle it rests at. `depth`: how thick it is. */
export type Thing = { name: string; look: Group; solid: P[][]; lean: number; heavy?: number };
const NAVY = '#0b2b66', INK = '#07111F', CYAN = '#00BDE8', WHITE = '#F4F8FC', BLUE = '#2563EB';

const gloss = (color: string, more = {}) => new MeshPhysicalMaterial({ color, roughness: .32, metalness: 0, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1.05, ...more });

/** A closed line with round corners. */
function round<T extends Path>(path: T, points: P[], r: number): T {
  const n = points.length, toward = (a: P, b: P, d: number): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(d, l / 2) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  points.forEach((p, i) => {
    const from = toward(p, points[(i + n - 1) % n], r), to = toward(p, points[(i + 1) % n], r);
    if (i) path.lineTo(...from); else path.moveTo(...from);
    path.quadraticCurveTo(p[0], p[1], to[0], to[1]);
  });
  path.closePath(); return path;
}
const rect = (w: number, h: number): P[] => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
const plate = (w: number, h: number, r: number) => round(new Shape(), rect(w, h), r);
/** Gives thickness to a drawing, with soft edges, centred in depth. */
function solidify(shape: Shape | Shape[], depth: number, bevel: number, curves = 10): BufferGeometry {
  const g = new ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments: curves });
  g.translate(0, 0, -(depth - bevel * 2) / 2); return g;
}
/** A drawing on the front of a thing. */
function sticker(w: number, h: number, r: number, z: number, paint: (c: CanvasRenderingContext2D, w: number, h: number) => void, shine = .35) {
  const px = 420, canvas = document.createElement('canvas'); canvas.width = Math.round(px * Math.max(w, .4)); canvas.height = Math.round(canvas.width * h / w);
  const c = canvas.getContext('2d')!; paint(c, canvas.width, canvas.height);
  const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
  const g = new ShapeGeometry(plate(w, h, r)), at = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / w + .5, at.getY(i) / h + .5);
  const m = new Mesh(g, new MeshPhysicalMaterial({ map, transparent: true, roughness: shine, clearcoat: .8, clearcoatRoughness: .2, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.z = z; return m;
}
const font = (size: number) => `700 ${size}px "SD Sans",system-ui,sans-serif`;
const group = (...parts: Mesh[]) => { const g = new Group(); parts.forEach(p => { p.castShadow = true; g.add(p); }); return g; };

function four(name: string, lean: number): Thing {
  const at = (p: P[]): P[] => p.map(([x, y]) => [(x - 39) / 100, (y - 50) / 100]);
  const shape = round(new Shape(), at([[42, 0], [65, 0], [65, 18], [78, 18], [78, 39], [65, 39], [65, 100], [38, 100], [0, 40], [0, 18], [42, 18]]), .035);
  shape.holes.push(round(new Path(), at([[23, 39], [42, 39], [42, 69]]), .02));
  return { name, lean, heavy: 1.2, look: group(new Mesh(solidify(shape, .3, .045), gloss(WHITE))), solid: [at([[0, 18], [78, 18], [78, 39], [0, 40]]), at([[0, 40], [65, 39], [65, 100], [38, 100]]), at([[42, 0], [65, 0], [65, 20], [42, 20]])] };
}
function zero(): Thing {
  const oval = <T extends Path>(path: T, w: number, h: number) => { const n = 3; for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), x = Math.sign(c) * Math.abs(c) ** (2 / n) * w, y = Math.sign(s) * Math.abs(s) ** (2 / n) * h; if (i) path.lineTo(x, y); else path.moveTo(x, y); } return path; };
  const shape = oval(new Shape(), .38, .5); shape.holes.push(oval(new Path(), .16, .275));
  const edge: P[] = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** .72 * .38, Math.sign(s) * Math.abs(s) ** .72 * .5]; });
  return { name: 'zero', lean: 0, heavy: 1.2, look: group(new Mesh(solidify(shape, .3, .045), gloss(CYAN, { roughness: .22 }))), solid: [edge] };
}
function key(name: string, label: string, color: string, ink: string, w: number, lean: number): Thing {
  // Wider at the base than at the top, like the keys of a keyboard.
  const g = solidify(plate(w, .44, .07), .26, .05), at = g.attributes.position, back = -.13;
  for (let i = 0; i < at.count; i++) { const t = (at.getZ(i) - back) / .26, k = 1 - .2 * t * .44 / w, l = 1 - .2 * t; at.setXY(i, at.getX(i) * k, at.getY(i) * l + .012 * t); }
  g.computeVertexNormals();
  const face = sticker(w - .16, .28, .045, .134, (c, W, H) => { c.fillStyle = ink; c.font = font(H * (label.length > 3 ? .62 : .74)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, W / 2, H * .54); });
  face.position.y = .012;
  return { name, lean, look: group(new Mesh(g, gloss(color, { roughness: .42 })), face), solid: [rect(w, .44)] };
}
function browser(): Thing {
  const w = 1, h = .7, front = sticker(w - .05, h - .05, .05, .056, (c, W, H) => {
    const box = (x: number, y: number, a: number, b: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.roundRect(x * W, y * H, a * W, b * H, r * W); c.fill(); };
    c.fillStyle = '#0c1a30'; c.fillRect(0, 0, W, H); c.fillStyle = '#16294a'; c.fillRect(0, 0, W, H * .17);
    ['#FF6B6B', '#FFD166', '#3DDC97'].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.arc(W * (.06 + i * .055), H * .085, W * .017, 0, 7); c.fill(); });
    box(.26, .04, .66, .09, .03, '#0a1526'); c.fillStyle = '#8fb0d6'; c.font = font(H * .06); c.textBaseline = 'middle'; c.fillText('sdtechsystems.dev/?', W * .29, H * .088);
    // A page that did not load: a face, with what was left of the text.
    c.strokeStyle = CYAN; c.lineWidth = W * .022; c.lineCap = 'round';
    c.beginPath(); c.moveTo(W * .19, H * .4); c.lineTo(W * .19, H * .49); c.moveTo(W * .33, H * .4); c.lineTo(W * .33, H * .49); c.stroke();
    c.beginPath(); c.arc(W * .26, H * .76, W * .075, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    box(.5, .34, .4, .07, .012, '#2b4a7a'); box(.5, .48, .3, .05, .012, '#1d355b'); box(.5, .58, .36, .05, .012, '#1d355b'); box(.5, .7, .2, .1, .03, CYAN);
  });
  return { name: 'browser', lean: -.12, look: group(new Mesh(solidify(plate(w, h, .07), .11, .025), gloss('#1b3358', { metalness: .3 })), front), solid: [rect(w, h)] };
}
function chip(): Thing {
  const s = .5, look = group(new Mesh(solidify(plate(s, s, .035), .13, .02), gloss('#101a2b', { roughness: .5, clearcoat: .35 })), sticker(s - .08, s - .08, .02, .066, (c, W, H) => {
    c.strokeStyle = '#2f4d78'; c.lineWidth = W * .018; c.strokeRect(W * .08, H * .08, W * .84, H * .84);
    c.fillStyle = WHITE; c.font = font(H * .3); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SD', W * .4, H * .5); c.fillStyle = CYAN; c.fillText('>', W * .73, H * .5);
    c.beginPath(); c.arc(W * .18, H * .2, W * .035, 0, 7); c.fill();
  }, .5));
  const legs = new InstancedMesh(new BoxGeometry(.05, .09, .035), new MeshStandardMaterial({ color: '#E8B64C', metalness: .95, roughness: .25 }), 20), m = new Matrix4(), turn = new Matrix4();
  for (let side = 0; side < 4; side++) for (let i = 0; i < 5; i++) { m.makeTranslation((i - 2) * .088, s / 2 + .025, -.02); turn.makeRotationZ(side * Math.PI / 2); legs.setMatrixAt(side * 5 + i, m.premultiply(turn)); }
  legs.castShadow = true; look.add(legs);
  return { name: 'chip', lean: .2, look, solid: [rect(s + .12, s + .12)] };
}
function cursor(): Thing {
  const at = (p: P[], k = 1): P[] => p.map(([x, y]) => [(x - 17) / 100 * k, (y - 29) / 100 * k]);
  const arrow: P[] = [[0, 58], [0, 6], [12, 17], [20, 0], [30, 4], [22, 21], [38, 22]], back = new Mesh(solidify(round(new Shape(), at(arrow, 1.14), .02), .11, .02), gloss(NAVY)), front = new Mesh(solidify(round(new Shape(), at(arrow), .015), .15, .02), gloss(WHITE));
  return { name: 'cursor', lean: .1, look: group(back, front), solid: [at([[-2, 62], [-2, 3], [20, 0], [32, 4], [42, 22]])] };
}
function progress(): Thing {
  const w = 1.02, h = .25;
  return { name: 'progress', lean: .07, look: group(new Mesh(solidify(plate(w, h, .12), .16, .03), gloss('#13294f')), sticker(w - .07, h - .07, .088, .081, (c, W, H) => {
    c.fillStyle = '#07111F'; c.fillRect(0, 0, W, H);
    const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, BLUE); g.addColorStop(1, CYAN); c.fillStyle = g; c.beginPath(); c.roundRect(H * .16, H * .16, W * .9, H * .68, H * .34); c.fill();
    c.fillStyle = '#04111f'; c.font = font(H * .5); c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('99 %', W * .87, H * .53);
  })), solid: [[[-.51, -.05], [-.44, -.125], [.44, -.125], [.51, -.05], [.51, .05], [.44, .125], [-.44, .125], [-.51, .05]]] };
}
function semicolon(): Thing {
  const dot = new Shape(); dot.absarc(.0, .13, .082, 0, Math.PI * 2);
  const tail = round(new Shape(), [[-.075, -.03], [.08, -.03], [.08, -.13], [-.01, -.27], [-.09, -.27], [-.045, -.15], [-.075, -.13]], .03);
  return { name: 'semicolon', lean: -.15, look: group(new Mesh(solidify([dot, tail], .17, .03), gloss(CYAN, { roughness: .22 }))), solid: [[[-.095, .215], [.095, .215], [.095, -.13], [0, -.28], [-.095, -.28]]] };
}
function pixel(i: number): Thing {
  const s = .13, color = [CYAN, WHITE, BLUE, CYAN, '#12408f'][i % 5];
  return { name: `pixel${i}`, lean: 0, look: group(new Mesh(solidify(plate(s, s, .02), s, .018, 4), gloss(color, i % 5 ? {} : { emissive: new Color(CYAN), emissiveIntensity: .25 }))), solid: [rect(s, s)] };
}
export function things(pixels: number): Thing[] {
  return [four('four', .0), zero(), four('last', .0), browser(), chip(), cursor(), key('esc', 'Esc', WHITE, INK, .52, .16), key('siru', '>_', CYAN, INK, .44, -.14), key('what', '?', NAVY, WHITE, .44, .18), progress(), semicolon(), ...Array.from({ length: pixels }, (_, i) => pixel(i))];
}
