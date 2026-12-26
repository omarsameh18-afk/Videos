// Film-quality pictures that move in 3D inside the board (#28). Pictures are shown as they are (no light, no colour conversion).
// Unit: 1 = the board's full height. The board shows x -0.45..0.45, y -0.5..0.5 when the 3D camera stands at (0, 0, D0).
import * as T from 'three';
import {staticFile} from 'remotion';
export const FOV = 40, TH = 2 * Math.tan((FOV / 2) * Math.PI / 180), D0 = 1 / TH;
export const loadPic = (u: string) => new T.TextureLoader().loadAsync(staticFile(u)).then((x) => { x.colorSpace = T.NoColorSpace; x.anisotropy = 8; return x; });
const VS = 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }';
// A flat picture, h high. Keeps the picture's own transparency. dim = brightness, a = opacity (keep 1; objects enter by moving).
export const card = (map: T.Texture, h: number) => {
  const im = map.image as {width: number; height: number}, u = {m: {value: map}, dim: {value: 1}, tint: {value: new T.Color(1, 1, 1)}};
  return {mesh: new T.Mesh(new T.PlaneGeometry(h * im.width / im.height, h), new T.ShaderMaterial({uniforms: u, transparent: true, vertexShader: VS, fragmentShader: 'varying vec2 v; uniform sampler2D m; uniform float dim; uniform vec3 tint; void main(){ vec4 c = texture2D(m, v); if (c.a < .02) discard; gl_FragColor = vec4(c.rgb * dim * tint, c.a); }'})), u};
};
// A soft round shadow (put it a little behind and beside a cut-out)
export const shadow = (w: number, h: number, a = 0.35) => new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {a: {value: a}}, vertexShader: VS, fragmentShader: 'varying vec2 v; uniform float a; void main(){ float r = length(v - .5) * 2.; gl_FragColor = vec4(.10,.06,.05, a * smoothstep(1., .1, r)); }'}));
// A plain room wall with a soft light spot; c1 = light, c2 = edge
export const wall = (c1: string, c2: string, floor?: string) => new T.Mesh(new T.PlaneGeometry(2.4, 2.4), new T.ShaderMaterial({depthWrite: false, uniforms: {a: {value: new T.Color().setStyle(c1, T.LinearSRGBColorSpace)}, b: {value: new T.Color().setStyle(c2, T.LinearSRGBColorSpace)}, f: {value: new T.Color().setStyle(floor ?? c2, T.LinearSRGBColorSpace)}, fl: {value: floor ? 1 : 0}}, vertexShader: VS,
  fragmentShader: 'varying vec2 v; uniform vec3 a, b, f; uniform float fl; void main(){ vec2 p = (v - .5) * 2.4; vec3 c = mix(a, b, smoothstep(.05, .85, length(p - vec2(-.05, .14)))); float k = fl * smoothstep(-.235, -.245, p.y); c = mix(c, f * (1. - .25 * smoothstep(.0, .6, abs(p.x))), k); gl_FragColor = vec4(c, 1.); }'}));
export type TunnelOpt = {w?: number; h?: number; c: [number, number]; r: [number, number]; far: number; // tunnel centre and mouth radii in picture px; far = nearest radius (0..1) that still gets deeper
  obj?: {c: [number, number]; r: [number, number]; d: number; bulge?: number; soft?: [number, number]}}; // one object in the tunnel at a fixed depth
export type TunnelPose = {on?: number; lit?: number; aim?: [number, number]; flow?: number; push?: number; glow?: number; eye: [number, number, number]; rot?: [number, number, number]};
// A tunnel picture on a real depth mesh. From eye [0,0,0] it looks exactly like the picture, 1:1 with the board's height.
export const tunnel = (map: T.Texture, o: TunnelOpt) => {
  const w = o.w ?? 720, h = o.h ?? 1280, NX = 200, NY = 356, H = TH * (906 / 910), W = H * w / h, P: number[] = [], UV: number[] = [], K: number[] = [], I: number[] = [];
  const sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const u = i / NX, v = j / NY, x = u * w, y = v * h, rho = Math.hypot((x - o.c[0]) / o.r[0], (y - o.c[1]) / o.r[1]); let d = 1.35 / Math.max(o.far, rho), k = 0;
    if (o.obj) { const q = Math.hypot((x - o.obj.c[0]) / o.obj.r[0], (y - o.obj.c[1]) / o.obj.r[1]), s = o.obj.soft ?? [0.8, 1.25]; k = 1 - sm(s[0], s[1], q); d = d * (1 - k) + (o.obj.d - (o.obj.bulge ?? 0.28) * Math.sqrt(Math.max(0, 1 - q * q))) * k; }
    P.push((u - 0.5) * W * d, (0.5 - v) * H * d, -d); UV.push(u, 1 - v); K.push(k, d, rho);
    if (i < NX && j < NY) { const a = j * (NX + 1) + i; I.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('k', new T.Float32BufferAttribute(K, 3)); g.setIndex(I);
  const u = {m: {value: map}, on: {value: 1}, lit: {value: 1}, tc: {value: new T.Vector2()}, flow: {value: 0}, fa: {value: 0}, push: {value: 0}, c: {value: new T.Vector2(o.c[0] / w, 1 - o.c[1] / h)}};
  const mesh = new T.Mesh(g, new T.ShaderMaterial({side: T.DoubleSide, uniforms: u,
    vertexShader: 'attribute vec3 k; uniform float push; varying vec2 v; varying vec3 w; void main(){ v = uv; w = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0., 0., push * k.x * -position.z), 1.); }',
    fragmentShader: `varying vec2 v; varying vec3 w; uniform sampler2D m; uniform float on, lit, flow, fa; uniform vec2 tc, c;
      void main(){ vec3 t = texture2D(m, v).rgb;
      if (fa > 0.) { float p1 = fract(flow), p2 = fract(flow + .5), s = .22; vec2 d = v - c; vec3 a = texture2D(m, c + d * (1. - s * (p1 - .5))).rgb, b = texture2D(m, c + d * (1. - s * (p2 - .5))).rgb; t = mix(t, mix(a, b, abs(p1 - .5) * 2.), fa * smoothstep(.42, .60, w.z)); }
      float lum = dot(t, vec3(.3,.59,.11)); vec3 dk = t * mix(vec3(.42,.26,.24), vec3(.30,.13,.12), smoothstep(1.2,3.,w.y)); float ck = w.x * smoothstep(.30,.52,lum - (t.r - t.b) * .55); dk = mix(dk, vec3(.02,.012,.012) + vec3(lum) * vec3(.13,.10,.10), w.x * .55 + ck * .45);
      float spot = smoothstep(1.25, .1, length((v - vec2(.5 + tc.x, .52 + tc.y)) * vec2(1., 1.35))); gl_FragColor = vec4(mix(dk, t * (.5 + .5 * spot), lit) * on, 1.); }`}));
  return {mesh, set: (p: TunnelPose, cam: T.PerspectiveCamera) => { u.on.value = p.on ?? 1; u.lit.value = p.lit ?? 1; u.tc.value.set(...(p.aim ?? [0, 0])); u.fa.value = p.flow == null ? 0 : 1; u.flow.value = p.flow ?? 0; u.push.value = p.push ?? 0; cam.position.set(...p.eye); cam.rotation.set(...(p.rot ?? [0, 0, 0])); }};
};
// The head's cross-section with a red glow. a: at the ear canal, b: through the bone, c: along the membrane only (each 0..1). The brain is never tinted.
export const section = (map: T.Texture) => {
  const u = {m: {value: map}, g: {value: new T.Vector3()}, t: {value: 0}, scan: {value: 0}}, h = 906 / 910;
  const mesh = new T.Mesh(new T.PlaneGeometry(h * 720 / 1280, h), new T.ShaderMaterial({uniforms: u, vertexShader: VS, fragmentShader: `varying vec2 v; uniform sampler2D m; uniform vec3 g; uniform float t, scan;
    float sg(vec2 p, vec2 a, vec2 b, float e){ vec2 d = b - a; float h = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return length(p - a - d * min(h, e)); }
    void main(){ vec3 c = texture2D(m, v).rgb; vec2 p = vec2(v.x, 1. - v.y) * vec2(720., 1280.); float pu = .85 + .15 * sin(t * 6.);
      float A = g.x * smoothstep(105. * g.x + 8., 10., length((p - vec2(330., 700.)) * vec2(.62, 1.)));
      float B = step(.001, g.y) * smoothstep(46., 6., sg(p, vec2(300., 640.), vec2(262., 505.), g.y));
      float M = 1e3, L = g.z * 3.; M = min(M, sg(p, vec2(262., 484.), vec2(383., 396.), clamp(L, 0., 1.))); M = min(M, sg(p, vec2(383., 396.), vec2(452., 270.), clamp(L - 1., 0., 1.)) + step(L, 1.) * 1e3); M = min(M, sg(p, vec2(262., 484.), vec2(20., 478.), clamp(L * .6, 0., 1.)));
      float C = step(.001, g.z) * smoothstep(22., 4., M);
      vec3 sc = vec3(dot(c, vec3(.3,.59,.11))) * vec3(.62, .86, 1.12); sc = pow(sc, vec3(1.25)); c = mix(c, sc, scan);
      float q = clamp(max(A, max(B, C)) * pu, 0., 1.); gl_FragColor = vec4(mix(c, vec3(1., .16, .08) * (.55 + .6 * dot(c, vec3(.33))), q * .82), 1.); }`}));
  return {mesh, u};
};
