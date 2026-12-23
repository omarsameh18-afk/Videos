// Episode 27: the whole video's 3D in ONE scene. Built only from the kit (src/elfahman/lib3d) + three primitives; 0 downloaded models.
// update(t) is a pure function of t: every object gets its visibility and pose on every frame (frames render in parallel, out of order).
import * as TH from 'three';
import {clamp, easeOut, lerp, popIn, rand, seg} from '../../../../../src/elfahman/lib/anim';
import type {Stage} from '../../../../../src/elfahman/lib3d/Board3D';
import {Hand, hull, loadHand, makeBurst, makeHand, toon} from '../../../../../src/elfahman/lib3d/hand3d';
import {E, HOOK_GONE, LOOP_IN, T, camera, toScreen, w} from './timeline27';

type Five = [number, number, number, number, number];
type Tr = [number, number, number, number, number, number, number]; // x y z scale rx ry rz
type Key<V> = [number, number, V];
const track = <V extends number[]>(t: number, init: V, keys: Key<V>[]): V => {
  let v = init as number[];
  for (const [a, b, to] of keys) { if (t <= a) break; const u = E(t, a, b); v = v.map((x, i) => x + (to[i] - x) * u); }
  return v as V;
};
const on = (t: number, a: number, b: number) => t >= a && t < b;
// slow periodic life: whole cycles over the video, so t = LOOP_IN equals t = 0
const life = (t: number, n: number, ph = 0) => Math.sin((2 * Math.PI * n * t) / LOOP_IN + ph);
// crack: 0 -> 1 in 4 frames, holds, relaxes
const crack = (t: number, at: number, hold = 0.35, back = 0.4) => (t < at ? 0 : Math.min(1, (t - at) * 15) * (1 - E(t, at + hold, at + hold + back)));
const tension = (t: number, a: number, b: number) => E(t, a, b) * (t < b ? 1 : 0);
const hit = (t: number, at: number, f = 5, d = 7) => (t < at ? 0 : Math.sin(2 * Math.PI * f * (t - at)) * Math.exp(-d * (t - at)));

const POINT: Five = [0.15, 0.1, 0.75, 0.85, 0.9], OPEN: Five = [0.1, 0.05, 0.12, 0.14, 0.16], WIDE: Five = [0.02, 0.02, 0.02, 0.03, 0.04], FLAT: Five = [0.05, 0.05, 0.05, 0.08, 0.1];
const HOOKP: Tr = [0.35, 1.08, 0, 0.7, 0.25, 0, Math.PI / 2];

// a long sleeve with the kit's own cuff profile, so no sleeve ever ends in mid-air (the kit's short one is hidden)
const longSleeve = (h: Hand, color: string) => {
  const g = h.group.children[0].children[0] as TH.Group;
  const old = g.children.find((c) => Math.abs(c.position.x - 0.0365) < 1e-6 && Math.abs(c.position.y - 0.047) < 1e-6)!; old.visible = false;
  const q = [[0.0285, 0], [0.0325, 0.002], [0.0335, 0.012], [0.031, 0.0145], [0.033, 0.019], [0.036, 0.09], [0.043, 0.42]].map(([r, y]) => new TH.Vector2(r, y));
  const lg = new TH.LatheGeometry(q, 48), G = new TH.Group(); G.add(new TH.Mesh(lg, toon(color, {side: TH.DoubleSide})), new TH.Mesh(lg, hull(0.0009)));
  G.children.forEach((c) => { c.frustumCulled = false; }); G.position.copy(old.position); G.scale.copy(old.scale); g.add(G);
};
const mesh = (g: TH.BufferGeometry, color: string, w0 = 0.02, o: object = {}) => { const G = new TH.Group(); G.add(new TH.Mesh(g, toon(color, o)), new TH.Mesh(g, hull(w0))); return G; };
const roundRect = (W: number, H: number, r: number) => { const s = new TH.Shape(), x = -W / 2, y = -H / 2; s.moveTo(x + r, y); s.lineTo(x + W - r, y); s.quadraticCurveTo(x + W, y, x + W, y + r); s.lineTo(x + W, y + H - r); s.quadraticCurveTo(x + W, y + H, x + W - r, y + H); s.lineTo(x + r, y + H); s.quadraticCurveTo(x, y + H, x, y + H - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const slab = (W: number, H: number, r: number, d: number) => { const g = new TH.ExtrudeGeometry(roundRect(W, H, r), {depth: d, bevelEnabled: false, curveSegments: 8}); g.translate(0, 0, -d / 2); return g; };
// a flat hand-bones drawing (unit height ~1): bones as dog-bone shapes
const handBones = () => {
  const pos: number[] = [];
  const bone = (x: number, y: number, a: number, len: number, wd: number) => {
    const N = 26, L: [number, number][] = [];
    for (let i = 0; i <= N; i++) { const u = i / N, e = Math.pow(Math.abs(u - 0.5) * 2, 4), d = Math.min(u, 1 - u); let r = wd * (0.5 + 0.5 * e); if (d < 0.12) r *= Math.sqrt(Math.max(0, 1 - (1 - d / 0.12) ** 2)); L.push([r, (0.04 + 0.92 * u) * len]); }
    const P = (r: number, l: number) => [x + Math.sin(a) * l + Math.cos(a) * r, y + Math.cos(a) * l - Math.sin(a) * r, 0];
    for (let i = 0; i < N; i++) { const [r0, l0] = L[i], [r1, l1] = L[i + 1], A = P(-r0, l0), B = P(r0, l0), C = P(r1, l1), D = P(-r1, l1); pos.push(...A, ...B, ...C, ...A, ...C, ...D); }
    return [x + Math.sin(a) * len, y + Math.cos(a) * len] as [number, number];
  };
  const F: [number, number, number, number[]][] = [[-0.09, -0.26, -0.2, [0.27, 0.17, 0.11, 0.08]], [-0.035, -0.245, -0.05, [0.27, 0.19, 0.125, 0.085]], [0.025, -0.25, 0.09, [0.25, 0.17, 0.115, 0.08]], [0.08, -0.27, 0.24, [0.225, 0.135, 0.085, 0.07]]];
  for (const [x, y, a, Ls] of F) { let p: [number, number] = [x, y]; Ls.forEach((l, i) => { p = bone(p[0], p[1], a, l, 0.026 - 0.0025 * i); }); }
  let p: [number, number] = [-0.12, -0.32]; [0.17, 0.12, 0.09].forEach((l) => { p = bone(p[0], p[1], -0.85, l, 0.027); });
  for (const [x, y, r] of [[-0.075, -0.31, 0.034], [-0.01, -0.305, 0.036], [0.055, -0.315, 0.032], [-0.04, -0.365, 0.034], [0.03, -0.37, 0.034]]) for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * Math.PI, b = ((i + 1) / 18) * 2 * Math.PI; pos.push(x, y, 0, x + r * Math.cos(a), y + r * Math.sin(a), 0, x + r * Math.cos(b), y + r * Math.sin(b), 0); }
  bone(-0.045, -0.62, 0, 0.22, 0.05); bone(0.045, -0.62, 0, 0.21, 0.036);
  const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute(pos, 3)); g.translate(0.01, 0.03, 0); return g;
};

export type Probe = {hands: {name: string; box: [number, number, number, number]; joint: [number, number]; index: [number, number]}[]; cup?: number; jar?: [number, number]};
export const buildStage = (url: string, rest = false) => async (): Promise<Stage & {probe: () => Probe}> => {
  const S = await loadHand(url), s = new TH.Scene(); s.background = new TH.Color('#FBF6EA');
  s.add(new TH.HemisphereLight(0xffffff, 0xc08a70, 0.95)); const sun = new TH.DirectionalLight(0xfff1dc, 2.6); sun.position.set(-5, 3.5, 4); s.add(sun);
  const c = new TH.PerspectiveCamera(32, 1, 0.05, 80);
  // ---------------------------------------------------------------- the hands: orange = الفهمان / the viewer, white x2 = the doctor, magenta + bangle = the mother
  const A = makeHand(S, {sleeve: '#F97316'}), L = makeHand(S, {sleeve: '#F4F4F0', mirror: true}), R = makeHand(S, {sleeve: '#F4F4F0'}),
    M = makeHand(S, {sleeve: '#C2487E', bangle: true, skin: '#D99A6C'}), P = makeHand(S, {sleeve: '#F97316'});
  const inner = (h: Hand) => h.group.children[0].children[0] as TH.Group;
  const jointG = inner(A).children[inner(A).children.length - 1] as TH.Group; // fluid + bubble of our hand
  // the two bones of our cracking joint get their own material, so they can light up one after the other
  const bp = [3, 4].map((i) => (inner(A).children[i] as TH.Group).children[0] as TH.Mesh); // [0] skin [1] outline [2] index metacarpal [3] proximal [4] intermediate
  const boneMat = (bp[0].material as TH.MeshToonMaterial), lit = bp.map((m) => { const k = toon('#FFF0D2', {transparent: true}); m.material = k; return k; });
  longSleeve(A, '#F97316'); longSleeve(L, '#F4F4F0'); longSleeve(R, '#F4F4F0'); longSleeve(M, '#C2487E');
  // yellow rim of the doctor's right hand (line 11): a second, thicker outline of the same skin
  const rimM = hull(0.0034, {color: 0xffd23f, transparent: true}), rim = new TH.Mesh((inner(R).children[0] as TH.Mesh).geometry, rimM); rim.renderOrder = -6; rim.frustumCulled = false; inner(R).add(rim);
  // the cup sits in the doctor's LEFT hand; both live in one group
  const trophy = new TH.Group(); s.add(trophy);
  const cup = mesh(new TH.LatheGeometry([[0, 0], [0.42, 0], [0.42, 0.12], [0.11, 0.2], [0.08, 1.2], [0.34, 1.4], [0.5, 1.75], [0.52, 2.0], [0.45, 2.0], [0.38, 1.75], [0, 1.45]].map(([a, b]) => new TH.Vector2(a, b)), 48), '#F6C445', 0.022, {side: TH.DoubleSide});
  cup.position.set(-0.06, -0.72, 0.32); trophy.add(cup);
  for (const h of [A, R, M]) s.add(h.group); trophy.add(L.group);
  const nails = new Map([A, L, R, P].map((h) => [h, inner(h).children.filter((c) => c.children.length === 1 && ((c.children[0] as TH.Mesh).geometry as TH.BufferGeometry).type === 'SphereGeometry')]));
  const nailsOn = (h: Hand, x: number) => nails.get(h)!.forEach((n) => { n.visible = x < 0.6; });
  const JL = new TH.Vector3(); A.pose({curl: OPEN}); JL.copy(A.joint); // our joint at rest (the 3D camera aims at it, so trembling is visible)
  // ---------------------------------------------------------------- bursts, puffs, rings, scan line
  const cracks: [number, 'A' | 'L' | 'P', number][] = [[T.hook, 'A', 0.85], [T.boom, 'A', 0.62], [T.c7, 'A', 0.85], [T.c9, 'L', 0.85], [T.c9b, 'L', 0.62], [T.c9c, 'L', 0.62], ...T.tiny.map((x): [number, 'L', number] => [x, 'L', 0.42]), [T.phone, 'P', 0.4]];
  const bursts = cracks.map(() => { const b = makeBurst(); s.add(b.group); return b; });
  const puffM = [0, 1].map(() => new TH.MeshBasicMaterial({color: 0x9a948a, transparent: true, depthTest: false})), puffs = puffM.map((m) => { const g = new TH.Group(); for (let i = 0; i < 5; i++) { const q = new TH.Mesh(new TH.CircleGeometry(1, 24), m); q.renderOrder = 6; g.add(q); } s.add(g); return g; });
  const ringM = [0, 1].map(() => new TH.MeshBasicMaterial({color: 0x9fd6ee, transparent: true, depthTest: false})), rings = ringM.map((m) => { const r = new TH.Mesh(new TH.TorusGeometry(1, 0.035, 12, 90), m); r.renderOrder = 7; s.add(r); return r; });
  const scan = new TH.Group(); { const a = new TH.Mesh(new TH.PlaneGeometry(4.4, 0.035), new TH.MeshBasicMaterial({color: 0x5cc8f2, depthTest: false})), b = new TH.Mesh(new TH.PlaneGeometry(4.4, 0.2), new TH.MeshBasicMaterial({color: 0x9fe0fb, transparent: true, opacity: 0.35, depthTest: false})); a.renderOrder = 9; b.renderOrder = 8; b.position.y = 0.1; scan.add(a, b); s.add(scan); }
  // ---------------------------------------------------------------- jam jar (line 6)
  const jar = new TH.Group(), lid = new TH.Group(); {
    const prof = [[0, 0], [0.44, 0], [0.5, 0.06], [0.5, 0.74], [0.45, 0.86], [0.43, 0.95]].map(([a, b]) => new TH.Vector2(a, b)), lg = new TH.LatheGeometry(prof, 64);
    const back = new TH.Mesh(lg, new TH.MeshBasicMaterial({color: 0xf0f6f4, side: TH.BackSide})), line = new TH.Mesh(lg, hull(0.022)); line.renderOrder = -2; back.renderOrder = -1;
    const jam = mesh(new TH.LatheGeometry([[0, 0.05], [0.42, 0.05], [0.455, 0.1], [0.455, 0.6], [0, 0.6]].map(([a, b]) => new TH.Vector2(a, b)), 64), '#E8502E', 0.008);
    const glass = new TH.Mesh(lg, toon('#BFE3F2', {transparent: true, opacity: 0.35, depthWrite: false})); glass.renderOrder = 5;
    const shine = new TH.Mesh(new TH.ShapeGeometry(roundRect(0.05, 0.42, 0.024)), new TH.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.8})); shine.position.set(-0.3, 0.45, 0.45); shine.renderOrder = 6;
    const rimR = new TH.Mesh(new TH.TorusGeometry(0.43, 0.014, 10, 64), new TH.MeshBasicMaterial({color: 0x2a150c})); rimR.rotation.x = Math.PI / 2; rimR.position.y = 0.95;
    jar.add(line, back, jam, glass, shine, rimR);
    lid.add(...mesh(new TH.CylinderGeometry(0.47, 0.47, 0.17, 64), '#FFD23F', 0.022).children); for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * Math.PI, r = new TH.Mesh(new TH.BoxGeometry(0.022, 0.12, 0.02), toon('#D9A514')); r.position.set(Math.sin(a) * 0.472, -0.01, Math.cos(a) * 0.472); r.rotation.y = a; lid.add(r); }
    const top = new TH.Mesh(new TH.CylinderGeometry(0.33, 0.33, 0.02, 48), toon('#FFE27A')); top.position.y = 0.088; lid.add(top); const dot = new TH.Mesh(new TH.CylinderGeometry(0.06, 0.06, 0.03, 24), toon('#E8502E')); dot.position.set(0.2, 0.095, 0); lid.add(dot);
    jar.add(lid); s.add(jar);
  }
  // ---------------------------------------------------------------- wall clock (line 7)
  const clock = new TH.Group(); const mh = new TH.Group(), hh = new TH.Group(); const wedgeG = new TH.CircleGeometry(0.52, 120, Math.PI / 2, -Math.PI * 2); {
    const rimC = mesh(new TH.CylinderGeometry(0.72, 0.72, 0.2, 72), '#2A8C86', 0.022); rimC.rotation.x = Math.PI / 2; const face = new TH.Mesh(new TH.CylinderGeometry(0.61, 0.61, 0.02, 72), toon('#FFFDF5')); face.rotation.x = Math.PI / 2; face.position.z = 0.105;
    clock.add(rimC, face); const ed = new TH.Mesh(new TH.TorusGeometry(0.61, 0.014, 10, 80), new TH.MeshBasicMaterial({color: 0x2a150c})); ed.position.z = 0.115; clock.add(ed);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI, q = i % 3 === 0, r = new TH.Mesh(new TH.BoxGeometry(q ? 0.045 : 0.025, q ? 0.12 : 0.07, 0.02), new TH.MeshBasicMaterial({color: 0x2a150c})); r.position.set(Math.sin(a) * 0.51, Math.cos(a) * 0.51, 0.125); r.rotation.z = -a; clock.add(r); }
    const wedge = new TH.Mesh(wedgeG, new TH.MeshBasicMaterial({color: 0xffd23f, side: TH.DoubleSide})); wedge.position.z = 0.12; clock.add(wedge);
    const bar = (l: number, wd: number, col: number) => { const m = new TH.Mesh(new TH.ShapeGeometry(roundRect(wd, l, wd / 2.1)), new TH.MeshBasicMaterial({color: col})); m.position.y = l / 2 - 0.05; return m; };
    mh.add(bar(0.5, 0.045, 0x2a150c)); mh.position.z = 0.15; hh.add(bar(0.33, 0.06, 0x2a150c)); hh.position.z = 0.14; const pin = new TH.Mesh(new TH.CircleGeometry(0.05, 24), new TH.MeshBasicMaterial({color: 0xe8502e})); pin.position.z = 0.16; clock.add(mh, hh, pin); s.add(clock);
  }
  // ---------------------------------------------------------------- calendar block (line 8): 4 flips + pages that fly off
  const cal = new TH.Group(), pages: TH.Group[] = []; {
    cal.add(mesh(slab(0.62, 0.62, 0.05, 0.16), '#FFFDF5', 0.018)); const head = mesh(slab(0.62, 0.16, 0.04, 0.2), '#E8502E', 0.018); head.position.y = 0.26; cal.add(head);
    for (let i = 0; i < 9; i++) { const g = new TH.Group(), pg = new TH.Group(); const f = new TH.Mesh(new TH.PlaneGeometry(0.56, 0.44), new TH.MeshBasicMaterial({color: i % 2 ? 0xfffdf5 : 0xf6efdc, side: TH.DoubleSide})), ln = new TH.Mesh(new TH.PlaneGeometry(0.59, 0.47), new TH.MeshBasicMaterial({color: 0x2a150c, side: TH.DoubleSide})); ln.position.z = -0.004; pg.add(ln, f);
      for (let k = 0; k < 12; k++) { const d = new TH.Mesh(new TH.CircleGeometry(k === (i * 5) % 12 ? 0.042 : 0.026, 16), new TH.MeshBasicMaterial({color: k === (i * 5) % 12 ? 0xe8502e : 0x9a8f80})); d.position.set(-0.19 + (k % 4) * 0.127, 0.11 - Math.floor(k / 4) * 0.115, 0.006); pg.add(d); }
      pg.position.y = -0.235; g.add(pg); g.position.set(0, 0.17, 0.095 + (9 - i) * 0.006); cal.add(g); pages.push(g); }
    s.add(cal);
  }
  // ---------------------------------------------------------------- x-ray plates (line 14)
  const ROWS = 16, plateG = slab(0.5, 0.66, 0.05, 0.05), plateM = toon('#1B3C5F'), plateL = hull(0.016), bonesG = handBones(), bonesM = new TH.MeshBasicMaterial({color: 0xcfe6f5, side: TH.DoubleSide});
  const plate = () => { const g = new TH.Group(); const b = new TH.Mesh(bonesG, bonesM); b.scale.set(0.56, 0.56, 1); b.position.z = 0.03; g.add(new TH.Mesh(plateG, plateM), new TH.Mesh(plateG, plateL), b); return g; };
  const wall = new TH.Group(), tiles = Array.from({length: ROWS * 4}, () => { const p = plate(); wall.add(p); return p; }); s.add(wall);
  const duo = [plate(), plate()]; duo.forEach((d) => d.children.forEach((m, i) => { (m as TH.Mesh).material = i === 1 ? hull(0.012) : ((m as TH.Mesh).material as TH.Material).clone(); }));
  const lineM = plateL as TH.MeshBasicMaterial, C0 = [plateM.color.clone(), bonesM.color.clone(), lineM.color.clone()], CP = [new TH.Color('#D5DEE0'), new TH.Color('#F2F4F0'), new TH.Color('#C2CDD0')]; duo.forEach((d) => s.add(d));
  // ---------------------------------------------------------------- confetti + crowd (line 15)
  const COLS = [0xffd23f, 0xff5a4e, 0x43c463, 0x35b9e6, 0xf97316, 0xc2487e].map((k) => new TH.MeshBasicMaterial({color: k, side: TH.DoubleSide})), confG = new TH.PlaneGeometry(0.09, 0.05);
  const conf = Array.from({length: 70}, (_, i) => { const m = new TH.Mesh(confG, COLS[i % 6]); s.add(m); return m; });
  const headM = new TH.MeshBasicMaterial({color: 0x2e3340}), headG = new TH.CircleGeometry(0.2, 40), torso = new TH.ShapeGeometry(roundRect(0.62, 0.7, 0.24));
  const crowd = [-1.75, -1.32, -0.92, 0.95, 1.36, 1.78].map((x, i) => { const g = new TH.Group(), h = new TH.Mesh(headG, headM), b = new TH.Mesh(torso, headM); b.position.y = -0.52; g.add(h, b); g.userData = {x, i}; s.add(g); return g; });
  // ---------------------------------------------------------------- phone + paper plane (line 16)
  const phone = new TH.Group(); { phone.add(mesh(slab(1.0, 1.72, 0.13, 0.12), '#2E3340', 0.02)); const sc = new TH.Mesh(new TH.ShapeGeometry(roundRect(0.88, 1.56, 0.08)), new TH.MeshBasicMaterial({color: 0xdff1f7})); sc.position.z = 0.065; phone.add(sc); const n = new TH.Mesh(new TH.CircleGeometry(0.028, 20), new TH.MeshBasicMaterial({color: 0x2e3340})); n.position.set(0, 0.69, 0.07); phone.add(n); P.group.scale.setScalar(0.27); phone.add(P.group); s.add(phone); }
  const plane = new TH.Group(); { const tri = (a: number[], b: number[], d: number[]) => { const g = new TH.BufferGeometry(); g.setAttribute('position', new TH.Float32BufferAttribute([...a, ...b, ...d], 3)); g.computeVertexNormals(); return g; }; const nose = [0, 0.5, 0], tl = [0, -0.35, 0.06], keel = [0, -0.3, -0.18];
    const y1 = new TH.MeshBasicMaterial({color: 0xffd23f, side: TH.DoubleSide}), y2 = new TH.MeshBasicMaterial({color: 0xe0a914, side: TH.DoubleSide});
    plane.add(new TH.Mesh(tri(nose, [-0.42, -0.35, 0.06], tl), y1), new TH.Mesh(tri(nose, [0.42, -0.35, 0.06], tl), y1), new TH.Mesh(tri(nose, tl, keel), y2));
    const ol = new TH.Mesh(new TH.ShapeGeometry(new TH.Shape([new TH.Vector2(0, 0.58), new TH.Vector2(0.48, -0.39), new TH.Vector2(-0.48, -0.39)])), new TH.MeshBasicMaterial({color: 0x2a150c, side: TH.DoubleSide})); ol.position.z = -0.02; plane.add(ol);
    const fold = new TH.Mesh(new TH.PlaneGeometry(0.02, 0.84), new TH.MeshBasicMaterial({color: 0x2a150c})); fold.position.set(0, 0.075, 0.05); plane.add(fold); s.add(plane); }
  // ---------------------------------------------------------------- ambient dots (always behind everything, relative to the 3D camera)
  const dotM = new TH.MeshBasicMaterial({color: 0xefe2bf}), dots = Array.from({length: 26}, () => { const m = new TH.Mesh(new TH.CircleGeometry(1, 28), dotM); s.add(m); return m; });

  const put = (h: Hand, tr: Tr, wag = 0, piv = 1.5) => {
    const [x, y, z, k, rx, ry, rz] = tr, g = h.group; g.visible = true; g.scale.setScalar(k); g.rotation.set(rx, ry, rz + wag, 'ZYX');
    g.position.set(x - Math.sin(rz + wag) * piv * k + Math.sin(rz) * piv * k, y + (Math.cos(rz + wag) - Math.cos(rz)) * piv * k, z);
  };
  const breathe = (cu: Five, t: number, ph: number, k = 1): Five => cu.map((v, i) => Math.max(0, v + 0.025 * k * life(t, 14 + i * 2, ph + i * 0.9))) as Five;
  const jw = new TH.Vector3();
  let camNow = camera(0);

  const update = (t0: number) => {
    const t = t0 >= LOOP_IN ? 0 : t0, cam = camera(t0, rest); camNow = cam;
    for (const h of [A, L, R, M]) h.group.visible = false;
    trophy.position.set(0, 0, 0); cup.visible = false;
    // ============================================================ our hand (orange)
    let xr = 0, fl = 0, cav = 0, pull = 0, thin = 1, grow = 1; const Aon = t < T.jar || on(t, w(57) + 0.05, w(75) + 0.62) || t >= w(154) - 0.35;
    let aTr: Tr = HOOKP, aim = new TH.Vector3(), jit = 0, wagA = 0;
    {
      aTr = t < T.jar ? track<Tr>(t, HOOKP, [
        [HOOK_GONE, HOOK_GONE + 0.72, [0, -0.15, 0, 0.88, 0.05, 0.4, 0.03]],
        [w(19) - 0.05, w(19) + 0.68, [0, -0.1, 0, 1, 0.05, 0, 0.03]],
        [w(27) - 0.05, w(27) + 0.7, [-0.92, -0.2, 0, 0.7, 0, 0.2, 0.05]],
        [w(32), w(32) + 0.28, [-1.05, -0.48, -0.5, 0.68, 0, 0.35, 0.22]],
        [w(34) - 0.05, w(34) + 0.55, [0, -1.12, 0, 0.55, 0, -0.75, 0]],
        [w(38), w(41) - 0.05, [0, 0, 0, 1, 0.05, 0, 0.05]],
      ]) : t < w(154) - 0.4 ? track<Tr>(t, [-0.9, -4.6, 0, 0.75, 0, 0.5, 0.05], [
        [w(57) + 0.05, w(57) + 0.75, [-0.92, -0.2, 0, 0.75, 0, 0.42, 0.05]],
        [w(66) - 0.05, w(66) + 0.67, [0, -0.1, 0, 1, 0.05, 0, 0.03]],
        [w(75) - 0.1, w(75) + 0.6, [0, -5.4, 0, 1, 0.05, 0, 0.03]],
      ]) : track<Tr>(t, [3.1, 1.08, 0, 0.7, 0.25, 0, Math.PI / 2], [[w(154) - 0.35, w(154) + 0.45, HOOKP]]);
      if (t0 >= LOOP_IN || (t > 60 && t >= LOOP_IN)) aTr = HOOKP;
      // slow turn (ambient) + the turns of the script
      const amb = t < HOOK_GONE || t > w(154) - 0.4 ? 0 : 0.07 * life(t, 9, 0.4);
      const puz = E(t, w(13), w(13) + 0.25) * (1 - E(t, w(15) + 0.05, w(16) + 0.1)) * 0.55 * Math.sin((t - w(13)) * 7);         // "مش هيعمل صوت": puzzled, left and right
      const show = on(t, w(34), w(38) + 0.9) ? 0.75 * E(t, w(34) + 0.45, w(38) + 0.7) * (1 - E(t, w(38), w(41) - 0.05)) : 0;   // line 5: slowly turns toward us
      aTr = [...aTr] as Tr; aTr[5] += amb + puz + show;
      jit = 0.035 * E(t, w(72), w(72) + 0.1) * (1 - E(t, w(73) + 0.15, w(73) + 0.6)) * Math.sin(2 * Math.PI * 12.5 * t);       // "هيستحمل": the bones shake
      const hw = t > 60 ? t - LOOP_IN : t, hk = 1 - seg(t, T.hook - 0.12, T.hook - 0.02);
      wagA = jit + (t > 60 ? 0.05 * Math.sin(2 * Math.PI * 2.05 * hw) : t < 3 ? 0.05 * Math.sin(2 * Math.PI * 2.05 * t) * hk + 0.05 * Math.sin(clamp((t - w(5)) / 0.5) * 2 * Math.PI) : 0) + 0.06 * hit(t, T.hook, 4, 6) * 0.6 + 0.05 * hit(t, T.c7, 4, 6) + 0.03 * hit(t, w(56), 3, 6) + 0.12 * hit(t, w(32), 3, 6);
      // fingers
      let cu = track<Five>(t, POINT, t < T.jar ? [
        [w(5) + 0.05, w(6) + 0.3, [0.15, 0.1, 0.7, 0.8, 0.85]], [HOOK_GONE, HOOK_GONE + 0.6, [0.7, 0.05, 0.8, 0.95, 1.02]],
        [w(13) - 0.05, w(13) + 0.3, WIDE], [w(16) + 0.1, w(18), OPEN], [w(32), w(32) + 0.25, [0.45, 0.5, 0.55, 0.6, 0.65]], [w(34), w(34) + 0.6, OPEN]]
        : t < 60 ? [[0, 0.01, OPEN], [w(61) - 0.1, w(61) + 0.2, [0.7, 0.05, 0.8, 0.95, 1.02]], [w(66) - 0.1, w(66) + 0.5, OPEN]] : []);
      cu = breathe(cu, t, 0, t > 60 ? 0 : seg(t, 0.4, 1.2));
      // 1 the hook: the index bends and straightens under tension, cracks on the "…", wiggles once relaxed on "مش عضمك"
      if (t < 3 || t > 60) cu[1] = 0.06 + (0.22 + 0.2 * Math.sin(2 * Math.PI * 2.05 * hw - 1.2)) * (t > 60 ? 1 : hk) + (t < 3 ? 0.2 * Math.max(0, Math.sin(clamp((t - w(5)) / 0.42) * 2 * Math.PI)) : 0);
      if (on(t, 9.05, 10.3)) cu[1] += 0.22 * Math.sin(clamp((t - 9.12) / 1.1) * 2 * Math.PI) ** 2; // looking for it: the empty joint bends twice
      if (on(t, w(34), w(39))) for (let i = 1; i < 5; i++) cu[i] += 0.16 * Math.max(0, Math.sin((t - w(34)) * 6 - i * 0.7)) * (1 - E(t, w(38) + 0.4, w(39))); // wave behind him
      pull = t < 3 ? 0.22 * tension(t, 0.55, T.hook) + crack(t, T.hook, 0.3, 0.35) : 0;
      for (const g of [T.tug1, T.tug2]) pull += 0.5 * Math.max(0, Math.sin(clamp((t - g + 0.12) / 0.3) * Math.PI));
      // 3 the bubble inside
      const in3 = E(t, w(19) + 0.05, w(19) + 0.6), shut = E(t, T.gone + 0.05, T.gone + 0.42);
      if (on(t, w(18), w(23))) { xr = 0.8 * in3 * (1 - shut); fl = in3 * (1 - shut); cav = E(t, w(19) + 0.15, w(20) + 0.2) * (1 + 0.1 * Math.sin((t - w(19)) * 9)) * (1 - clamp((t - T.gone) * 12)); pull = 0.45 * in3 * (1 - clamp((t - T.gone) * 12)) + 0.12 * hit(t, T.gone, 5, 8); }
      // 6 the journey
      if (on(t, w(38), T.jar)) {
        xr = E(t, w(38) + 0.45, w(39) + 0.25); fl = E(t, w(43), w(43) + 0.45); grow = popIn(t - w(43), 0.5) * (1 + 0.08 * hit(t, w(44), 3, 4));
        const pl = 0.25 * E(t, w(46) + 0.05, w(48)); pull = t < T.boom ? pl + 0.035 * E(t, w(47), w(47) + 0.3) * Math.sin(2 * Math.PI * 11 * t) : lerp(0.25, 1, Math.min(1, (t - T.boom) * 15)) + 0.06 * hit(t, T.boom, 6, 6);
        thin = 1 - 0.3 * E(t, w(46) + 0.2, T.boom - 0.05) * (t < T.boom ? 1 : 1 - Math.min(1, (t - T.boom) * 12));
        const u = t - T.boom; cav = u < 0 ? 0 : 1.05 * Math.min(1, u * 15) * (1 + 0.22 * hit(t, T.boom + 0.03, 4, 6)) * (1 + 0.04 * Math.sin(t * 9));
      }
      if (on(t, w(57), w(66))) pull = 0.2 * tension(t, w(61), T.c7) + crack(t, T.c7, 0.25, 0.35);
      // 8 opens and closes once per beat
      if (on(t, w(66) - 0.1, w(75) + 0.7)) {
        const vis = E(t, w(66) + 0.05, w(66) + 0.6) * (1 - E(t, w(75) - 0.15, w(75) + 0.2)); xr = 0.8 * vis; fl = vis;
        let o = 0; for (const b of T.beats) o = Math.max(o, clamp((t - b) * 14) * (1 - E(t, b + 0.12, b + 0.34))); const sh = E(t, w(72), w(72) + 0.12); o = Math.max(o, sh * (0.65 + 0.35 * Math.sin(2 * Math.PI * 6 * t) * (1 - E(t, w(74) + 0.2, w(74) + 0.5))));
        pull = o; cav = 1.05 * o;
      }
      if (Aon) {
        A.pose({curl: cu, pull, xray: clamp(xr), fluid: clamp(fl), cavity: cav, t}); put(A, aTr, wagA); nailsOn(A, xr);
        const fm = jointG.children[0] as TH.Mesh; if (fm.visible) { fm.scale.x *= thin * grow; fm.scale.z *= thin * grow; fm.scale.y *= grow; }
        lit.forEach((m, i) => { const a = w(40) - 0.02 + i * 0.3, k = E(t, a, a + 0.12) * (1 - 0.75 * E(t, w(42) + 0.1, w(43) + 0.2)) * (on(t, w(39), T.jar) ? 1 : 0); m.opacity = boneMat.opacity; m.color.set('#FFF0D2').lerp(new TH.Color('#FFD23F'), k); m.emissive.set('#FFB300').multiplyScalar(0.35 * k); });
      }
      const m4 = new TH.Matrix4().compose(new TH.Vector3(aTr[0], aTr[1], aTr[2]), new TH.Quaternion().setFromEuler(new TH.Euler(aTr[4], aTr[5], aTr[6], 'ZYX')), new TH.Vector3().setScalar(aTr[3])); aim.copy(JL).applyMatrix4(m4);
    }
    // ============================================================ the doctor's hands (white)
    {
      const cupT = t >= w(134) + 0.1, vis = on(t, w(75) - 0.05, w(122) + 0.6) || on(t, w(134) + 0.1, w(147) + 0.5), HANDS = w(75);
      const two = (sd: number): Tr => {
        const q = (x: number, y: number, z: number, k: number, ry = 0.08, rz = 0.03): Tr => [sd * x, y, z, k, 0, -sd * ry, -sd * rz], d = sd > 0 ? 0.08 : 0, lf = sd < 0;
        return track<Tr>(t, q(0.95, -4.8, 0, 0.7), [
          [HANDS - 0.02 + d, HANDS + 0.6 + d, q(0.95, 0.1, 0, 0.7)],
          [w(77) - 0.06, w(77) + 0.3, q(1.15, -0.35, 0, 0.6)], [w(81), w(81) + 0.4, q(0.95, 0.1, 0, 0.7)],
          [w(82), w(83), lf ? q(0.86, 0.05, 0.35, 0.76, -0.42) : q(1.05, 0.0, -0.4, 0.68)], [w(88), w(88) + 0.4, q(0.95, 0.1, 0, 0.7)],
          [w(90) - 0.05, w(90) + 0.5, q(0.92, -0.32, 0, lf ? 0.64 : 0.58, lf ? -0.42 : 0.08)],
          [w(92) - 0.05, w(92) + 0.57, lf ? q(0.86, -1.12, 0, 0.54) : q(0.95, -1.02, 0, 0.46)],
          [w(97) - 0.05, w(97) + 0.62, q(0.98, -0.2, 0, 0.56)],
          [w(105) - 0.02, w(105) + 0.3, lf ? q(1.12, -0.24, -0.5, 0.52) : q(0.72, -0.1, 0.5, 0.74)], [w(107) - 0.05, w(107) + 0.5, q(1.02, -0.2, 0, 0.56)],
          [w(112), w(113) + 0.2, q(0.92, -0.34, 0, 0.58)],
          [w(122) - 0.08, w(122) + 0.5, q(3.6, -0.5, 0, 0.58, 0.6, 0.5)],
        ]);
      };
      const scanX = on(t, w(114) - 0.05, w(122)) ? E(t, w(114) + 0.1, w(119) - 0.1) * (1 - E(t, w(120), w(120) + 0.35)) : 0;
      if (vis) {
        const bump = 0.08 * Math.abs(Math.sin(clamp((t - w(120)) / 0.7) * 2 * Math.PI)) * (1 - seg(t, w(120), w(120) + 0.75)) * (t >= w(120) ? 1 : 0), spreadK = E(t, w(120), w(120) + 0.15) * (1 - E(t, w(121) + 0.25, w(122)));
        // left hand
        if (cupT) {
          const gx = track(t, [-4.6], [[w(135) - 0.12, w(136) + 0.12, [0]], [w(142) - 0.05, w(142) + 0.6, [-0.46]], [w(147) - 0.26, w(147) + 0.26, [-4.6]]])[0];
          trophy.position.set(gx, 0.07 * Math.max(0, hit(t, w(136) + 0.12, 2.2, 3)) + 0.05 * Math.abs(Math.sin((t - w(137)) * 5.2)) * E(t, w(137), w(137) + 0.2) * (1 - E(t, w(141), w(142))) + 0.012 * life(t, 20), 0); trophy.rotation.z = 0.03 * hit(t, w(136) + 0.1, 2.5, 4) - 0.03 * hit(t, w(146), 3, 3); cup.visible = true;
          L.pose({curl: [0.6, 0.66, 0.66, 0.66, 0.68], t}); nailsOn(L, 0); L.group.visible = true; L.group.scale.setScalar(0.9); L.group.position.set(-0.35, 0.1, 0); L.group.rotation.set(0, Math.PI, -Math.PI / 2, 'ZYX');
        } else {
          trophy.rotation.z = 0;
          const tr = two(-1); tr[5] += 0.06 * life(t, 11, 1); tr[1] += bump;
          let cu = track<Five>(t, FLAT, [[w(82), w(83), [0.75, 0.05, 0.8, 0.95, 1.02]], [w(88), w(88) + 0.35, FLAT], [w(90), w(90) + 0.4, [0.75, 0.05, 0.8, 0.95, 1.02]], [w(92), w(92) + 0.5, FLAT], [w(101), w(101) + 0.15, [0.3, 0.3, 0.35, 0.4, 0.4]], [w(103), w(103) + 0.35, FLAT]]);
          let pl = 0.25 * tension(t, w(83), T.c9) + crack(t, T.c9, 0.18, 0.25); for (const b of [T.c9b, T.c9c]) pl += 0.8 * crack(t, b, 0.05, 0.16); for (const b of T.tiny) pl += 0.6 * crack(t, b, 0.05, 0.14);
          cu = breathe(cu, t, 2); if (on(t, w(92), w(97))) for (let i = 0; i < 5; i++) cu[i] += 0.3 * Math.max(0, Math.sin((t - w(93)) * 8 - i * 0.8)) * E(t, w(93), w(93) + 0.2) * (1 - E(t, w(96), w(97)));
          if (on(t, w(88), w(90))) for (let i = 1; i < 5; i++) cu[i] += 0.2 * Math.max(0, Math.sin((t - w(88)) * 7 - i * 0.6));
          for (const b of T.tiny) cu[1] += 0.12 * Math.max(0, hit(t, b, 4, 9));
          const nerv = E(t, w(101), w(101) + 0.12) * (1 - E(t, w(103), w(103) + 0.35)) * 0.05 * Math.sin(2 * Math.PI * 9.5 * t);
          let wg = nerv + 0.07 * hit(t, T.c9, 4, 6) + 0.05 * hit(t, T.c9b, 5, 8) + 0.05 * hit(t, T.c9c, 5, 8) - 0.05 * Math.sin((t - w(110)) * 6) * E(t, w(107) + 0.3, w(108)) * (1 - E(t, w(112), w(113)));
          for (const b of T.tiny) wg += 0.03 * hit(t, b, 5, 9);
          cu = cu.map((v) => v * (1 - spreadK)) as Five; L.pose({curl: cu, spread: -0.22 * spreadK, pull: Math.min(1, pl), xray: scanX, t}); put(L, tr, wg); nailsOn(L, scanX);
        }
        // right hand: never cracks
        if (!cupT) {
          const tr = two(1); tr[5] += 0.06 * life(t, 10, 2.5); tr[1] += bump;
          let cu = breathe(FLAT, t, 4); if (on(t, w(83), w(92))) for (let i = 1; i < 5; i++) cu[i] += 0.1 * Math.max(0, hit(t, T.c9, 3, 4)); // flinches at the other hand's crack
          cu = cu.map((v) => Math.max(0, v) * (1 - spreadK)) as Five;
          const wave = 0.2 * Math.sin((t - w(105)) * 13) * E(t, w(105) + 0.1, w(105) + 0.3) * (1 - E(t, w(106) + 0.35, w(107) + 0.1)), hello = 0.05 * Math.sin((t - w(110)) * 6) * E(t, w(107) + 0.3, w(108)) * (1 - E(t, w(112), w(113)));
          R.pose({curl: cu, spread: -0.22 * spreadK, xray: scanX, t}); put(R, tr, wave + hello); nailsOn(R, scanX);
          const rk = E(t, w(105), w(105) + 0.25) * (1 - E(t, w(107) - 0.1, w(107) + 0.3)); rim.visible = rk > 0.01; rimM.opacity = rk;
        }
      }
    }
    // ============================================================ the mother's hand (magenta, bangle, palm to us)
    {
      const PT: Five = [0.9, 0, 1, 1, 1], back = Math.PI;
      const a4 = on(t, w(27) - 0.05, w(34) + 0.45), a9 = on(t, w(76) + 0.5, w(81) + 0.4), a15 = on(t, w(142) - 0.05, w(147) + 0.45);
      if (a4 || a9 || a15) {
        const tr = a4 ? track<Tr>(t, [1.7, -4.8, 0, 0.72, 0, back, 0], [[w(27) - 0.05, w(27) + 0.55, [0.78, -0.36, 0, 0.72, 0, back, 0]], [w(34) - 0.08, w(34) + 0.36, [0.85, -5.0, 0, 0.72, 0, back, 0]]])
          : a9 ? track<Tr>(t, [0, -4.2, -0.8, 0.6, 0, back, 0], [[w(77) - 0.06, w(77) + 0.36, [0, 0.75, -0.8, 0.6, 0, back, 0]], [w(81), w(81) + 0.36, [0, -4.4, -0.8, 0.6, 0, back, 0]]])
            : track<Tr>(t, [1.3, -4.8, 0, 0.7, 0, back, 0], [[w(142) - 0.05, w(142) + 0.5, [1.1, -0.3, 0, 0.7, 0, back, 0]], [w(146), w(146) + 0.75, [1.12, -0.62, 0.2, 0.68, 0.55, back, 0.12]], [w(147) - 0.06, w(147) + 0.36, [1.2, -5.4, 0, 0.68, 0.55, back, 0.1]]]);
        // wag ~2.2 swings per second; slower on "هتجيلك"
        const slow = w(31), ph = a4 ? 2 * Math.PI * 2.2 * (Math.min(t, slow) - w(27)) + 2 * Math.PI * 1.2 * Math.max(0, t - slow) : a9 ? 2 * Math.PI * 2 * (t - w(77) - 0.2) : 2 * Math.PI * 2.2 * (t - w(142));
        const amp = a4 ? 0.2 : a9 ? 0.17 * E(t, w(77) + 0.1, w(77) + 0.35) : 0.2 * (1 - E(t, w(145) + 0.1, w(146) + 0.15));
        const lag = ph - 0.7, droop = a15 ? E(t, w(146), w(146) + 0.6) : 0;
        M.pose({curl: [0.9, 0.05 + 0.07 * Math.max(0, Math.sin(lag)) + 0.85 * droop, 1, 1, 1].map((v, i) => (i === 1 ? v : PT[i])) as Five, spread: 0.12 * Math.sin(lag), t}); put(M, tr, amp * Math.sin(ph), 1.5);
      }
    }
    // ============================================================ the 3D camera (its moves run together with the 2.5D ones)
    const close = (a: number, b: number, c0: number, d: number) => E(t, a, b) * (1 - E(t, c0, d));
    const k3 = close(w(19) - 0.05, w(19) + 0.68, w(27) - 0.05, w(27) + 0.7), k6 = t < T.jar ? E(t, w(38), w(41) - 0.05) : 0, k8 = close(w(66) - 0.05, w(66) + 0.67, w(75) - 0.05, w(75) + 0.65);
    const zc = Math.exp(lerp(Math.log(7.6), Math.log(3.8), k3) + (k8 > 0 ? lerp(0, Math.log(3.8 / 7.6), k8) : 0) + (k6 > 0 ? lerp(0, Math.log(3.45 / 7.6), k6) : 0));
    const kk = Math.max(k3, k6, k8), off = k6 > 0 ? 0.135 + 0.85 * k6 * (1 - k6) : 0.15; // keeps every fingertip below the app's top bar (screen y 130), in the moves too
    c.position.set(aim.x * kk, (aim.y + off) * kk, zc); c.rotation.set(0, 0, 0);
    // ============================================================ bursts, puffs, rings, scan
    for (const h of [A, L, R, M]) h.group.updateMatrixWorld(true); trophy.updateMatrixWorld(true);
    // ---- phone first: its hand has a crack of its own
    const ph0 = w(147) - 0.02, phOn = on(t, ph0, w(154) + 0.35); phone.visible = phOn;
    if (phOn) {
      const p = track(t, [2.6, -0.3, 0, 1.3, 0.15], [[ph0, ph0 + 0.55, [0.05, -0.36, 0, -0.22, -0.03]], [w(154) - 0.42, w(154) + 0.3, [-3.6, -0.6, 0, -1.8, 0.3]]]);
      phone.position.set(p[0] + 0.03 * hit(t, T.phone, 9, 7), p[1] + 0.05 * hit(t, w(149), 3, 5) + 0.015 * Math.sin(t * 2.6), 0); phone.scale.setScalar(1.2); phone.rotation.set(0, p[3] + 0.05 * Math.sin(t * 1.7), p[4] + 0.05 * hit(t, w(149), 3, 5) + 0.04 * hit(t, T.phone, 8, 7));
      P.group.visible = true; P.group.scale.set(0.27, 0.27, 0.05); P.group.position.set(0, 0.06, 0.12); P.group.rotation.set(0, 0.42 + 0.12 * Math.sin(t * 3), 0.1 * Math.sin((t - w(150)) * 9) * E(t, w(150), w(150) + 0.1) * (1 - E(t, w(151), w(152))));
      P.pose({curl: [0.7, 0.05 + 0.25 * Math.max(0, Math.sin((t - w(150)) * 8)) * (1 - E(t, w(151), w(152))), 0.8, 0.95, 1.02], pull: crack(t, T.phone, 0.25, 0.3), t}); phone.updateMatrixWorld(true);
    } else P.group.visible = false;
    const HN = {A, L, P} as const;
    bursts.forEach((b, i) => { const [at, h, size] = cracks[i], H = HN[h], dt = t - at; if (dt >= 0 && dt < 0.46) { jw.copy(H.joint).applyMatrix4(H.group.matrixWorld); if (h === 'P') jw.z += 0.05; } b.set(t0 >= LOOP_IN ? -1 : dt, jw, size); });
    [T.tug1, T.tug2].forEach((g, i) => { const u = (t - g) / 0.5, v = u >= 0 && u < 1; puffs[i].visible = v; if (!v) return; jw.copy(A.joint).applyMatrix4(A.group.matrixWorld); puffs[i].position.set(jw.x, jw.y, 0.6); puffM[i].opacity = 0.6 * (1 - u); puffs[i].children.forEach((q, k) => { const a = (k / 5) * 2 * Math.PI + 0.5, d = 0.12 + 0.22 * easeOut(u); q.position.set(Math.cos(a) * d, Math.sin(a) * d * 0.8, 0); q.scale.setScalar(0.05 + 0.05 * easeOut(u)); }); });
    rings.forEach((r, i) => { const u = (t - w(52) - 0.02 - i * 0.24) / 0.7, v = u >= 0 && u < 1 && t < T.jar; r.visible = v; if (!v) return; jw.copy(A.joint).applyMatrix4(A.group.matrixWorld); r.position.set(jw.x, jw.y, 0.4); r.scale.setScalar(0.1 + 0.75 * easeOut(u)); ringM[i].opacity = 0.95 * (1 - u * u); });
    { const u = seg(t, w(114) + 0.08, w(119) - 0.06), v = u > 0 && u < 1; scan.visible = v; scan.position.set(0, lerp(0.98, -1.0, u), 0.9); scan.scale.set(E(t, w(114) + 0.02, w(114) + 0.25), 1, 1); }
    // ============================================================ 6 the jar (match cut: it stands where the bubble was, at the bubble's width)
    {
      const v = on(t, T.jar, w(57) + 0.75); jar.visible = v;
      if (v) {
        const u = clamp((t - T.jar) * 6), e = 1 - (1 - u) ** 3, out = E(t, w(57) - 0.05, w(57) + 0.6), sc = lerp(0.34, 1.26, e) * (1 - 0.25 * out), up = easeOut(seg(t, T.lid, T.lid + 0.26));
        jar.scale.setScalar(sc * (1 + 0.03 * hit(t, T.lid, 4, 7))); jar.position.set(lerp(0, 0.4, out), lerp(-0.25, 0.14, e) - 4.6 * out - 0.45 * sc, 0); jar.rotation.set(0.32, 0.25 * Math.sin((t - T.jar) * 2.4), 0.04 * hit(t, T.lid, 4, 6));
        lid.position.set(0, 1.0 + 0.36 * up + 0.025 * Math.sin((t - T.lid) * 7) * seg(t, T.lid + 0.3, T.lid + 0.5), 0); lid.rotation.set(0.16 * up, Math.PI * easeOut(seg(t, T.lid, T.lid + 0.42)) + 0.4 * seg(t, T.lid + 0.4, T.lid + 1.6), 0.2 * up);
      }
    }
    // ============================================================ 7 the clock
    {
      const v = on(t, w(57), w(66) + 0.6); clock.visible = v;
      if (v) { const p = track(t, [1.7, 0.9, -9, 0], [[w(57) + 0.02, w(57) + 0.8, [0.93, 0.32, 0, -0.18]], [w(66) - 0.1, w(66) + 0.45, [4.2, 0.6, 0, -1.2]]]), sw = E(t, w(59) - 0.02, w(60) + 0.32);
        clock.position.set(p[0], p[1] + 0.02 * Math.sin(t * 3), p[2]); clock.rotation.set(0, p[3], 0.05 * hit(t, w(60) + 0.32, 4, 6) + 0.06 * hit(t, T.c7, 5, 7)); clock.scale.setScalar(1.02 + 0.05 * Math.max(0, hit(t, w(60) + 0.3, 3, 6)));
        mh.rotation.z = -sw * (2 * Math.PI) / 3; hh.rotation.z = -(2 * Math.PI) * (10 / 12) - sw * 0.17; wedgeG.setDrawRange(0, Math.round(40 * sw) * 3); }
    }
    // ============================================================ 8 the calendar (fixed on the board's top left while the 3D camera is inside the joint)
    {
      const v = on(t, w(66) - 0.05, w(75) + 0.1); cal.visible = v;
      if (v) {
        const out = E(t, w(73) + 0.05, w(73) + 0.5), x = track(t, [-3.4], [[w(66) + 0.05, w(66) + 0.6, [-1.06]]])[0]; let tick = 0; for (const b of T.beats) tick += hit(t, b, 5, 9);
        cal.position.set(c.position.x + x - 2.6 * out, c.position.y + 0.72 + 0.02 * tick, c.position.z - 7.6); cal.rotation.set(0.05, 0.28, 0.03 * tick - 0.3 * out);
        pages.forEach((g, i) => { g.position.set(0, 0.17, 0.095 + (9 - i) * 0.006); g.rotation.set(0, 0, 0); g.visible = true;
          if (i < 4) { const u = clamp((t - T.beats[i]) / 0.24); g.rotation.x = -Math.PI * 0.97 * (1 - (1 - u) ** 2); g.visible = u < 1; }
          else { const u = clamp((t - w(73) - (i - 4) * 0.07) / 0.6); g.position.x += u * (1.2 + 0.75 * (i - 4)); g.position.y += u * (0.9 - 0.42 * (i - 4)) + 0.4 * Math.sin(u * Math.PI); g.position.z += u * 0.8 + 0.02; g.rotation.set(u * 5, u * 3, u * (2 + i)); g.scale.setScalar(1 - u * u); g.visible = u < 1; }
          if (i < 4) g.scale.setScalar(1); });
      }
    }
    // ============================================================ 14 the x-ray wall
    {
      const v = on(t, w(122) - 0.02, w(134) + 0.75); wall.visible = v; duo.forEach((d) => { d.visible = on(t, w(131) - 0.05, w(134) + 0.75); });
      if (v) {
        const sl = E(t, w(127) - 0.1, w(130) + 0.32), back = E(t, w(131) - 0.02, w(133) + 0.1), out = E(t, w(134) - 0.05, w(134) + 0.7);
        wall.position.set(0, sl * 5.6 + 0.12 * (t - w(122)) + out * 7, -11 * back); wall.rotation.set(0, 0.05 * Math.sin(t * 1.3), 0);
        plateM.color.copy(C0[0]).lerp(CP[0], back); bonesM.color.copy(C0[1]).lerp(CP[1], back); lineM.color.copy(C0[2]).lerp(CP[2], back);
        tiles.forEach((p, i) => { const col = i % 4, row = Math.floor(i / 4), d = Math.min(1.35, row * 0.1 + col * 0.045 + rand(i) * 0.1), u = seg(t, w(122) + d, w(122) + d + 0.5), e = 1 - (1 - u) ** 3; p.visible = u > 0;
          p.position.set((col - 1.5) * 0.56 + (1 - e) * (rand(i + 50) - 0.5) * 7, 1.72 - row * 0.72 + (1 - e) * (rand(i + 90) - 0.5) * 5, -13 * (1 - e)); p.rotation.set((1 - e) * 2.2 * (rand(i + 7) - 0.5), (1 - e) * 4 * (rand(i + 13) - 0.5), 0.04 * hit(t, w(122) + d + 0.42, 5, 8)); });
        duo.forEach((d, i) => { const sd = i ? 1 : -1, u = E(t, w(131) + i * 0.05, w(132) + 0.2 + i * 0.05); d.position.set(sd * lerp(0.28, 0.66, u) + sd * 3.4 * out, lerp(0.3, 0.62, u) + 0.015 * Math.sin(t * 3 + i * 2), lerp(-9, 0, u)); d.scale.setScalar(lerp(1, 1.42, u) * (1 + 0.04 * hit(t, w(133), 3, 6))); d.rotation.set(0, i ? Math.PI * 0 - 0.08 * Math.sin(t * 2) : 0.08 * Math.sin(t * 2), sd * -0.03); d.children[2].scale.x = i ? -0.56 : 0.56; });
      }
    }
    // ============================================================ 15 confetti + the crowd's heads
    conf.forEach((m, i) => { const t1 = w(138) + rand(i) * 1.9, u = t - t1, v = u >= 0 && u < 3.2 && t < w(147) + 0.55; m.visible = v; if (!v) return; m.position.set((rand(i + 30) - 0.5) * 3.9 + 0.12 * Math.sin(u * 4 + i), 2.45 - u * (1.45 + 0.5 * rand(i + 60)) - 6 * E(t, w(147) - 0.05, w(147) + 0.55), -0.9 + 0.3 * rand(i + 80)); m.rotation.set(u * (3 + 3 * rand(i + 3)), u * 2.5, i); });
    crowd.forEach((g) => { const {x, i} = g.userData as {x: number; i: number}, a = w(138) + 0.05 + 0.06 * ((i * 5) % 6), v = on(t, a, w(147) + 0.6); g.visible = v; if (!v) return; const up = popIn(t - a, 0.4) * (1 - E(t, w(147), w(147) + 0.5)); g.position.set(x, -2.75 + 0.92 * up + 0.05 * Math.abs(Math.sin(t * 6 + i * 1.7)) * up - 0.1 * (i % 2), 0.75); g.rotation.z = 0.06 * Math.sin(t * 5 + i); });
    // ============================================================ 16 the paper plane
    {
      const a = w(149) - 0.02, u = seg(t, a, a + 1.15), v = u > 0 && u < 1; plane.visible = v;
      if (v) { const e = u * u * (3 - 2 * u) * 0.5 + u * 0.5, q = (p0: number, p1: number, p2: number) => (1 - e) ** 2 * p0 + 2 * e * (1 - e) * p1 + e * e * p2, x = q(0.12, 1.5, -2.9), y = q(0.0, 1.25, 2.75), dx = 2 * (1 - e) * (1.5 - 0.12) + 2 * e * (-2.9 - 1.5), dy = 2 * (1 - e) * 1.25 + 2 * e * 1.5; plane.position.set(x, y, 0.7 + 0.6 * e); plane.scale.setScalar(lerp(0.12, 1.05, easeOut(clamp(u * 1.6)))); plane.rotation.set(-0.35, 0.5 * Math.sin(u * 7), Math.atan2(dy, dx) - Math.PI / 2, 'ZYX'); }
    }
    dots.forEach((m, i) => { const z = 9 + 4 * rand(i + 5), sp = z / 7.6; m.position.set(c.position.x + ((rand(i) - 0.5) * 4.3 + 0.16 * life(t, 4 + (i % 4), i)) * sp * 2.6, c.position.y + ((rand(i + 40) - 0.5) * 4.5 + 0.22 * life(t, 3 + (i % 5), i * 2)) * sp * 2.6, c.position.z - (z + 3) * 2.6); m.scale.setScalar((0.022 + 0.035 * rand(i + 70)) * sp * 1.25 * 2.6); m.visible = true; });
  };
  // ---------------------------------------------------------------- numbers for check27.mjs: where things land in final screen px (after update)
  const probe = (): Probe => {
    const k = 910 / (2 * Math.tan((16 * Math.PI) / 180)), v = new TH.Vector3(); s.updateMatrixWorld(true);
    const px = (q: TH.Vector3) => { const d = c.position.z - q.z; return toScreen(camNow, 520 + ((q.x - c.position.x) * k) / d, 561 - ((q.y - c.position.y) * k) / d) as [number, number]; };
    const hands = ([['A', A], ['L', L], ['R', R], ['M', M], ['P', P]] as [string, Hand][]).filter(([, h]) => h.group.visible && (h !== P || phone.visible)).map(([name, h]) => {
      const b = inner(h).children[0] as TH.Mesh, a = b.geometry.attributes.position; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, ix: [number, number] = [0, 0];
      for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(b.matrixWorld); const [x, y] = px(v); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) { y0 = y; ix = [x, y]; } if (y > y1) y1 = y; }
      return {name, box: [x0, x1, y0, y1] as [number, number, number, number], joint: px(v.copy(h.joint).applyMatrix4(h.group.matrixWorld)), index: ix};
    });
    const o: Probe = {hands};
    if (cup.visible) o.cup = Math.min(...[-0.5, 0, 0.5].map((x) => px(v.set(x, 2.02, 0).applyMatrix4(cup.matrixWorld))[1]));
    if (jar.visible) o.jar = [px(v.set(0, 0, 0.5).applyMatrix4(jar.matrixWorld))[1], px(v.set(0, 0.12, -0.4).applyMatrix4(lid.matrixWorld))[1]];
    return o;
  };
  return {scene: s, camera: c, update, probe};
};
