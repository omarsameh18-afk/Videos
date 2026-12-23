// Thumbnail for الفهمان #27 (1080x1920 still), the #26 thumbnail system (../../26-fuel-week/code/Thumb26.tsx). 0 credits, no new pictures:
// the x-ray finger is the 3D kit's own hand (same bones, fluid, bubble and burst as the video), الفهمان is the library's `shocked` pose, unchanged.
// Safe area = the centre 4:5 box (y 285..1635), nothing important in the right 15% (x > 918).
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import * as TH from 'three';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {CANVAS, Character} from '../../../../../src/elfahman/lib/Character';
import {loadHand, makeBurst, makeHand} from '../../../../../src/elfahman/lib3d/hand3d';
import WW from './knuckles.wordw.json';

const RED = '#FF5A4E', W = 1080, H = 1920, TX = 459;
const Line: React.FC<{y: number; size: number; color: string; children: string}> = ({y, size, color, children}) => (
  <text x={TX} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={size} fill={color}
    stroke="#000" strokeWidth={28} strokeLinejoin="round" paintOrder="stroke" dominantBaseline="middle"
    style={{filter: 'drop-shadow(0 12px 10px rgba(0,0,0,0.55))'}}>{children}</text>
);
const Finger: React.FC = () => {
  const ref = React.useRef<HTMLCanvasElement>(null), [h] = React.useState(() => delayRender('thumb 3D', {timeoutInMilliseconds: 120000}));
  React.useLayoutEffect(() => { (async () => {
    const r = new TH.WebGLRenderer({canvas: ref.current!, antialias: true, alpha: true, preserveDrawingBuffer: true}); r.setPixelRatio(1); r.setSize(W, H, false);
    const S = await loadHand(staticFile('elfahman/3d/hand_right.glb')), s = new TH.Scene();
    s.add(new TH.HemisphereLight(0xffffff, 0xc08a70, 0.95)); const l = new TH.DirectionalLight(0xfff1dc, 2.6); l.position.set(-5, 3.5, 4); s.add(l);
    // xray 0.7: the skin stays readable on the dark background, the bones show; the finger lies diagonally across ~85% of the width
    const A = makeHand(S, {}); A.pose({curl: [0.75, 0.02, 0.9, 1, 1.05], pull: 1, xray: 0.72, fluid: 1, cavity: 1.35, t: 0}); A.group.rotation.set(0.1, 0.1, 1.42, 'ZYX'); s.add(A.group); A.group.updateMatrixWorld(true);
    const g = A.group.children[0].children[0]; g.children.forEach((c) => { const m = c.children[0] as TH.Mesh | undefined; if (c.children.length === 1 && m?.geometry?.type === 'SphereGeometry') c.visible = false; });
    const fluid = (g.children[g.children.length - 1].children[0] as TH.Mesh).material as TH.MeshPhongMaterial; fluid.opacity = 0.85; const skin = (g.children[0] as TH.Mesh).material as TH.MeshToonMaterial; skin.emissive.multiplyScalar(1.7); // reads at phone size
    const j = A.joint.clone().applyMatrix4(A.group.matrixWorld), B = makeBurst(14); B.set(0.12, j, 0.8); s.add(B.group);
    B.group.traverse((o) => { const m = (o as TH.Mesh).material as TH.MeshBasicMaterial | undefined; if (m) m.opacity = 1; });
    const c = new TH.PerspectiveCamera(32, W / H, 0.05, 60); c.position.set(j.x + 0.07, j.y - 0.17, 6); c.lookAt(j.x + 0.07, j.y - 0.17, 0); r.render(s, c); continueRender(h);
  })(); }, []); // eslint-disable-line
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, filter: 'drop-shadow(0 0 22px rgba(255,214,150,0.6))'}} />;
};
const CS = 0.6, F2 = Math.min(150, Math.floor(840 / ((WW as Record<string, number>)['مش عضمك!'] / 100 + 0.2)));
export const Thumb27: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 50% 48%, #3A3F4A 0%, #1C1F26 55%, #0A0B0E 100%)'}}>
    <Fonts />
    <Finger />
    <div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 0 16px rgba(255,190,120,0.6))'}}>
      <Character pose="shocked" mouth={0} blink={false} x={470 - (CANVAS[0] * CS) / 2} y={1160} scale={CS} t={0} />
    </div>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <Line y={375} size={Math.round(F2 / 1.6)} color="#fff">الصوت ده</Line>
      <Line y={530} size={F2} color={RED}>مش عضمك!</Line>
    </svg>
  </AbsoluteFill>
);
