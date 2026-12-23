import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {FPS, clamp, easeInOut, easeOut, popIn, seg} from '../../../../../src/elfahman/lib/anim';
import {Layer} from '../../../../../src/elfahman/lib/camera';
import {SetBack, SetFront, DESK_SCREEN_Y} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, HEAD, Pose, PoseKey, blinkTimes, mouthStates, poseAt, squashAt} from '../../../../../src/elfahman/lib/Character';
import {Captions, Group, RED, YELLOW, Word} from '../../../../../src/elfahman/lib/Captions';
import {Sparkle, SweatDrop} from '../../../../../src/elfahman/lib/fx';
import {T as Txt, YEL, INK} from '../../../../../src/elfahman/Boards17';
import {Board3D} from '../../../../../src/elfahman/lib3d/Board3D';
import {buildStage} from './Stage27';
import {BU, END, FACE_X, FLIP, HOOK_GONE, HOOK_OUT, LABELS, LOOP_IN, Lab, MYST, SENT, T, camera, duck, labScale, w, words} from './timeline27';
import ENV from './knuckles.env.json';
import WW from './knuckles.wordw.json';
import VO from '../audio/vo.mp3';
import S_CRACK from '../audio/sfx/crack.wav';
import S_CREAK from '../audio/sfx/creak.wav';
import S_DULL from '../audio/sfx/dull.wav';
import S_BPOP from '../audio/sfx/bubblepop.wav';
import S_GLOOP from '../audio/sfx/gloop.wav';
import S_LID from '../audio/sfx/lid.wav';
import S_TICK from '../audio/sfx/tick.wav';
import S_FLIP from '../audio/sfx/flip.wav';
import S_PAGES from '../audio/sfx/pages.wav';
import S_SCAN from '../audio/sfx/scan.wav';
import S_DING from '../audio/sfx/ding.wav';
import S_PLATES from '../audio/sfx/plates.wav';
import S_CHEER from '../audio/sfx/cheer.wav';
import S_PLANE from '../audio/sfx/plane.wav';
import S_AIR from '../audio/sfx/air.wav';
import S_SLIDE from '../audio/sfx/slide.wav';
import S_LOW from '../audio/sfx/low.wav';

// Episode 27: "طرقعة الصوابع". LAYOUT = #26 v2 (../../26-fuel-week/code/FuelV2.tsx), unchanged: set, board x 110 y 106 820 x 910 on the character plane,
// الفهمان at 0.42 behind the desk, captions at y 1385, the 3-line hook card. New: the board's drawing is one 3D scene (./Stage27.ts on the lib3d kit) and
// the 2.5D camera travels (./timeline27.ts). 0 generated pictures, 0 downloaded models. Voice: ONE eleven_v4 take, re-paced with tools/pace.py.
export const KNUCKLES_DURATION_S = END;

// ============================================================ character
const TALKABLE: Pose[] = ['hero', 'explain', 'point_up', 'thinking', 'temple', 'thumbs_up', 'worried'];
const S = (i: number) => SENT[i].s;
export const POSES: PoseKey[] = [
  [0, 'hero'], [w(5), 'point_up'],                                    // 1
  [S(1), 'explain'],                                                  // 2
  [w(22), 'shocked'], [w(22) + 0.79, 'worried'],                      // 3 shocked on "وراحت", then already worried for line 4
  [S(4), 'thinking'],                                                 // 5
  [w(43), 'explain'],                                                 // 6 (swapped while he is below the frame)
  [w(62), 'thumbs_up'],                                               // 7
  [S(7), 'worried'], [w(73), 'thinking'],                             // 8
  [S(8), 'explain'], [w(90), 'shocked'], [w(90) + 0.79, 'explain'],   // 9
  [w(93), 'temple'], [w(96), 'laughing'],                             // 10
  [S(10), 'explain'], [w(106), 'laughing'], [w(106) + 0.79, 'thinking'], // 11 -> 12
  [w(120), 'explain'], [words[121].e, 'laughing'], [w(122) + 0.3, 'explain'], // 13 -> 14 (swapped back while he dives)
  [w(146), 'laughing'], [w(146) + 0.79, 'point_up'],                  // 15 -> 16
  [w(154), 'temple'],                                                 // 17 + the wink on "كسبان"
];
const MOUTH = mouthStates((ENV as {level: number[]}).level);
const BLINKS = blinkTimes(END, 27);
const CS = 0.42;                                  // = #26
const CHAR_X = 540 - (CANVAS[0] * CS) / 2;        // = #26
const CHAR_Y = DESK_SCREEN_Y - 1450 * CS;         // = #26

// ============================================================ captions (from line 2): 2-3 words, key words coloured, ZERO tashkeel
const strip = (x: string) => x.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
const COL: Record<number, string> = {};
const paint = (c: string, ...ids: number[]) => ids.forEach((i) => { COL[i] = c; });
paint(YELLOW, 9, 10, 27, 36, 37, 43, 44, 45, 55, 56, 59, 60, 69, 70, 84, 85, 86, 93, 105, 106, 115, 116, 127, 128, 129, 136, 147);
paint(RED, 13, 14, 15, 22, 32, 50, 51, 73, 74, 90, 91, 119, 120, 121, 131, 132, 133, 146);
const CARDS: number[][] = [
  [7, 8], [9, 10, 11], [12], [13, 14, 15], [16, 17], [18, 19], [20, 21], [22], [23, 24, 25], [26, 27], [28, 29], [30], [31, 32],
  [33, 34, 35], [36, 37, 38], [39, 40, 41], [42, 43], [44, 45], [46, 47], [48, 49], [50, 51], [52, 53], [54, 55, 56],
  [57, 58], [59, 60], [61, 62, 63], [64, 65], [66, 67], [68, 69, 70], [71, 72], [73, 74],
  [75, 76], [77, 78], [79, 80, 81], [82, 83], [84, 85, 86], [87, 88, 89], [90, 91], [92, 93, 94], [95, 96],
  [97, 98, 99], [100, 101, 102], [103, 104], [105, 106], [107, 108, 109], [110, 111], [112, 113], [114, 115, 116], [117, 118, 119], [120, 121],
  [122, 123], [124, 125, 126], [127, 128], [129, 130], [131, 132, 133], [134, 135], [136], [137, 138], [139, 140], [141], [142, 143], [144, 145, 146],
  [147, 148, 149], [150, 151], [152, 153], [154, 155],
];
export const GROUPS: Group[] = (() => {
  if (CARDS.flat().join() !== Array.from({length: 149}, (_, i) => i + 7).join()) throw new Error('a word is missing from the caption cards');
  const ww = WW as Record<string, number>, cl = (x: string) => x.replace(/\.\.\.|…/g, '').replace(/[.،,:]$/g, '');
  const out: Group[] = CARDS.map((c) => {
    const ws: Word[] = c.map((i) => ({w: strip(words[i].w), s: words[i].s, e: words[i].e, ...(COL[i] ? {c: COL[i]} : {})}));
    return {words: ws, s: ws[0].s, e: ws[ws.length - 1].e, fs: 92, maxW: 780, w100: ws.reduce((a, x, j) => a + (ww[cl(x.w)] ?? ww[x.w] ?? 60 * cl(x.w).length) + (j ? ww[' '] : 0), 0)};
  });
  const last = out[out.length - 1]; last.style = 'gold'; last.fs = 104;
  out[0].s = HOOK_GONE; // no normal caption while the hook card is up
  for (let k = 0; k < out.length; k++) { const nx = out[k + 1]; out[k].e = nx ? (nx.s - out[k].e < 1.2 ? nx.s : out[k].e + 0.25) : 1e9; }
  for (const [a, b] of FACE_X) for (const g of out) { if (g.s < a && g.e > a) g.e = a; else if (g.s >= a && g.s < b + 0.03) g.s = b + 0.03; }
  return out;
})();
const CAP_Y = 1385; // = #26

// ============================================================ the HOOK CARD (= #26: only the text and the colours change)
const HOOK_L1: [string, string][] = [['طرقع', YELLOW], ['صباعك', YELLOW]];
const HOOK_L2: [string, string][] = [['دلوقتي', '#fff'], ['…', '#fff']];
const HOOK_L3: [string, string][] = [['الصوت', '#fff'], ['ده', '#fff'], ['مش', RED], ['عضمك!', RED]];
const HOOK_LINES = ['طرقع صباعك', 'دلوقتي…', 'الصوت ده مش عضمك!'];
const HOOK_FSL = HOOK_LINES.map((l) => Math.min(98, Math.floor(800 / ((WW as Record<string, number>)[l] / 100 + 0.2))));
const HOOK_X = 510, HOOK_Y1 = 698, HOOK_Y2 = 818, HOOK_Y3 = 938;
const HookCard: React.FC<{t: number}> = ({t}) => {
  const out = t < LOOP_IN ? seg(t, HOOK_OUT, HOOK_GONE) : 1 - seg(t, LOOP_IN, LOOP_IN + 0.12);
  if (out >= 1) return null;
  const o = 1 - out, dy = -70 * easeOut(out);
  const txt = (y: number, parts: [string, string][], fs: number) => (
    <text x={HOOK_X} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={fs}
      stroke="#000" strokeWidth={fs * 0.2} strokeLinejoin="round" paintOrder="stroke" fill="#fff" style={{filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.35))'}}>
      {parts.map(([x, c], i) => <tspan key={i} fill={c}>{x}{i < parts.length - 1 && parts[i + 1][0] !== '…' ? ' ' : ''}</tspan>)}
    </text>
  );
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <g transform={`translate(0 ${dy})`}>
        {txt(HOOK_Y1, HOOK_L1, HOOK_FSL[0])}
        {txt(HOOK_Y2, HOOK_L2, HOOK_FSL[1])}
        {txt(HOOK_Y3, HOOK_L3, HOOK_FSL[2])}
      </g>
    </svg>
  );
};

// ============================================================ flat labels on the board (board space 1080 x 1200)
const AR = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const Label: React.FC<{l: Lab; t: number}> = ({l, t}) => {
  const s = labScale(l, t); if (s <= 0.001 || t >= LOOP_IN) return null;
  const x = 540 + l.x * BU, y = 600 - l.y * BU;
  const pill = (fill: string) => <rect x={-l.hw} y={-l.hh} width={2 * l.hw} height={2 * l.hh} rx={l.hh} fill={fill} stroke={INK} strokeWidth={7} />;
  let body: React.ReactNode = null, sx = 1;
  if (l.kind === 'text') body = <Txt x={0} y={4} size={l.size} color={l.color} stroke={l.size * 0.2}>{l.text}</Txt>;
  if (l.kind === 'q') {
    const u = l.k === 'q8' ? 0 : clamp((t - FLIP - (l.k === 'q12b' ? 0.05 : 0)) / 0.24); sx = Math.max(0.05, Math.abs(Math.cos(Math.PI * easeInOut(u))));
    body = u < 0.5 ? <Txt x={0} y={0} size={l.size} color={l.color} stroke={l.size * 0.18}>؟</Txt>
      : <g>{[[INK, 40], ['#43C463', 22]].map(([c, k]) => <path key={c} d="M -44 4 L -12 36 L 46 -34" fill="none" stroke={c as string} strokeWidth={k} strokeLinecap="round" strokeLinejoin="round" />)}</g>;
  }
  if (l.kind === 'pill') body = <g>{pill(YEL)}<Txt x={0} y={3} size={l.size} color={INK}>{l.text}</Txt></g>;
  if (l.kind === 'counter') { const n = Math.round(10 + 40 * easeOut(seg(t, l.in + 0.06, l.in + 0.5))); body = <g>{pill(YEL)}<Txt x={0} y={3} size={l.size} color={INK}>{`${AR(n)} سنة`}</Txt></g>; }
  if (l.kind === 'eq') body = <g>{[-17, 17].map((q) => <rect key={q} x={-l.hw} y={q - 11} width={2 * l.hw} height={22} rx={8} fill={YEL} stroke={INK} strokeWidth={7} paintOrder="stroke" />)}</g>;
  if (l.kind === 'note') body = <g>{pill('#fff')}<Txt x={0} y={2} size={l.size} color={INK}>{l.text}</Txt></g>;
  return <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`}>{body}</g>;
};

// ============================================================ board (= #26)
const BX = 110, BY = 106, BW = 820, BH = 910;

// ============================================================ sound (synthesized: series/elfahman/tools/knuckles_sfx.py; no music)
type Cue = [number, string, number];
const D: Record<string, string> = {crack: S_CRACK, creak: S_CREAK, dull: S_DULL, bpop: S_BPOP, gloop: S_GLOOP, lid: S_LID, tick: S_TICK, flip: S_FLIP, pages: S_PAGES, scan: S_SCAN,
  ding: S_DING, plates: S_PLATES, cheer: S_CHEER, plane: S_PLANE, air: S_AIR, slide: S_SLIDE, low: S_LOW};
const CK = 0.28; // the signature crack: ~9 dB under the voice; everything else ~14-20 dB under it (measured on 50 ms windows)
export const SFX: Cue[] = [
  [0.3, 'd:creak', 0.1], [T.hook, 'd:crack', CK], [HOOK_OUT, 'whoosh', 0.05],                                   // 1
  [T.tug1 - 0.02, 'd:dull', 0.12], [T.tug2 - 0.02, 'd:dull', 0.12], [w(13), 'swish', 0.05],                       // 2
  [w(19), 'd:air', 0.07], [w(20) - 0.1, 'd:gloop', 0.042], [T.gone, 'd:bpop', 0.07],                               // 3
  [w(27), 'whoosh', 0.06], [w(29), 'swish', 0.05], [w(32), 'pop', 0.078],                                        // 4
  [w(34), 'whoosh', 0.05],                                                                                      // 5
  [w(38), 'd:air', 0.13], [w(40), 'd:tick', 0.08], [w(40) + 0.3, 'd:tick', 0.08], [w(43), 'd:gloop', 0.076], [w(46) + 0.15, 'd:creak', 0.16], // 6
  [T.boom, 'd:crack', CK * 1.15], [w(52) + 0.02, 'd:low', 0.07], [T.jar, 'swish', 0.06], [T.lid, 'd:lid', 0.101],
  [w(57), 'd:air', 0.07], [w(59), 'd:tick', 0.1], [w(59) + 0.17, 'd:tick', 0.1], [w(59) + 0.34, 'd:tick', 0.1], [w(59) + 0.51, 'd:tick', 0.1], [w(61), 'd:creak', 0.1], [T.c7, 'd:crack', CK], // 7
  [w(66), 'whoosh', 0.06], ...T.beats.flatMap((b): Cue[] => [[b, 'd:tick', 0.14], [b + 0.02, 'd:flip', 0.12]]), [w(72), 'tremble', 0.04], [w(73) + 0.05, 'd:pages', 0.14], [w(73) + 0.12, 'pop', 0.052], // 8
  [w(75), 'whoosh', 0.06], [w(77), 'swish', 0.06], [T.c9, 'd:crack', CK * 0.95], [T.c9b, 'd:crack', CK * 0.6], [T.c9c, 'd:crack', CK * 0.6], // 9
  ...[0, 1, 2, 3, 4, 5].map((k): Cue => [w(90) + 0.06 + k * 0.075, 'd:tick', 0.08]), [w(90) + 0.52, 'd:ding', 0.044],
  [w(92), 'whoosh', 0.05], [w(93), 'pop', 0.033], [w(97), 'whoosh', 0.05], [w(97) + 0.2, 'pop', 0.052], [w(97) + 0.32, 'pop', 0.052], [w(101), 'tremble', 0.04], [w(105), 'swish', 0.08], // 10-11
  [w(110), 'd:slide', 0.07], [w(114) + 0.1, 'd:scan', 0.09], [w(119), 'pop', 0.065], [MYST[0] + 0.05, 'd:low', 0.08],                            // 12
  [FLIP, 'd:ding', 0.088],                                                                                       // 13
  [w(122) - 0.05, 'd:air', 0.12], [w(122) + 0.45, 'd:plates', 0.13], [w(127) + 0.1, 'd:slide', 0.08], [w(131) + 0.28, 'pop', 0.065], // 14
  [w(134), 'd:air', 0.06], [w(136), 'twinkle', 0.072], [w(138) - 0.05, 'd:cheer', 0.17], [w(142), 'whoosh', 0.06], [w(146), 'd:slide', 0.08], // 15
  [w(147), 'whoosh', 0.07], [w(149) - 0.02, 'd:plane', 0.13], [T.phone, 'd:crack', CK * 0.45],                  // 16
  [w(154) - 0.12, 'swish', 0.12], [w(154), 'pop', 0.078], [w(155), 'twinkle', 0.12],                              // 17
];
const sfxFile = (n: string) => (n.startsWith('d:') ? D[n.slice(2)] : staticFile(`elfahman/sfx/${n}.wav`));

// ============================================================ composition. rest = debug only: drift + shake off (layout comparison with #26); bare = no hook card / captions
export const Knuckles: React.FC<{rest?: boolean; bare?: boolean}> = ({rest = false, bare = false}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = camera(t, rest);
  const pose = poseAt(t, POSES);
  const squash = Math.max(squashAt(t, POSES), t > END - 0.07 ? Math.sin(((t - END + 0.07) / 0.07) * Math.PI / 2) : 0);
  const vf = Math.round(t * FPS);
  const talking = TALKABLE.includes(pose) && vf < MOUTH.length;
  const mouth = talking ? MOUTH[vf] : 0;
  const last = t > w(154) - 0.2;
  const blink = BLINKS.some((b) => t >= b && t < b + 0.1) && pose !== 'shocked' && pose !== 'laughing' && t > 0.3 && !last;
  const wink = last && pose === 'temple' && t >= w(155);
  const ROOM = 0.06; // the study set stays normally lit the whole video (= #26)
  const ws = POSES.filter(([, p]) => p === 'worried').map(([k]) => k).filter((k) => k <= t).pop() ?? 0;
  const build = React.useMemo(() => buildStage(staticFile('elfahman/3d/hand_right.glb'), rest), [rest]);
  return (
    <AbsoluteFill style={{backgroundColor: '#140e0b'}}>
      <Fonts />
      <SetBack cam={cam} dim={ROOM} />
      <Layer cam={cam} z={1000}>
        <div style={{position: 'absolute', left: BX - BW * 0.32, top: BY - BH * 0.48, width: BW * 1.64, height: BH * 1.96, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(255,233,176,0.18) 55%, rgba(255,233,176,0) 72%)'}} />
        <div style={{position: 'absolute', left: BX - 16, top: BY - 16, width: BW + 32, height: BH + 32, borderRadius: 26, background: '#8a5a33', border: `10px solid ${INK}`, boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: BX, top: BY, width: BW, height: BH, borderRadius: 14, overflow: 'hidden', border: `6px solid ${INK}`, boxSizing: 'border-box', background: '#FBF6EA'}} />
      </Layer>
      <Board3D t={t} cam={cam} build={build} />
      <Layer cam={cam} z={1000}>
        <div style={{position: 'absolute', left: BX, top: BY, width: BW, height: BH, borderRadius: 14, overflow: 'hidden', border: '6px solid transparent', boxSizing: 'border-box'}}>
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 62% 58% at 50% 42%, rgba(255,246,216,0.06) 0%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.22) 100%)'}} />
          <div style={{position: 'absolute', left: -6, top: -6, width: 1080, height: 1200, transformOrigin: '0 0', transform: `translate(${BW / 2}px, ${BH / 2}px) scale(${BW / 1080}) translate(-540px, -600px)`}}>
            <svg width={1080} height={1200} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{LABELS.map((l) => <Label key={l.k} l={l} t={t} />)}</svg>
          </div>
        </div>
      </Layer>
      <Layer cam={cam} z={1000}>
        <div style={{position: 'absolute', inset: 0}}>
          <Character pose={pose} mouth={mouth} blink={blink} wink={wink} x={CHAR_X} y={CHAR_Y + duck(t)} scale={CS} squash={squash} t={t}>
            <svg width={10} height={10} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              {wink && <Sparkle x={HEAD[0] + 210} y={HEAD[1] - 40} dt={t - w(155)} r={48} />}
              {pose === 'worried' && [0, 1, 2].map((i) => <SweatDrop key={i} x={HEAD[0] + (i % 2 ? 230 : -220)} y={HEAD[1] - 170} dt={t - (ws + 0.15 + i * 0.95)} s={0.9} />)}
            </svg>
          </Character>
        </div>
      </Layer>
      <SetFront cam={cam} dim={ROOM} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 78% 62% at 50% 36%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.3) 100%)'}} />
      {!bare && <HookCard t={t} />}
      {!bare && <Captions t={t} groups={GROUPS} colors={{}} y={CAP_Y} x={460} />}
      <Audio src={VO} />
      {SFX.map(([tt, n, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(tt * fps))} durationInFrames={Math.round(3 * fps)}>
          <Audio src={sfxFile(n)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
void popIn;
