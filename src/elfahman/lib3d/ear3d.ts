// Cotton for the الفهمان board (#28): makeCotton(radius, length factor, seed, dirty 0..2, fuzz 0..1).
import * as T from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const n3 = (x: number, y: number, z: number) => (Math.sin(x * 1.7 + 1.3 * Math.sin(y * 1.1 + z)) + Math.sin(y * 2.3 + 1.7 * Math.sin(z * 0.9 + x)) + Math.sin(z * 1.9 + 1.1 * Math.sin(x * 1.3 + y))) / 3;
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const blob = (r: number, seed: number, amp: number, det = 5) => {
  const g0 = new T.IcosahedronGeometry(r, det * 5); g0.deleteAttribute('normal'); g0.deleteAttribute('uv'); const g = mergeVertices(g0, 1e-4), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = v.clone().multiplyScalar(2.2 / r); v.multiplyScalar(1 + amp * n3(q.x + seed, q.y, q.z) + amp * 0.35 * n3(q.x * 3, q.y * 3 + seed, q.z * 3)); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
};
// Cotton: a soft core plus thousands of thin curved fibres
export const makeCotton = (r: number, len: number, seed: number, dirty = 0, fuzz = 1) => {
  const G = new T.Group(), core = blob(r, seed, 0.12, 4); core.scale(1, 1, len);
  const white = new T.Color('#fffaf0'), amber = new T.Color('#a85c12');
  // earwax sits on the front end only (-z), the rest stays white
  const am = (z: number) => T.MathUtils.clamp(dirty * (0.15 - z) * 0.9, 0, 1), cp = core.attributes.position, cc: number[] = [], k0 = new T.Color();
  for (let i = 0; i < cp.count; i++) { k0.copy(white).lerp(amber, am(cp.getZ(i) / (r * len))); cc.push(k0.r, k0.g, k0.b); } core.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
  G.add(new T.Mesh(core, new T.MeshStandardMaterial({vertexColors: true, roughness: 0.9, emissive: '#fff0dc', emissiveIntensity: dirty ? 0.03 : 0.12})));
  const N = 11000, cv = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(0.09, 0.1, 0), new T.Vector3(0.02, 0.22, 0.05)), fg = new T.TubeGeometry(cv, 5, 0.0021, 3);
  const im = new T.InstancedMesh(fg, new T.MeshStandardMaterial({color: '#ffffff', roughness: 1, emissive: '#fff4e2', emissiveIntensity: dirty ? 0.04 : 0.22}), N), m = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), d = new T.Vector3();
  for (let i = 0; i < N; i++) {
    const a = rnd(i + seed) * Math.PI * 2, z = rnd(i * 3.3 + seed) * 2 - 1, s = Math.sqrt(1 - z * z); d.set(s * Math.cos(a), s * Math.sin(a), z);
    const e = d.clone().multiplyScalar(0.3).add(new T.Vector3(rnd(i * 7) - 0.5, rnd(i * 9) - 0.5, rnd(i * 11) - 0.5).multiplyScalar(2)).normalize();
    q.setFromUnitVectors(Y, e); q2.setFromAxisAngle(Y, rnd(i * 5) * 6.28); q.multiply(q2); const k = (0.4 + rnd(i * 13) * 0.75) * (r / 0.5) * fuzz;
    m.compose(new T.Vector3(d.x * r * 0.95, d.y * r * 0.95, d.z * r * len * 0.95), q, new T.Vector3(k, k, k)); im.setMatrixAt(i, m);
    im.setColorAt(i, white.clone().lerp(amber, am(d.z)));
  }
  G.add(im); return G;
};
