import React from 'react';
import {AbsoluteFill, Composition, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import * as T from 'three';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {INK, seg} from '../../../../../src/elfahman/lib/anim';
import {Cam, CamKey, Layer, camAt} from '../../../../../src/elfahman/lib/camera';
import {DESK_SCREEN_Y, SetBack, SetFront} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character} from '../../../../../src/elfahman/lib/Character';
import {BOARD, Board3D, Stage} from '../../../../../src/elfahman/lib3d/Board3D';
import {makeCotton} from '../../../../../src/elfahman/lib3d/ear3d';
const FPS = 30, CS = 0.42, SS = (u: number) => u * u * u * (u * (6 * u - 15) + 10), R = (t: number, a: number, b: number) => SS(seg(t, a, b));
const CAM0: Cam = {x: 520, y: 860, z: 180}, INSIDE: Cam = {x: 520, y: 561, z: 556}, KEYS: CamKey[] = [[2.7, 3.7, INSIDE]];
const FOV = 40, TH = 2 * Math.tan((FOV / 2) * Math.PI / 180); // the board's height at distance 1
const load = (u: string) => new T.TextureLoader().loadAsync(staticFile(u)).then((x) => { x.colorSpace = T.NoColorSpace; x.anisotropy = 8; return x; });
const build = async (): Promise<Stage> => {
  const [earT, canT] = await Promise.all([load('elfahman/28/ear.png'), load('elfahman/28/canal.png')]), s = new T.Scene(); s.background = new T.Color('#120604');
  const raw = (map: T.Texture) => new T.ShaderMaterial({uniforms: {m: {value: map}, dim: {value: 1}}, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform sampler2D m; uniform float dim; void main(){ gl_FragColor = vec4(texture2D(m, v).rgb * dim, 1.); }'});
  // picture 1: the ear, as big as the board is high (1 unit = the board's height)
  const A = new T.Group(), em = raw(earT); const pic = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), em); pic.position.y = 0.046; A.add(pic); s.add(A);
  const hole = new T.Vector3((524 / 1024 - 0.5) * 1.1, (0.5 - 438 / 1024) * 1.1 + 0.046, 0);
  const sw = new T.Group(), tip = makeCotton(0.029, 1.75, 8, 0, 0.42), dir = new T.Vector3(0.62, -0.1, 0.62).normalize(); tip.position.z = 0.044;
  const st = new T.Mesh(new T.CylinderGeometry(0.0085, 0.0085, 1.4, 24), new T.MeshStandardMaterial({color: '#fbfaf6', roughness: 0.5, emissive: '#6b675e', emissiveIntensity: 0.5})); st.rotation.x = Math.PI / 2; st.position.z = 0.76; sw.add(tip, st); sw.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir); A.add(sw);
  s.add(new T.HemisphereLight(0xffffff, 0xd8a080, 1.5)); const l = new T.DirectionalLight(0xfff4e4, 2.4); l.position.set(-1, 2, 2.5); s.add(l);
  // picture 2: the canal as a real depth mesh; from the start position it looks exactly like the picture
  const NX = 200, NY = 356, H = TH * (906 / 910), W = H * 720 / 1280, P: number[] = [], UV: number[] = [], K: number[] = [], I: number[] = [], sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const u = i / NX, v = j / NY, x = u * 720, y = v * 1280, rho = Math.hypot((x - 372) / 330, (y - 520) / 560), wall = 1.35 / Math.max(0.47, rho);
    const q = Math.hypot((x - 356) / 205, (y - 626) / 180), k = 1 - sm(0.8, 1.25, q), d = wall * (1 - k) + (2.05 - 0.28 * Math.sqrt(Math.max(0, 1 - q * q))) * k;
    P.push((u - 0.5) * W * d, (0.5 - v) * H * d, -d); UV.push(u, 1 - v); K.push(k, d);
    if (i < NX && j < NY) { const a = j * (NX + 1) + i; I.push(a, a + NX + 1, a + 1, a + 1, a + NX + 1, a + NX + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('k', new T.Float32BufferAttribute(K, 2)); g.setIndex(I);
  const cm = new T.ShaderMaterial({side: T.DoubleSide, uniforms: {m: {value: canT}, on: {value: 0}, lit: {value: 0}, tc: {value: new T.Vector2()}},
    vertexShader: 'attribute vec2 k; varying vec2 v, w; void main(){ v = uv; w = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 v, w; uniform sampler2D m; uniform float on, lit; uniform vec2 tc; void main(){ vec3 c = texture2D(m, v).rgb; float lum = dot(c, vec3(.3,.59,.11));
      vec3 dark = c * mix(vec3(.42,.26,.24), vec3(.30,.13,.12), smoothstep(1.2,3.,w.y)); float ck = w.x * smoothstep(.30,.52,lum - (c.r - c.b) * .55); dark = mix(dark, vec3(.02,.012,.012) + vec3(lum) * vec3(.13,.10,.10), w.x * .55 + ck * .45);
      float spot = smoothstep(1.25, .1, length((v - vec2(.5 + tc.x, .52 + tc.y)) * vec2(1., 1.35))); vec3 lt = c * (.42 + .56 * spot); gl_FragColor = vec4(mix(dark, lt, lit) * on, 1.); }`});
  const C = new T.Mesh(g, cm); s.add(C);
  const c = new T.PerspectiveCamera(FOV, 1, 0.002, 60), D0 = 1 / TH;
  return {scene: s, camera: c, update: (t) => {
    const ins = t >= 3.85; A.visible = !ins; C.visible = ins;
    if (!ins) {
      const z = R(t, 2.75, 3.85), p = 0.5 - 0.5 * Math.cos(t * 7.2), out = R(t, 2.3, 2.75);
      sw.position.copy(hole).addScaledVector(dir, 0.012 - 0.05 * p + 0.75 * out); sw.rotateZ(0); tip.rotation.z = Math.sin(t * 7.2) * 0.9;
      const dist = D0 * Math.exp(Math.log(0.03) * z), e = R(t, 2.75, 3.45); c.position.set(hole.x * e, hole.y * e, dist); c.rotation.set(0, 0, 0); em.uniforms.dim.value = 1 - 0.55 * R(t, 3.55, 3.85);
    } else {
      const u = t - 3.85, L = R(t, 5.75, 6.0), go = 0.34 * R(t, 3.85, 5.6) + 0.2 * R(t, 5.7, 6.7) + 0.02 * Math.max(0, t - 6.7);
      c.position.set(0.05 * Math.sin(u * 1.5), 0.035 * Math.sin(u * 1.1 + 0.5) - 0.015 * R(t, 5.7, 6.7), -go); c.rotation.set(0.02 * Math.sin(u * 1.2), 0.035 * Math.sin(u * 1.5 + 0.4), 0.05 * Math.sin(u * 0.9));
      cm.uniforms.on.value = R(t, 3.85, 4.25); cm.uniforms.lit.value = L; cm.uniforms.tc.value.set(0.05 * Math.sin(u * 2), 0.03 * Math.cos(u * 1.7));
    }
  }};
};
const Ln: React.FC<{y: number; fs: number; p: [string, string][]}> = ({y, fs, p}) => <text x={510} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={fs} stroke="#000" strokeWidth={fs * 0.2} strokeLinejoin="round" paintOrder="stroke">{p.map(([x, c], i) => <tspan key={i} fill={c}>{x}{i < p.length - 1 ? ' ' : ''}</tspan>)}</text>;
const Look: React.FC = () => {
  const t = useCurrentFrame() / FPS, cam = camAt(t, CAM0, KEYS, SS), duck = R(t, 2.7, 3.6) * 460, W = '#fff', Y = '#FFD23F', Rd = '#FF5A4E', up = R(t, 2.35, 2.6) * 900;
  return <AbsoluteFill style={{backgroundColor: '#140e0b'}}><Fonts /><SetBack cam={cam} dim={0.06} />
    <Layer cam={cam} z={1000}><div style={{position: 'absolute', left: 94, top: 90, width: 852, height: 942, borderRadius: 26, background: '#8a5a33', border: `10px solid ${INK}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.h, borderRadius: 14, border: `6px solid ${INK}`, boxSizing: 'border-box', background: '#FBF6EA'}} /></Layer>
    <Board3D t={t} cam={cam} build={build} />
    <Layer cam={cam} z={1000}><Character pose="shocked" mouth={0} blink={false} x={540 - (CANVAS[0] * CS) / 2} y={DESK_SCREEN_Y - 1450 * CS + duck} scale={CS} t={t} /></Layer><SetFront cam={cam} dim={0.06} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {t < 2.6 && <g transform={`translate(0 ${-up})`} opacity={1 - up / 900}><Ln y={730} fs={88} p={[['لو لسه بتنضف', W]]} /><Ln y={842} fs={98} p={[['ودنك', Y], ['بالقطن', Y]]} /><Ln y={962} fs={98} p={[['بطّل النهارده!', Rd]]} /></g>}
      {t >= 2.7 && t < 3.9 && <Ln y={1415} fs={92} p={[['والسبب', W], ['كان مستخبي', W]]} />}{t >= 3.9 && t < 5.6 && <Ln y={1415} fs={92} p={[['جوه ودنه', Y]]} />}
      {t >= 5.75 && <Ln y={1415} fs={104} p={[['حتة', Rd], ['قطن!', Rd]]} />}</svg></AbsoluteFill>;
};
registerRoot(() => <Composition id="Proto" component={Look} durationInFrames={234} fps={FPS} width={1080} height={1920} />);
