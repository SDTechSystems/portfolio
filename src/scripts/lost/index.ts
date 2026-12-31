// 404 page: things without gravity. They float in their place and can be dragged and thrown. Shaking the phone (or the
// window, or the button) brings gravity back for a moment: everything falls and crashes, the words of the title too.
// When it is calm again, everything floats back. Without WebGL or JavaScript the page is the plain text with its links.
import { Group } from 'three';
import Matter from 'matter-js';
import { createStage, REST } from './stage';
import { things, type Thing } from './things';

const { Bodies, Body, Composite, Constraint, Engine, Events, Query, Vertices } = Matter;
type Toy = { thing: Thing; body: any; turn: Group; tilt: Group; off: { x: number; y: number }; home: { x: number; y: number }; free: number; held: number; stuck: number; seed: number; z: number; vz: number; px: number; py: number; pvx: number; pvy: number };
type Word = { el: HTMLElement; home: { x: number; y: number }; w: number; h: number; body: any; loose: boolean; held: number; x: number; y: number; a: number };
type Grab = { spring: any; toy?: Toy; word?: Word };
const STEP = 1000 / 120, WALL = 500, clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v)), wrap = (a: number) => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;

export async function start(canvas: HTMLCanvasElement, text: HTMLElement, words: HTMLElement[]) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-motion');
  await Promise.race([document.fonts.load('700 60px "SD Sans"', 'Esc>_?SD99%'), new Promise(done => setTimeout(done, 1500))]);
  const stage = createStage(canvas), engine = Engine.create({ positionIterations: 8, velocityIterations: 6 }); engine.gravity.scale = 0;
  let W = innerWidth, H = innerHeight, unit = 100, now = 0, wake = 0, lastShake = -9, walls: any[] = [], started = false;
  const down = { x: 0, y: 1 }, jolt = { x: 0, y: 0 }, eye = { x: 0, y: 0, tx: 0, ty: 0 };
  const toys: Toy[] = things(innerWidth < 760 ? 7 : 14).map((thing, i) => {
    const turn = new Group(), tilt = new Group(); turn.add(thing.look); tilt.add(turn); stage.content.add(tilt);
    return { thing, body: null, turn, tilt, off: { x: 0, y: 0 }, home: { x: 0, y: 0 }, free: 0, held: 0, stuck: 0, seed: i * 1.7 + 1, z: REST, vz: 0, px: 0, py: 0, pvx: 0, pvy: 0 };
  });
  const signs: Word[] = words.map(el => ({ el, home: { x: 0, y: 0 }, w: 0, h: 0, body: null, loose: false, held: 0, x: 0, y: 0, a: 0 }));

  // ---- Where everything rests: under the text on phones, beside it when they lie down, and all around on wide screens.
  function layout() {
    const old = { W, H }; W = innerWidth; H = innerHeight;
    signs.forEach(s => { if (!s.loose) s.el.style.transform = ''; });
    const under = text.getBoundingClientRect().bottom + scrollY + 14, lying = W >= 600 && H < 480, wide = W >= 760 && !lying, room = lying ? H - 74 : Math.max(H - under, H * .36), top = H - room, left = lying ? W * .5 : 0, across = W - left;
    unit = wide ? Math.min(W * .19, room * .6, 300) : Math.min(across * .3, room * (lying ? .4 : .36));
    // With large text the page is longer than the screen, and the finger has to be able to scroll.
    // Without room for the things, they stay behind the text, dim.
    canvas.classList.toggle('is-behind', !lying && H - under < H * .3);
    canvas.style.touchAction = document.documentElement.scrollHeight > H + 4 ? 'pan-y pinch-zoom' : '';
    const at: Record<string, [number, number]> = wide
      ? { browser: [.13, .33], esc: [.075, .62], cursor: [.2, .6], progress: [.125, .85], chip: [.875, .33], siru: [.935, .6], what: [.81, .58], semicolon: [.87, .84] }
      : { browser: [.22, .13], cursor: [.53, .13], chip: [.83, .15], esc: [.15, .8], progress: [.5, .89], siru: [.85, .8], semicolon: [.35, .76], what: [.66, .76] };
    toys.forEach((t, i) => {
      const { name } = t.thing, digit = ['four', 'zero', 'last'].indexOf(name);
      if (digit >= 0) t.home = { x: left + across / 2 + (digit - 1) * unit * (wide ? 1 : .97), y: top + room * (wide ? .48 : .45) };
      else if (at[name]) t.home = { x: left + at[name][0] * across, y: wide ? at[name][1] * H : top + at[name][1] * room };
      else { const k = i - 11, a = (k * .618 + .1) % 1; t.home = wide ? { x: (k % 2 ? .02 + a * .24 : .98 - a * .24) * W, y: (.16 + ((k * .37) % 1) * .78) * H } : { x: left + (.05 + a * .9) * across, y: top + room * [.03, .27, .28, .66, .69, .97, .95][k % 7] }; }
      const before = t.body, parts = t.thing.solid.map(piece => { const v = piece.map(([x, y]) => ({ x: x * unit, y: -y * unit })), c = Vertices.centre(Vertices.clockwiseSort(v)); return Bodies.fromVertices(c.x, c.y, [v]); });
      const look = { restitution: .62, friction: .12, frictionStatic: .3, frictionAir: .014, slop: .4 }, body = parts.length > 1 ? Body.create({ parts, ...look }) : Object.assign(parts[0], look);
      Body.setDensity(body, .001 * (t.thing.heavy ?? 1)); t.off = { x: -body.position.x, y: -body.position.y };
      if (before) { Body.setAngle(body, before.angle); Body.setPosition(body, { x: before.position.x / old.W * W, y: before.position.y / old.H * H }); Composite.remove(engine.world, before); }
      else if (calm) { Body.setAngle(body, t.thing.lean); Body.setPosition(body, t.home); }
      // They come in falling: it tells what the page is about.
      else { Body.setAngle(body, (Math.random() - .5) * 2.4); Body.setPosition(body, { x: t.home.x + (Math.random() - .5) * 40, y: t.home.y - H * (.95 + .25 * Math.random()) }); }
      body.plugin = { toy: t }; t.body = body; Composite.add(engine.world, body);
      t.turn.scale.setScalar(1); t.thing.look.scale.setScalar(unit / 100); t.thing.look.position.set(t.off.x / 100, -t.off.y / 100, 0);
    });
    grabs.clear(); Composite.allConstraints(engine.world).forEach((c: any) => Composite.remove(engine.world, c));
    signs.forEach(s => { if (s.loose) return; const r = s.el.getBoundingClientRect(); s.home = { x: r.x + r.width / 2, y: r.y + r.height / 2 }; s.w = r.width; s.h = r.height * .72; });
    fence(); stage.size(W, H);
  }
  function fence() {
    walls.forEach(w => Composite.remove(engine.world, w)); const o = { isStatic: true, collisionFilter: { category: 2, mask: -1, group: 0 }, restitution: .5, friction: .1 }, m = 3, high = started ? WALL : 1, s = WALL * 2;
    walls = [Bodies.rectangle(W / 2, H + WALL / 2 - m, W + s, WALL, o), Bodies.rectangle(-WALL / 2 + m, H / 2 - H, WALL, H * 3 + s, o), Bodies.rectangle(W + WALL / 2 - m, H / 2 - H, WALL, H * 3 + s, o)];
    if (started) walls.push(Bodies.rectangle(W / 2, -high / 2 + m, W + s, high, o));
    Composite.add(engine.world, walls);
  }

  // ---- Grab, drag and throw, with several fingers too.
  const grabs = new Map<number, Grab>();
  const near = (x: number, y: number) => {
    const bodies = toys.map(t => t.body), direct = Query.point(bodies, { x, y })[0]; if (direct) return direct.plugin.toy as Toy;
    // Small things are hard to catch with a finger.
    return toys.map(t => ({ t, d: Math.hypot(t.body.position.x - x, t.body.position.y - y) })).filter(({ d }) => d < 30).sort((a, b) => a.d - b.d)[0]?.t;
  };
  const hold = (e: PointerEvent, body: any, who: Partial<Grab>) => {
    const dx = e.clientX - body.position.x, dy = e.clientY - body.position.y;
    const spring = Constraint.create({ pointA: { x: e.clientX, y: e.clientY }, bodyB: body, pointB: { x: dx, y: dy }, length: 0, stiffness: .07, damping: .09 });
    Composite.add(engine.world, spring); grabs.set(e.pointerId, { spring, ...who }); (who.toy ?? who.word)!.held++; document.body.classList.add('is-holding');
  };
  canvas.addEventListener('pointerdown', e => { const toy = near(e.clientX, e.clientY); if (!toy || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault(); canvas.setPointerCapture(e.pointerId); hold(e, toy.body, { toy }); });
  if (!calm) signs.forEach(s => s.el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; e.preventDefault(); s.el.setPointerCapture(e.pointerId); loosen(s); hold(e, s.body, { word: s }); }));
  addEventListener('pointermove', e => {
    const g = grabs.get(e.pointerId); if (g) g.spring.pointA = { x: clamp(e.clientX - W / 2, W / 2) + W / 2, y: clamp(e.clientY - H / 2, H / 2) + H / 2 };
    else if (e.pointerType === 'mouse' && e.target === canvas) canvas.style.cursor = near(e.clientX, e.clientY) ? 'grab' : '';
    if (e.pointerType === 'mouse' && !calm) { eye.tx = (e.clientX / W - .5) * 2; eye.ty = -(e.clientY / H - .5) * 2; }
  });
  const drop = (e: PointerEvent) => {
    const g = grabs.get(e.pointerId); if (!g) return; grabs.delete(e.pointerId); Composite.remove(engine.world, g.spring);
    const who = (g.toy ?? g.word)!; who.held--; if (g.toy) g.toy.free = now + 2.6; else lastShake = Math.max(lastShake, now - .2);
    if (!grabs.size) document.body.classList.remove('is-holding');
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  // ---- The words of the title let go when the shake is strong, and come back to be read.
  function loosen(s: Word) {
    if (s.loose) return; s.loose = true;
    s.body = Bodies.rectangle(s.home.x + s.x, s.home.y + s.y, s.w, s.h, { chamfer: { radius: 6 }, restitution: .5, friction: .2, frictionAir: .012, density: .0007, angle: s.a }); s.body.plugin = { word: s }; Composite.add(engine.world, s.body);
  }
  function shake(power: number) { if (calm) return; wake = 1; lastShake = now; if (power > 1) signs.forEach(loosen); }

  // ---- Sensors. What is inside moves against the phone, as in a real box.
  const turned = (x: number, y: number) => { const a = (screen.orientation?.angle ?? 0) * Math.PI / 180; return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) }; };
  let before = { x: 0, y: 0 }, steady: { x: number; y: number } | undefined, strong = 0;
  let felt = false;
  const move = (e: DeviceMotionEvent) => {
      let x = e.acceleration?.x ?? null, y = e.acceleration?.y ?? null;
      // Phones without a gyroscope only give the total: the change is the movement.
      if (x === null || y === null) { const t = e.accelerationIncludingGravity; if (!t || t.x === null || t.y === null) return; x = t.x - before.x; y = t.y! - before.y; before = { x: before.x + x * .2, y: before.y + y * .2 }; }
      const a = turned(x, y), power = Math.hypot(a.x, a.y); if (power < 1) return;
      jolt.x = clamp(-a.x * 420, 12000); jolt.y = clamp(a.y * 420, 12000);
      if (power > 8) { strong = power > 13 ? strong + 1 : strong; shake(strong > 2 ? 2 : 1); }
  };
  const lean = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return; felt = true; const b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180, d = turned(Math.cos(b) * Math.sin(g), -Math.sin(b));
      down.x = d.x; down.y = -d.y; steady ??= { ...down }; steady.x += (down.x - steady.x) * .01; steady.y += (down.y - steady.y) * .01;
      eye.tx = clamp((down.x - steady.x) * 4, 1); eye.ty = clamp((down.y - steady.y) * 4, 1);
  };
  const sense = () => { removeEventListener('devicemotion', move); removeEventListener('deviceorientation', lean); addEventListener('devicemotion', move); addEventListener('deviceorientation', lean); };
  const ask = (window.DeviceMotionEvent as any)?.requestPermission as undefined | (() => Promise<string>); let asked = false;
  if (!calm) sense();

  // ---- Crashes: light on the walls, sparks, and a tap in the hand.
  let tap = 0;
  Events.on(engine, 'collisionStart', ({ pairs }: any) => pairs.forEach((p: any) => {
    const a = p.bodyA.parent, b = p.bodyB.parent, v = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y) * (a.isStatic || b.isStatic ? 1 : .8), c = p.collision.supports[0]; if (v < 3.4 || !c || !started && now < .1) return;
    const x = (clamp(c.x - W / 2, W / 2)) / 100, y = -clamp(c.y - H / 2, H / 2) / 100, power = Math.min(1, v / 24); if (calm) return;
    if (v > 6) stage.spark(x, y, power); if ((a.isStatic || b.isStatic) && v > 5) stage.hit(x, y);
    [a, b].forEach(o => { const t = o.plugin?.toy as Toy | undefined; if (t) { t.pvx += (Math.random() - .5) * power * 9; t.pvy += (Math.random() - .5) * power * 9; } });
    if (v > 9 && now - tap > .09 && (navigator as any).userActivation?.hasBeenActive) { tap = now; navigator.vibrate?.(Math.round(6 + power * 16)); }
  }));

  const push = (b: any, x: number, y: number) => { b.force.x += b.mass * x * 1e-6; b.force.y += b.mass * y * 1e-6; };
  function step() {
    const dt = STEP / 1000; now += dt;
    if (!started && now > 1.5 && toys.every(t => t.body.bounds.min.y > 4)) { started = true; fence(); } else if (!started && now > 4) { started = true; fence(); }
    if (now - lastShake > 1.3) { wake = Math.max(0, wake - dt / .9); if (!wake) strong = 0; }
    const pull = (started ? 0 : 1) * 1900 + wake * 2300;
    for (const t of toys) {
      const b = t.body; push(b, (started ? down.x : 0) * pull + jolt.x, (started ? down.y : 1) * pull + jolt.y);
      if (!t.held && started && pull < 400) {
        // Back to its place, slowly, with a sway of its own.
        const ease = Math.min(1, Math.max(0, now - t.free) / 1.6), sway = calm ? 0 : 1, x = t.home.x + Math.sin(now * .55 + t.seed) * 9 * sway - b.position.x, y = t.home.y + Math.sin(now * .8 + t.seed * 2) * 11 * sway - b.position.y;
        push(b, clamp(x * 7, 900) * ease - b.velocity.x * 60 * 1.9 * ease, clamp(y * 7, 900) * ease - b.velocity.y * 60 * 1.9 * ease);
        const a = wrap(t.thing.lean + Math.sin(now * .5 + t.seed * 3) * .06 * sway - b.angle); Body.setAngularVelocity(b, (b.angularVelocity + a * .0016 * ease) * (1 - .018 * ease));
      }
      // One that others keep away from its place goes there in front of them: the room is deep.
      const far = Math.hypot(t.home.x - b.position.x, t.home.y - b.position.y), going = started && !t.held && pull < 400 && now > t.free;
      if (!going || far < 16) t.stuck = 0; else if (b.speed < 1.2 || t.stuck > .5) t.stuck += dt;
      b.collisionFilter.mask = t.stuck > .5 ? 2 : -1; b.friction = going ? 0 : .12; // In a corner, the friction of both walls would hold it.
      const top = 42; if (b.speed > top) Body.setVelocity(b, { x: b.velocity.x * top / b.speed, y: b.velocity.y * top / b.speed });
    }
    for (const s of signs) if (s.loose) push(s.body, down.x * wake * 2300 + jolt.x, down.y * wake * 2300 + jolt.y);
    jolt.x *= .9; jolt.y *= .9;
    Engine.update(engine, STEP);
    // Nothing gets out, however hard it is thrown.
    if (started) for (const t of toys) { const p = t.body.position; if (p.x < -5 || p.x > W + 5 || p.y < -5 || p.y > H + 5) { Body.setPosition(t.body, { x: clamp(p.x - W / 2, W / 2 - unit * .4) + W / 2, y: clamp(p.y - H / 2, H / 2 - unit * .4) + H / 2 }); Body.setVelocity(t.body, { x: 0, y: 0 }); } }
  }

  function paint(dt: number) {
    const k = 1 - Math.exp(-dt * 4); eye.x += (eye.tx - eye.x) * k; eye.y += (eye.ty - eye.y) * k;
    for (const t of toys) {
      const b = t.body, lift = t.held ? .42 : t.stuck > .5 ? .34 : 0; t.vz += ((REST + lift - t.z) * 90 - t.vz * 14) * dt; t.z += t.vz * dt;
      const sway = calm ? 0 : 1, wantX = clamp(b.velocity.y * .035, .55) + Math.sin(now * .7 + t.seed) * .1 * sway, wantY = clamp(b.velocity.x * .035, .55) + Math.sin(now * .6 + t.seed * 1.3) * .16 * sway;
      t.pvx += ((wantX - t.px) * 60 - t.pvx * 7) * dt; t.pvy += ((wantY - t.py) * 60 - t.pvy * 7) * dt; t.px = clamp(t.px + t.pvx * dt, .9); t.py = clamp(t.py + t.pvy * dt, .9);
      t.tilt.position.set((b.position.x - W / 2) / 100, -(b.position.y - H / 2) / 100, t.z); t.tilt.rotation.set(t.px, t.py, 0); t.turn.rotation.z = -b.angle;
    }
    for (const s of signs) {
      if (s.loose && !s.held && !wake && now - lastShake > .9) { s.loose = false; Composite.remove(engine.world, s.body); s.a = wrap(s.a); }
      if (s.loose) { s.x = s.body.position.x - s.home.x; s.y = s.body.position.y - s.home.y; s.a = s.body.angle; }
      else if (s.x || s.y || s.a) { const q = Math.exp(-dt * 3.6); s.x *= q; s.y *= q; s.a *= q; if (Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.a) * 50 < .4) s.x = s.y = s.a = 0; }
      s.el.style.transform = s.x || s.y || s.a ? `translate(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px) rotate(${s.a.toFixed(4)}rad)` : '';
    }
    stage.draw(dt, eye.x, eye.y);
  }

  if (calm) started = true;
  layout(); if (calm) for (let i = 0; i < 240; i++) step();
  // The text can also grow or move: a longer hint, or larger letters.
  let tall = text.offsetHeight; new ResizeObserver(() => { if (Math.abs(text.offsetHeight - tall) > 4) { tall = text.offsetHeight; layout(); } }).observe(text);
  let width = innerWidth; addEventListener('resize', () => { if (innerWidth !== width || Math.abs(innerHeight - H) > 4) { width = innerWidth; layout(); } });
  // Shaking the window of the computer also counts.
  let sx = screenX, sy = screenY, last = performance.now(), rest = 0, slow = 0, frames = 0;
  (function frame(t: number) {
    requestAnimationFrame(frame); const ms = Math.min(50, t - last); last = t; if (ms <= 0) return;
    if (!calm && (screenX !== sx || screenY !== sy)) { const x = screenX - sx, y = screenY - sy; sx = screenX; sy = screenY; if (Math.hypot(x, y) < 400) { jolt.x = clamp(-x * 260, 12000); jolt.y = clamp(-y * 260, 12000); if (Math.hypot(x, y) > 14) shake(Math.hypot(x, y) > 45 ? 2 : 1); } }
    for (rest += ms; rest >= STEP; rest -= STEP) step();
    // After a second, if the phone is struggling, draw fewer pixels. Before painting: changing the size erases the canvas.
    if (++frames > 60 && ms > 24) { if (++slow > 40) { slow = 0; stage.lighter(); } } else if (slow > 0) slow -= .5;
    paint(ms / 1000);
  })(last);

  return {
    calm,
    /** Whether the sensors wait for permission: there is a way to ask, and nothing has arrived. */
    waiting: () => !!ask && !felt,
    /** The button: on iPhone the first time also asks for the sensors, which only work with permission. */
    async shake() {
      if (ask && !asked && !felt) { asked = true; try { if (await ask() === 'granted') sense(); } catch { asked = false; } }
      shake(2); const at = Math.random() < .5 ? 1 : -1;
      for (let i = 0; i < 6; i++) setTimeout(() => { const side = i % 2 ? -at : at; jolt.x = side * (9000 + Math.random() * 3000); jolt.y = (i % 2 ? .4 : -1) * 9000; lastShake = now; }, i * 130);
    },
    /** For the tests. */
    state: () => ({ wake, started, W, H, toys: toys.map(t => ({ name: t.thing.name, x: t.body.position.x, y: t.body.position.y, angle: t.body.angle, speed: t.body.speed, home: t.home })), loose: signs.filter(s => s.loose).length, away: signs.filter(s => s.x || s.y || s.a).length }),
  };
}
