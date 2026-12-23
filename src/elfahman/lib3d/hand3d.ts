// 3D cartoon hand for the الفهمان board. The generic-hand model (MIT, @webxr-input-profiles/assets) is posed on the CPU and smoothed
// with 2 levels of Loop subdivision every frame, so close-ups stay round. Everything is a pure function of the arguments of pose().
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

const g3 = new T.DataTexture(new Uint8Array([150, 150, 150, 255, 212, 212, 212, 255, 255, 255, 255, 255]), 3, 1);
g3.minFilter = g3.magFilter = T.NearestFilter; g3.needsUpdate = true;
export const toon = (color: string, o: object = {}) => new T.MeshToonMaterial({color, gradientMap: g3, ...o});
export const INK3 = 0x2a150c;
// inverted-hull outline: w = thickness in the mesh's own units
export const hull = (w: number, o: object = {}) => {
  const m = new T.MeshBasicMaterial({color: INK3, side: T.BackSide, ...o});
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${w.toFixed(6)};`); };
  m.customProgramCacheKey = () => 'hull' + w;
  return m;
};
export const FINGERS = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'] as const;
const SEG = ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'];

type Level = {n: number; idx: number[][]; w: number[][]; tri: number[]};
const loopLevel = (n: number, tri: number[]): Level => {
  const key = (a: number, b: number) => (a < b ? a * 1e6 + b : b * 1e6 + a);
  const E = new Map<number, {a: number; b: number; opp: number[]; id: number}>();
  for (let f = 0; f < tri.length; f += 3) for (let e = 0; e < 3; e++) {
    const a = tri[f + e], b = tri[f + ((e + 1) % 3)], c = tri[f + ((e + 2) % 3)], k = key(a, b);
    if (!E.has(k)) E.set(k, {a, b, opp: [], id: 0}); E.get(k)!.opp.push(c);
  }
  const nb: Set<number>[] = Array.from({length: n}, () => new Set()), bd: number[][] = Array.from({length: n}, () => []);
  let id = n; for (const e of E.values()) { e.id = id++; nb[e.a].add(e.b); nb[e.b].add(e.a); if (e.opp.length !== 2) { bd[e.a].push(e.b); bd[e.b].push(e.a); } }
  const idx: number[][] = [], w: number[][] = [];
  for (let v = 0; v < n; v++) {
    if (bd[v].length) { idx.push([v, ...bd[v]]); w.push([0.75, ...bd[v].map(() => 0.25 / bd[v].length)]); continue; }
    const N = [...nb[v]], k = N.length, c = 3 / 8 + Math.cos((2 * Math.PI) / k) / 4, be = (5 / 8 - c * c) / k;
    idx.push([v, ...N]); w.push([1 - k * be, ...N.map(() => be)]);
  }
  for (const e of E.values()) if (e.opp.length === 2) { idx.push([e.a, e.b, e.opp[0], e.opp[1]]); w.push([3 / 8, 3 / 8, 1 / 8, 1 / 8]); } else { idx.push([e.a, e.b]); w.push([0.5, 0.5]); }
  const out: number[] = [];
  for (let f = 0; f < tri.length; f += 3) {
    const [a, b, c] = [tri[f], tri[f + 1], tri[f + 2]], ab = E.get(key(a, b))!.id, bc = E.get(key(b, c))!.id, ca = E.get(key(c, a))!.id;
    out.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  return {n: id, idx, w, tri: out};
};
const applyLevel = (L: Level, p: Float32Array) => {
  const o = new Float32Array(L.n * 3);
  for (let i = 0; i < L.n; i++) { const I = L.idx[i], W = L.w[i]; let x = 0, y = 0, z = 0; for (let j = 0; j < I.length; j++) { const k = I[j] * 3, w = W[j]; x += p[k] * w; y += p[k + 1] * w; z += p[k + 2] * w; } o[i * 3] = x; o[i * 3 + 1] = y; o[i * 3 + 2] = z; }
  return o;
};

type Src = {pos: Float32Array; si: number[]; sw: number[]; L1: Level; L2: Level; rest: Record<string, T.Vector3>; bones: string[]};
let srcP: Promise<Src> | null = null;
export const loadHand = (url: string) => (srcP ??= (async () => {
  const g = (await new GLTFLoader().loadAsync(url)).scene; g.updateMatrixWorld(true);
  let mesh: T.SkinnedMesh | null = null; g.traverse((n) => { if ((n as T.SkinnedMesh).isSkinnedMesh) mesh = n as T.SkinnedMesh; });
  const m = mesh as unknown as T.SkinnedMesh, G = m.geometry, P = G.attributes.position, SI = G.attributes.skinIndex, SW = G.attributes.skinWeight;
  const map = new Map<string, number>(), rm: number[] = [], pos: number[] = [], si: number[] = [], sw: number[] = [], v = new T.Vector3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); // rest pose in world space
    const k = [v.x, v.y, v.z].map((x) => Math.round(x * 1e5)).join();
    if (!map.has(k)) { map.set(k, pos.length / 3); pos.push(v.x, v.y, v.z); for (let j = 0; j < 4; j++) { si.push(SI.getComponent(i, j)); sw.push(SW.getComponent(i, j)); } }
    rm.push(map.get(k)!);
  }
  const tri: number[] = [], ix = G.index!;
  for (let f = 0; f < ix.count; f += 3) { const a = rm[ix.getX(f)], b = rm[ix.getX(f + 1)], c = rm[ix.getX(f + 2)]; if (a !== b && b !== c && a !== c) tri.push(a, b, c); }
  const rest: Record<string, T.Vector3> = {}; g.traverse((n) => { if (n.name) rest[n.name] = new T.Vector3().setFromMatrixPosition(n.matrixWorld); });
  const L1 = loopLevel(pos.length / 3, tri), L2 = loopLevel(L1.n, L1.tri);
  return {pos: new Float32Array(pos), si, sw, L1, L2, rest, bones: m.skeleton.bones.map((b) => b.name)};
})());

export type HandPose = {
  curl?: [number, number, number, number, number]; // thumb..pinky, 0 = straight, 1 = closed fist
  spread?: number;  // sideways sway of the fingers (radians, small)
  pull?: number;    // 0..1: opens the gap in the index finger's middle joint
  xray?: number;    // 0..1: the skin turns see-through, the bones appear
  fluid?: number;   // 0..1: the fluid blob in that joint
  cavity?: number;  // 0..1.2: the bubble (cavity) in the fluid
  t?: number;       // seconds, only for tiny idle life
};
export type Hand = {group: T.Group; pose: (p: HandPose) => void; joint: T.Vector3};
const PULL = 0.0062; // metres at pull = 1

// mirror = a LEFT hand. sleeve = cuff colour. group space: palm height ≈ 1.7 units, fingers point to +Y, the BACK of the hand faces +Z.
export const makeHand = (S: Src, o: {skin?: string; sleeve?: string; mirror?: boolean; bangle?: boolean} = {}): Hand => {
  const skinC = new T.Color(o.skin ?? '#C98252'), xC = new T.Color('#F4B48C');
  const g = new T.Group(); // model space (metres): fingers to -Y, back of the hand to +X
  const group = new T.Group(), fit = new T.Group(); group.add(fit); fit.add(g);
  fit.scale.setScalar(17); fit.matrixAutoUpdate = true;
  g.matrixAutoUpdate = false;
  // model -> group: (x, y, z) -> (z, -y, x), a rotation (det = +1): back of the hand (+X) to +Z, fingers (-Y) to +Y
  g.matrix.set(0, 0, o.mirror ? -1 : 1, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1);
  g.matrix.multiply(new T.Matrix4().makeTranslation(-0.0199, 0.0279, -0.0055)); g.matrixWorldNeedsUpdate = true;

  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(S.L2.n * 3), 3)); geo.setIndex(S.L2.tri);
  const skin = toon('#fff', {transparent: true}), line = hull(0.00095, {transparent: true});
  const body = new T.Mesh(geo, skin), out = new T.Mesh(geo, line); body.renderOrder = 0; out.renderOrder = 1; body.frustumCulled = out.frustumCulled = false; g.add(body, out);

  const P = (k: string) => S.rest[k];
  const Y = new T.Vector3(0, 1, 0);
  const boneM = toon('#FFF0D2', {transparent: true}), boneL = hull(0.00055, {transparent: true});
  const parts: {G: T.Object3D; M: T.Matrix4; k: string}[] = [];
  const addPart = (G: T.Object3D, M: T.Matrix4, k: string) => { G.matrixAutoUpdate = false; g.add(G); parts.push({G, M, k}); };
  const bones: T.Object3D[] = [];
  const bone = (a: string, b: string, w: number) => {
    const len = P(a).distanceTo(P(b)), q: T.Vector2[] = [];
    for (let i = 0; i <= 120; i++) { const y = i / 120, e = Math.pow(Math.abs(y - 0.5) * 2, 5), d = Math.min(y, 1 - y); let r = w * (0.52 + 0.5 * e); if (d < 0.09) r *= Math.sqrt(1 - (1 - d / 0.09) ** 2); q.push(new T.Vector2(Math.max(r, 1e-6), y * len * 0.92 + len * 0.04)); }
    const G = new T.Group(), lg = new T.LatheGeometry(q, 32), m = new T.Mesh(lg, boneM), l = new T.Mesh(lg, boneL); m.renderOrder = -2; l.renderOrder = -3; G.add(m, l); bones.push(G);
    addPart(G, new T.Matrix4().compose(P(a), new T.Quaternion().setFromUnitVectors(Y, P(b).clone().sub(P(a)).normalize()), new T.Vector3(1, 1, 1)), a);
  };
  for (const f of FINGERS.slice(1)) { bone(f + '-metacarpal', f + '-phalanx-proximal', 0.0062); [0.0058, 0.0052, 0.0044].forEach((w, i) => bone(`${f}-${SEG[i]}`, `${f}-${SEG[i + 1]}`, w)); }
  bone('thumb-metacarpal', 'thumb-phalanx-proximal', 0.0066); bone('thumb-phalanx-proximal', 'thumb-phalanx-distal', 0.006); bone('thumb-phalanx-distal', 'thumb-tip', 0.005);
  const nailM = toon('#F3C6A5', {transparent: true});
  for (const f of FINGERS) {
    const th = f === 'thumb', a = P(f + '-phalanx-distal'), b = P(f + '-tip'), d = b.clone().sub(a).normalize(), up = new T.Vector3(1, 0, th ? -0.6 : 0);
    up.addScaledVector(d, -up.dot(d)).normalize();
    const M = new T.Matrix4().makeBasis(up, d, new T.Vector3().crossVectors(up, d)); M.setPosition(a.clone().lerp(b, 0.72).addScaledVector(up, th ? 0.0056 : 0.0044)); M.scale(new T.Vector3(0.0016, 0.0054, 0.0042));
    const G = new T.Group(); G.add(new T.Mesh(new T.SphereGeometry(1, 28, 20), nailM)); addPart(G, M, f + '-phalanx-distal');
  }
  if (o.sleeve) {
    const q = [[0.0285, 0], [0.0325, 0.002], [0.0335, 0.012], [0.031, 0.0145], [0.033, 0.019], [0.036, 0.09]].map(([r, y]) => new T.Vector2(r, y));
    const lg = new T.LatheGeometry(q, 48), G = new T.Group(); G.add(new T.Mesh(lg, toon(o.sleeve, {side: T.DoubleSide})), new T.Mesh(lg, hull(0.0009))); G.position.set(0.0365, 0.047, 0.008); G.scale.set(0.78, 1, 1); g.add(G);
    if (o.bangle) { const r = new T.TorusGeometry(0.0262, 0.0022, 16, 60), B = new T.Group(); B.add(new T.Mesh(r, toon('#F6C445')), new T.Mesh(r, hull(0.0007))); B.rotation.x = Math.PI / 2; B.position.set(0.0365, 0.041, 0.006); B.scale.set(0.8, 1.02, 1); g.add(B); }
  }
  // the joint that cracks: middle joint of the index finger
  const J = 'index-finger-phalanx-intermediate', pj = P(J), dir = P('index-finger-phalanx-distal').clone().sub(pj).normalize();
  const jg = new T.Group(); g.add(jg);
  const fluid = new T.Mesh(new T.SphereGeometry(0.0085, 48, 32), new T.MeshPhongMaterial({color: 0x35b9e6, transparent: true, opacity: 0.5, shininess: 140, depthWrite: false, depthTest: false})); fluid.renderOrder = 3;
  const cav = new T.Mesh(new T.SphereGeometry(0.0043, 40, 28), new T.MeshPhongMaterial({color: 0xffffff, emissive: 0xffd23f, emissiveIntensity: 0.55, transparent: true, opacity: 0.95, shininess: 200, depthTest: false})); cav.renderOrder = 4; jg.add(fluid, cav);

  const joint = new T.Vector3(), restInv = S.rest;
  const pose = (p: HandPose) => {
    const {curl = [0, 0, 0, 0, 0], spread = 0, pull = 0, xray = 0, fluid: fl = 0, cavity = 0, t = 0} = p, D: Record<string, T.Matrix4> = {}, X = new T.Matrix4(), ax = new T.Vector3();
    const about = (q: T.Vector3, a: T.Vector3, r: number) => new T.Matrix4().makeTranslation(q.x, q.y, q.z).multiply(X.makeRotationAxis(a, r).clone()).multiply(new T.Matrix4().makeTranslation(-q.x, -q.y, -q.z));
    FINGERS.forEach((f, i) => {
      let A = new T.Matrix4(); const names = i === 0 ? ['metacarpal', 'phalanx-proximal', 'phalanx-distal'] : SEG.slice(0, 3);
      names.forEach((s, j) => {
        const q = restInv[`${f}-${s}`];
        if (i === 0) { const d = restInv['thumb-tip'].clone().sub(restInv['thumb-metacarpal']).normalize(); ax.set(1, 0, 0).cross(d).normalize(); A = A.clone().multiply(about(q, ax, curl[0] * [0.35, 0.5, 0.7][j])); if (j === 0) A.multiply(about(q, ax.set(1, 0, 0), curl[0] * 0.45)); }
        else { A = A.clone().multiply(about(q, ax.set(0, 0, 1), -curl[i] * [1.35, 1.75, 1.1][j])); if (j === 0) A.multiply(about(q, ax.set(1, 0, 0), spread * (i - 2.5) * 0.5)); }
        const Q = A.clone(); if (i === 1 && j >= 1) Q.multiply(new T.Matrix4().makeTranslation(dir.x * PULL * pull, dir.y * PULL * pull, dir.z * PULL * pull));
        D[`${f}-${s}`] = Q; if (j === 2) D[`${f}-tip`] = Q;
      });
    });
    // skin on the CPU, then 2 levels of Loop subdivision
    const n = S.pos.length / 3, o1 = new Float32Array(n * 3), v = new T.Vector3(), r = new T.Vector3(), mats = S.bones.map((b) => D[b] ?? null);
    for (let i = 0; i < n; i++) { v.set(S.pos[i * 3], S.pos[i * 3 + 1], S.pos[i * 3 + 2]); let x = 0, y = 0, z = 0; for (let j = 0; j < 4; j++) { const w = S.sw[i * 4 + j]; if (!w) continue; const M = mats[S.si[i * 4 + j]]; r.copy(v); if (M) r.applyMatrix4(M); x += r.x * w; y += r.y * w; z += r.z * w; } o1[i * 3] = x; o1[i * 3 + 1] = y; o1[i * 3 + 2] = z; }
    (geo.attributes.position as T.BufferAttribute).copyArray(applyLevel(S.L2, applyLevel(S.L1, o1))); geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    for (const q of parts) { q.G.matrix.copy(q.M); if (D[q.k]) q.G.matrix.premultiply(D[q.k]); q.G.matrixWorldNeedsUpdate = true; }
    // X-ray: depth writing on the skin stays ON (turning it off makes the hand black during the fade)
    skin.color.copy(skinC).lerp(xC, xray); skin.emissive.copy(xC).multiplyScalar(0.35 * xray); skin.opacity = 1 - 0.62 * xray; line.opacity = 1 - 0.45 * xray; nailM.opacity = 1 - xray;
    boneM.opacity = boneL.opacity = Math.min(1, xray * 1.6); for (const b of bones) b.visible = xray > 0.01;
    const q = D['index-finger-phalanx-proximal'];
    joint.copy(pj).addScaledVector(dir, (PULL * pull) / 2).applyMatrix4(q); jg.position.copy(joint); jg.quaternion.setFromUnitVectors(Y, dir).premultiply(new T.Quaternion().setFromRotationMatrix(q));
    const wob = 1 + 0.03 * Math.sin(t * 7); fluid.visible = fl > 0.01; fluid.material.opacity = 0.5 * fl; fluid.scale.set(1.05 * wob, (0.62 + 0.46 * pull) / wob, 1.05 * wob);
    cav.visible = cavity * fl > 0.01; cav.material.opacity = 0.95 * Math.min(1, fl); // never visible without the fluid / x-ray
    cav.scale.set(1.05 * cavity, 0.72 * cavity, 1.05 * cavity);
    joint.applyMatrix4(g.matrix).multiplyScalar(17); // -> group space
  };
  return {group, pose, joint};
};

// red "crack" lines that fly out of a point and fade. dt = seconds since the crack; lies in the XY plane of its parent, so add it to the scene, not to the hand.
export const makeBurst = (n = 12, color = 0xff5a4e) => {
  const group = new T.Group(), m = new T.MeshBasicMaterial({color, transparent: true, depthTest: false}), g = new T.CapsuleGeometry(0.022, 0.16, 6, 12), rays: T.Mesh[] = [];
  for (let i = 0; i < n; i++) { const r = new T.Mesh(g, m); r.renderOrder = 6; group.add(r); rays.push(r); }
  const set = (dt: number, at: T.Vector3, size = 1) => {
    const u = dt / 0.45; group.visible = u >= 0 && u < 1; if (!group.visible) return; const e = 1 - (1 - u) ** 3; m.opacity = 1 - u; group.position.copy(at); group.scale.setScalar(size);
    rays.forEach((r, i) => { const a = (i / n) * Math.PI * 2, d = 0.3 + 0.28 * e; r.position.set(Math.sin(a) * d, Math.cos(a) * d, 0.3); r.rotation.z = -a; });
  };
  return {group, set};
};
