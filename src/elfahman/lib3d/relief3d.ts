// Living 3D pictures (#29): a picture on a real relief mesh (depth map), warped in the vertex shader, with muscles that glow, beat and fall asleep.
// From k.home() it looks exactly like the picture; any small camera move shows real depth. Pure functions of the frame, nothing carried over.
// Unit and camera as in pic3d.ts: 1 = the board's height, camera at (0, 0, D0).
import * as T from 'three';
import {D0} from './pic3d';
// one glowing muscle: centre and radii in picture px, beat 0..1 (one squeeze), awake 0 (asleep, dull) .. 1
export type Muscle = {c: [number, number]; r: [number, number]};
export type ReliefOpt = {h: number; cutout?: boolean; y?: number; relief?: number; depth?: T.Texture; bulge?: string; muscles?: Muscle[]; warp?: string; paint?: string; uniforms?: Record<string, {value: unknown}>};
const N0 = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); N0.needsUpdate = true;
export const relief = (map: T.Texture, o: ReliefOpt) => {
  const im = map.image as {width: number; height: number}, W = im.width, H = im.height, ms = o.muscles ?? [];
  const u: Record<string, {value: any}> = {m: {value: map}, d: {value: o.depth ?? N0}, t: {value: 0}, dim: {value: 1}, cut: {value: o.depth ? 1 : 0}, co: {value: o.cutout ? 1 : 0}, sz: {value: new T.Vector2(W, H)}, D0: {value: D0}, R: {value: o.relief ?? 0.1}, S: {value: o.h / H},
    mc: {value: [0, 1].map((i) => new T.Vector4(...(ms[i] ? [...ms[i].c, ...ms[i].r] : [0, 0, 1, 1]) as [number, number, number, number]))}, beat: {value: new T.Vector2()}, awake: {value: new T.Vector2(1, 1)}, has: {value: new T.Vector2(ms[0] ? 1 : 0, ms[1] ? 1 : 0)}, ...(o.uniforms ?? {})};
  const decl = Object.keys(o.uniforms ?? {}).map((k) => `uniform float ${k};`).join('\n');
  const g = new T.PlaneGeometry(1, 1, 220, Math.round(220 * H / W));
  const mesh = new T.Mesh(g, new T.ShaderMaterial({uniforms: u, side: T.DoubleSide, transparent: !!o.cutout,
    vertexShader: `varying vec2 v; uniform sampler2D d; uniform vec2 sz, beat, has; uniform vec4 mc[2]; uniform float t, R, S, D0; ${decl}
      void main(){ v = uv; vec2 p = vec2(uv.x, 1. - uv.y) * sz; vec4 q = texture2D(d, uv); float z = q.r; vec2 o = vec2(0.); vec2 p0 = p;
      for (int i = 0; i < 2; i++) { float hs = i == 0 ? has.x : has.y, b = i == 0 ? beat.x : beat.y; vec2 e = (p - mc[i].xy) / (mc[i].zw * 1.7); float k = hs * exp(-dot(e, e) * 1.6); o += (p - mc[i].xy) * vec2(.085, .03) * b * k; z += .35 * b * k; }
      ${o.bulge ?? ''} ${o.warp ?? ''}
      p += o; vec2 w = vec2(p.x - sz.x * .5, sz.y * .5 - p.y) * S; z *= R; w *= (D0 - z) / D0;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(w, z, 1.); }`,
    fragmentShader: `varying vec2 v; uniform sampler2D m, d; uniform vec2 sz, beat, awake, has; uniform vec4 mc[2]; uniform float t, dim, cut, co; ${decl}
      void main(){ vec2 p = vec2(v.x, 1. - v.y) * sz, s = v; vec4 q = texture2D(d, v); vec3 c = texture2D(m, s).rgb;
      for (int i = 0; i < 2; i++) { float hs = i == 0 ? has.x : has.y, b = i == 0 ? beat.x : beat.y, a = i == 0 ? awake.x : awake.y; vec2 e = (p - mc[i].xy) / (mc[i].zw * 1.35); float k = hs * smoothstep(1.25, .75, length(e)) * (cut > .5 ? smoothstep(.55, .95, q.b) : 1.);
        float red = k * smoothstep(.10, .34, c.r - max(c.g, c.b) * .92), blu = k * smoothstep(.04, .22, c.b - c.r * .85); float l = dot(c, vec3(.3, .59, .11));
        vec3 sl = vec3(l) * vec3(.62, .50, .58) * .85; c = mix(c, sl, (red * .92 + blu * .55) * (1. - a));
        c += (red * vec3(.85, .22, .12) + k * vec3(.10, .015, .01)) * b * a * .62; float wv = pow(.5 + .5 * sin(p.y * .016 * 2048. / sz.y + t * 9.), 6.); c += blu * vec3(.35, .30, .9) * wv * a * .55; }
      ${o.paint ?? ''}
      float al = mix(1., smoothstep(.35, .8, q.b), co); if (al < .01) discard; gl_FragColor = vec4(c * dim, al); }`}));
  mesh.position.y = o.y ?? 0; mesh.frustumCulled = false;
  return {mesh, u, W, H, S: o.h / H, set: (p: Record<string, number>) => { for (const k in p) if (u[k]) u[k].value = p[k]; }};
};
// picture px -> scene units (for objects that sit on a picture)
export const at = (r: {W: number; H: number; S: number}, x: number, y: number, z = 0): [number, number, number] => { const k = (D0 - z) / D0; return [(x - r.W / 2) * r.S * k, (r.H / 2 - y) * r.S * k, z]; };
// one squeeze per bounce: 0..1, quick in, slower out
export const beatAt = (t: number, f = 2.2) => { const p = ((t * f) % 1 + 1) % 1; return p < 0.22 ? Math.sin(p / 0.22 * Math.PI / 2) : Math.pow(1 - (p - 0.22) / 0.78, 2.2); };
export const rnd = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
// real 3D red blood cells (biconcave discs)
export const cells = (n: number, r: number) => {
  const pts: T.Vector2[] = [], M = 14; for (let i = 0; i <= M; i++) { const a = -Math.PI / 2 + Math.PI * i / M; pts.push(new T.Vector2(0.72 + 0.28 * Math.cos(a), 0.27 * Math.sin(a))); }
  const prof = [new T.Vector2(0.001, -0.10), new T.Vector2(0.35, -0.15), ...pts, new T.Vector2(0.35, 0.15), new T.Vector2(0.001, 0.10)], g = new T.LatheGeometry(prof, 34); g.scale(r, r, r); g.computeVertexNormals();
  const mesh = new T.InstancedMesh(g, new T.MeshPhysicalMaterial({color: '#d8231f', roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.3, emissive: '#5a0508', emissiveIntensity: 0.55}), n), o = new T.Object3D(); mesh.frustumCulled = false;
  return {mesh, n, put: (i: number, x: number, y: number, z: number, a: number, s = 1) => { o.position.set(x, y, z); o.rotation.set(a * 1.1 + i, a * 0.8 + i * 2.1, a * 0.6); o.scale.setScalar(s); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }, done: () => { mesh.instanceMatrix.needsUpdate = true; }};
};
