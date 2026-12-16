import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {FPS, clamp, easeInOut, easeOut, seg} from '../../../../../src/elfahman/lib/anim';
import {Cam, CamKey, Layer, camAt, shakeAt} from '../../../../../src/elfahman/lib/camera';
import {SetBack, SetFront, DESK_SCREEN_Y} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, HEAD, Pose, PoseKey, blinkTimes, mouthStates, poseAt, squashAt} from '../../../../../src/elfahman/lib/Character';
import {Captions, GOLD, Group, RED, YELLOW, Word} from '../../../../../src/elfahman/lib/Captions';
import {Sparkle, SweatDrop} from '../../../../../src/elfahman/lib/fx';
import {BOARDS_24, B12, HookBoard} from './Boards24';
import WORDS from './thumb.words.json';
import ENV from './thumb.env.json';
import TIMING from './thumb.timing.json';
import WW from './thumb.wordw.json';
// episode audio lives in the episode folder (series/elfahman/videos/24-hitchhiker-thumb/audio), imported as files
import VO from '../audio/vo.mp3';
import S_STRETCH from '../audio/sfx/stretch.wav';
import S_TICK from '../audio/sfx/tick.wav';
import S_CREAKSPRING from '../audio/sfx/creakspring.wav';
import S_TING from '../audio/sfx/ting.wav';
import S_CHIME from '../audio/sfx/chime.wav';
import S_CAR from '../audio/sfx/car.wav';
import S_CPOP from '../audio/sfx/cpop.wav';
import S_HMM from '../audio/sfx/hmm.wav';
import S_STAMP from '../audio/sfx/stamp.wav';
import S_DING from '../audio/sfx/ding.wav';
import S_CLICK from '../audio/sfx/click.wav';
import S_RECSTOP from '../audio/sfx/recstop.wav';
import S_TAP from '../audio/sfx/tap.wav';
import S_LOW from '../audio/sfx/low.wav';
import S_WOODTHUD from '../audio/sfx/woodthud.wav';
import S_DOORCREAK from '../audio/sfx/doorcreak.wav';
import S_BUMP from '../audio/sfx/bump.wav';
import S_WIDE from '../audio/sfx/wide.wav';
import S_BOUNCE from '../audio/sfx/bounce.wav';
import S_SEND from '../audio/sfx/send.wav';

// Episode 24: "صباع الهيتش هايكر". ONE eleven_v4 take of the fully diacritized VOICE TEXT (voice XFkxnO6GgzVSxqEN2NVq, 645 credits, tags
// inline exactly as #23, NO whisper tag), re-paced with tools/pace.py at 1.0x (silence only cut / digital silence added): sentence gaps 0.35-0.48 s,
// commas 0.16-0.24 s, "…" beats 0.23-0.35 s, 0.79 s mystery pause after "أمال السر فين؟", 0.4 s tail; line gain only (tools_lines24.py).
// 67.9 s. 18 story boards + the hook / loop board (./Boards24.tsx): HAND A / HAND B = 2 generated pictures (rigged), everything else in code.
// LAYOUT = video #23 (series/elfahman/videos/23-gas-heater/code/Gas.tsx), copied exactly: set, board x 110 y 106 820 x 910 on the
// character plane, الفهمان at 0.42 sitting behind the desk, captions at y 1385, same camera framings, same HOOK CARD system (3 lines here).
// The study set stays normally lit the whole video; only the board content changes (clean cream explainer board).

// ============================================================ timing
const words = WORDS as (Word & {sent: number})[];
const wi = (i: number) => words[i].s;
const SENT = (TIMING as {sentences: {s: number; e: number}[]}).sentences;
export const THUMB_DURATION_S = Math.round(TIMING.duration * FPS) / FPS;
const END = THUMB_DURATION_S;
const NB = 19;
const T = {
  jarrab: wi(5), zay: wi(31), laughs: wi(46) + 0.3, menhom: wi(54), mostaqim: wi(87), twist: 54.21, fahman: 66.33, kasban: 67.07,
  // measured on vo.mp3 (timing.py onset check): "على" 54.21 (on "على الآخر"), الفهمان 66.33, كسبان 67.07
};
const HOOK_OUT = SENT[0].e + 0.3; // the hook card stays until the hook line has been spoken + 0.3 s ...
const HOOK_GONE = HOOK_OUT + 0.2; // ... then slides up and fades out over 0.2 s
const LOOP_IN = END - 0.4; // the last 0.4 s: back to the exact frame-0 board + hook card
const MQ = 12; // the mystery sentence / board ("أمال السر فين؟")
const MYST: [number, number] = [SENT[MQ].e, SENT[MQ + 1].s];
// board i starts on its sentence; board 1 waits for the hook card to leave
const B = (i: number) => (i === 0 ? 0 : i === 1 ? HOOK_GONE : SENT[i].s);
const boardAt = (t: number) => { let i = 0; for (let k = 0; k < NB; k++) if (t >= B(k)) i = k; return i; };
// hook layout: 1 = drawing in the board's upper part + card; 0 = full board
const hookK = (t: number) => (t >= LOOP_IN ? easeInOut(seg(t, LOOP_IN, LOOP_IN + 0.12)) : 1 - easeInOut(seg(t, HOOK_OUT, HOOK_GONE)));

// ============================================================ character
const TALKABLE: Pose[] = ['hero', 'explain', 'point_up', 'thinking', 'temple', 'thumbs_up', 'worried'];
const POSES: PoseKey[] = [
  [0, 'hero'],                  // hook: raised eyebrows, half smile (shocked-lite)
  [T.jarrab, 'thumbs_up'],      // thumbs up on "جرب دلوقتي"
  [SENT[2].s, 'explain'],       // 3 most people: barely moves
  [T.zay, 'shocked'],           // 4 "زي الخطاف" (small)
  [SENT[4].s, 'point_up'],      // 5 "صباع الهيتش هايكر"
  [SENT[5].s, 'explain'],       // 6 the road ...
  [T.laughs, 'laughing'],       //   ... the soft laugh (natural)
  [SENT[6].s, 'explain'],       // 7 حمادة tried ...
  [T.menhom, 'laughing'],       //   ... "وطلع منهم" (small laugh)
  [SENT[7].s, 'thinking'],      // 8 "طب اشمعنى هو؟"
  [SENT[8].s, 'temple'],        // 9 hand on temple
  [SENT[9].s, 'explain'],       // 10 inheritance
  [SENT[10].s, 'explain'],      // 11 the family ...
  [T.mostaqim, 'shocked'],      //   ... "مستقيم" (small)
  [SENT[11].s, 'point_up'],     // 12 try your other hand
  [SENT[MQ].s, 'thinking'],     // 13 "أمال السر فين؟" held through the mystery pause
  [SENT[13].s, 'point_up'],     // 14 "في باب بيتك"
  [SENT[14].s, 'explain'],      // 15 hinge / ligaments / stopper
  [SENT[15].s, 'thinking'],     // 16 حمادة's stopper is loose ...
  [T.twist, 'shocked'],         //   TWIST exactly on "على الآخر"
  [SENT[16].s, 'explain'],      // 17 not an extra joint, not broken
  [SENT[17].s, 'point_up'],     // 18 CTA (no point-at-board pose in the library: finger up next to the board, as #16-#23)
  [T.fahman, 'temple'],         // hand on temple exactly on "الفهمان" (+ wink on "كسبان")
];
const MOUTH = mouthStates((ENV as {level: number[]}).level);
const BLINKS = blinkTimes(END, 24);
const CS = 0.42; // = #23 / #22 / #21 / #20 / #19 / #18 / #17
const CHAR_X = 540 - (CANVAS[0] * CS) / 2;
const CHAR_Y = DESK_SCREEN_Y - 1450 * CS;

// ============================================================ camera (2.5D) — framings = #23
const SHAKES: [number, number, number][] = [[T.twist, 12, 7], [T.fahman, 3, 10]];
const CAM0: Cam = {x: 520, y: 860, z: 180};
const BASE: Cam = {x: 512, y: 866, z: 125};
const NEAR: Cam = {x: 510, y: 850, z: 150};
const CAM_KEYS: CamKey[] = [
  [HOOK_OUT, HOOK_OUT + 0.6, BASE],                                // holds the opening framing while the hook card is up
  [SENT[3].s - 0.05, SENT[3].s + 0.4, NEAR],                       // 4 one in four
  [SENT[5].s - 0.1, SENT[5].s + 0.4, BASE],                        // 6 the road
  [SENT[6].s - 0.05, SENT[6].s + 0.4, NEAR],                       // 7 حمادة tries
  [SENT[8].s - 0.1, SENT[8].s + 0.4, BASE],                        // 9 x-ray
  [SENT[10].s - 0.05, SENT[10].s + 0.4, NEAR],                     // 11 the family
  [SENT[11].s - 0.1, SENT[11].s + 0.4, BASE],                      // 12 both hands
  [SENT[MQ].s - 0.1, MYST[1] - 0.02, {x: 512, y: 880, z: 200}],    // slow push on the question + the mystery pause
  [MYST[1] - 0.02, MYST[1] + 0.4, BASE],                           // 14 the door
  [SENT[15].s - 0.05, SENT[15].s + 0.4, NEAR],                     // 16 حمادة's loose stopper
  [T.twist - 0.04, T.twist + 0.1, {x: 515, y: 800, z: 230}],       // TWIST punch-in exactly on "على الآخر" (aimed at the board: door + thumb stay in view)
  [SENT[16].s - 0.15, SENT[16].s + 0.4, BASE],                     // eases out of the punch on the next line
  [SENT[17].s - 0.1, SENT[17].s + 0.4, NEAR],                      // 18 CTA
  [T.fahman - 0.1, T.fahman + 0.5, CAM0],                          // ends on the opening framing (loop)
];

// ============================================================ captions (from line 2): cards by hand (2-3 words), key words coloured, ZERO tashkeel
const strip = (w: string) => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, ''); // harakat / shadda / sukun only (NOT the Arabic-Indic digits U+0660-0669)
const REP: Record<number, string | null> = {};
const Y = YELLOW, R = RED;
const COL: Record<number, string> = {
  10: Y, 13: Y, 14: Y, 15: Y, 20: Y, 21: Y, 24: Y, 25: Y, 26: Y, 27: Y, 31: R, 32: R, 35: Y, 36: Y, 37: Y, 50: Y, 53: R, 54: R,
  61: R, 62: R, 72: Y, 87: R, 89: Y, 90: Y, 100: R, 102: R, 104: Y, 105: Y, 115: Y, 117: R, 118: R, 119: R, 122: Y, 124: Y,
  128: R, 129: R, 132: R, 133: R, 139: Y, 140: Y, 149: Y, 150: Y, 151: Y, 153: Y, 154: Y, 158: Y, 159: Y,
};
const CARDS: number[][] = [
  [7, 8], [9, 10], [11, 12], [13, 14, 15], [16],
  [17, 18, 19], [20, 21, 22],
  [23, 24], [25, 26, 27], [28], [29, 30], [31, 32],
  [33, 34], [35, 36, 37],
  [38, 39, 40], [41, 42], [43, 44], [45, 46], [47, 48], [49, 50],
  [51, 52], [53, 54],
  [55, 56, 57],
  [58, 59], [60, 61, 62], [63], [64, 65, 66], [67, 68, 69],
  [70, 71, 72], [73], [74, 75], [76, 77],
  [78, 79], [80, 81], [82, 83, 84], [85, 86, 87],
  [88, 89, 90], [91], [92, 93], [94, 95, 96], [97, 98],
  [99, 100, 101],
  [102], [103, 104, 105],
  [106, 107], [108, 109, 110], [111, 112], [113, 114, 115], [116], [117, 118, 119],
  [120, 121], [122, 123], [124, 125], [126, 127], [128, 129],
  [130, 131], [132, 133], [134, 135, 136], [137, 138], [139, 140], [141, 142, 143], [144, 145],
  [146, 147], [148, 149], [150, 151], [152, 153, 154], [155, 156, 157], [158, 159],
  [160, 161],
];
const GROUPS: Group[] = (() => {
  const out: Group[] = [];
  const used = new Set<number>();
  for (const c of CARDS) {
    for (const i of c) { if (used.has(i)) throw new Error(`word ${i} twice`); used.add(i); }
    const ws: Word[] = [];
    for (const i of c) {
      if (REP[i] === null) { if (ws.length) ws[ws.length - 1].e = words[i].e; continue; }
      const w = REP[i] ?? words[i].w;
      ws.push({w, s: words[i].s, e: words[i].e, ...(COL[i] ? {c: COL[i]} : {})});
    }
    out.push({words: ws, s: ws[0].s, e: ws[ws.length - 1].e});
  }
  for (let i = 7; i < words.length; i++) if (!used.has(i)) throw new Error(`word ${i} not in a card`);
  const last = out[out.length - 1];
  last.style = 'gold'; last.fs = 104; last.words[0].s = T.fahman; last.words[1].s = T.kasban; last.s = T.fahman;
  for (const g of out) if (g.style === undefined) g.fs = 92;
  out[0].s = HOOK_GONE; // no normal caption while the hook card is up
  for (const g of out) for (const w of g.words) w.w = strip(w.w);
  const ww = WW as Record<string, number>;
  const cl = (w: string) => w.replace(/\.\.\.|…/g, '').replace(/[.،,:]$/g, '');
  for (const g of out) {
    g.w100 = g.words.reduce((a, w, j) => a + (ww[cl(w.w)] ?? 60 * cl(w.w).length) + (j ? ww[' '] : 0), 0);
    g.maxW = 780;
  }
  for (let k = 0; k < out.length; k++) { const nx = out[k + 1]; out[k].e = nx ? (nx.s - (out[k].e || nx.s) < 1.2 ? nx.s : out[k].e + 0.25) : 1e9; }
  return out;
})();
export const THUMB_GROUPS = GROUPS;
void GOLD;
const CAP_Y = 1385; // = #23 / #22 / #21 / #20 / #19 / #18 / #17

// ============================================================ the HOOK CARD (= #23's system; only the text, the colours and the number of lines change)
// 3 lines, Cairo Black, white with a thick black outline; "بيرجع لورا" yellow, "جرب دلوقتي" red. Sized from the measured widths so the
// widest line fits the 800 px box (x 110..910, centred on x 510), clamped to 98 px so the 3 lines' ink (descenders included) stays between y 620 and 1000.
const HOOK_L1: [string, string][] = [['صباعك', '#fff'], ['الكبير', '#fff']];
const HOOK_L2: [string, string][] = [['بيرجع', YELLOW], ['لورا', YELLOW], ['كده؟', '#fff']];
const HOOK_L3: [string, string][] = [['جرب', RED], ['دلوقتي!', RED]];
const HOOK_W100 = Math.max(...['صباعك الكبير', 'بيرجع لورا كده؟', 'جرب دلوقتي!'].map((l) => (WW as Record<string, number>)[l])); // widest line at 100 px
const HOOK_FS = Math.min(98, Math.floor(800 / (HOOK_W100 / 100 + 0.2))); // + the outline on both sides
const HOOK_X = 510, HOOK_Y1 = 698, HOOK_Y2 = 818, HOOK_Y3 = 938; // ink box measured (hookbox24.mjs): y 617..994, x 163..852
const HookCard: React.FC<{t: number}> = ({t}) => {
  const out = t < LOOP_IN ? seg(t, HOOK_OUT, HOOK_GONE) : 1 - seg(t, LOOP_IN, LOOP_IN + 0.12);
  if (out >= 1) return null;
  const o = 1 - out, dy = -70 * easeOut(out);
  const fs = HOOK_FS;
  const txt = (y: number, parts: [string, string][]) => (
    <text x={HOOK_X} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={fs}
      stroke="#000" strokeWidth={fs * 0.2} strokeLinejoin="round" paintOrder="stroke" fill="#fff" style={{filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.35))'}}>
      {parts.map(([w, c], i) => <tspan key={i} fill={c}>{w}{i < parts.length - 1 ? ' ' : ''}</tspan>)}
    </text>
  );
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <g transform={`translate(0 ${dy})`}>
        {txt(HOOK_Y1, HOOK_L1)}
        {txt(HOOK_Y2, HOOK_L2)}
        {txt(HOOK_Y3, HOOK_L3)}
      </g>
    </svg>
  );
};
export const HOOK_INFO = {fs: HOOK_FS, x: HOOK_X, y1: HOOK_Y1, y2: HOOK_Y2, y3: HOOK_Y3, out: HOOK_OUT, gone: HOOK_GONE, loopIn: LOOP_IN};

// ============================================================ board (= #23 / #22 / #21 / #20: x 110, y 106, 820 x 910 on the character plane)
const BX = 110, BY = 106, BW = 820, BH = 910;
const INK = '#2d1c14';
const VIEW = {z: 1, cx: 540, cy: 600}; // board space 1080 x 1200 shown 1:1

// ============================================================ sound (synthesized SFX ~18 dB under the voice; no music)
type Cue = [number, string, number];
const D: Record<string, string> = {stretch: S_STRETCH, tick: S_TICK, creakspring: S_CREAKSPRING, ting: S_TING, chime: S_CHIME, car: S_CAR, cpop: S_CPOP, hmm: S_HMM, stamp: S_STAMP, ding: S_DING, click: S_CLICK, recstop: S_RECSTOP, tap: S_TAP, low: S_LOW, woodthud: S_WOODTHUD, doorcreak: S_DOORCREAK, bump: S_BUMP, wide: S_WIDE, bounce: S_BOUNCE, send: S_SEND};
const S = (i: number) => SENT[i].s;
const SFX: Cue[] = [
  [0, 'd:stretch', 0.14], [1.6, 'd:stretch', 0.08],                                                     // 1 soft rubbery stretch
  [wi(10), 'pop', 0.16], [wi(10) + 0.05, 'd:tick', 0.14],                                               // 2 pop + small tick on "لايك"
  [wi(20) - 0.1, 'd:creakspring', 0.2],                                                                 // 3 tiny creak + spring back
  [wi(23), 'pop', 0.1], [wi(23) + 0.18, 'pop', 0.1], [wi(23) + 0.36, 'pop', 0.1], [wi(23) + 0.54, 'pop', 0.1], // 4 light pops ...
  [wi(30), 'd:stretch', 0.1], [wi(32), 'd:ting', 0.18],                                                 //   ... and a metal "ting" on the hook
  [wi(35), 'd:chime', 0.16],                                                                            // 5 bright chime
  [wi(49) - 1.95, 'd:car', 0.2],                                                                        // 6 car passing + brake + door (door ~ "يوصله")
  [wi(50), 'pop', 0.12],
  [wi(53) - 0.05, 'd:stretch', 0.12], [wi(53) + 0.1, 'd:cpop', 0.2],                                    // 7 stretch + comic pop
  [S(7) + 0.05, 'd:hmm', 0.14],                                                                         // 8 soft "hmm" tone
  [wi(63), 'd:stamp', 0.28], [wi(65), 'd:ding', 0.14],                                                  // 9 stamp on ✗ + ding on the same joint
  [wi(75) + 0.05, 'd:click', 0.2], [wi(76) + 0.05, 'd:click', 0.18],                                    // 10 two puzzle clicks that miss
  [wi(87), 'd:recstop', 0.16],                                                                          // 11 soft record-like stop on "مستقيم"
  [wi(96), 'd:stretch', 0.12], [wi(97) + 0.05, 'd:tap', 0.2],                                           // 12 stretch, then a flat tap
  [S(MQ) + 0.2, 'd:low', 0.08],                                                                         // 13 near silence, one low soft tone
  [wi(104) + 0.3, 'd:woodthud', 0.3],                                                                   // 14 wooden thud
  [wi(117), 'd:doorcreak', 0.16], [wi(119), 'd:bump', 0.26],                                            // 15 door creak + rubber bump
  [wi(126) + 0.2, 'd:doorcreak', 0.12], [T.twist, 'd:wide', 0.24],                                      // 16 fast door swing + wide whoosh
  [wi(132), 'd:stamp', 0.24], [wi(135), 'd:stamp', 0.24], [wi(139), 'd:bounce', 0.22],                  // 17 two stamps + bounce
  [wi(158) + 0.05, 'd:send', 0.24],                                                                     // 18 message send swoosh
  [T.fahman - 0.15, 'swish', 0.2], [T.fahman, 'pop', 0.18], [T.kasban, 'twinkle', 0.3],
];
const BOARD_SWISH: Cue[] = [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 14, 16, 17].map((i): Cue => [B(i) - 0.08, 'whoosh', 0.07]);
const sfxFile = (n: string) => (n.startsWith('d:') ? D[n.slice(2)] : staticFile(n.includes('/') ? `elfahman/${n}.wav` : `elfahman/sfx/${n}.wav`));

// ============================================================ composition
export const Hitch: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const bi = t >= LOOP_IN ? -1 : boardAt(t);
  const b0 = bi < 0 ? END : B(bi), b1 = bi < 0 ? END : bi < NB - 1 ? B(bi + 1) : END;
  const lt = t - b0;
  const bt = bi === MQ ? Math.min(lt, MYST[0] - b0) : lt; // the "؟" board holds still in the mystery pause except the pulse
  const noPush = [0, 1, 7, MQ, MQ + 1, 15, NB - 1, -1]; // 8 / 16 continue the scene before them (no push)
  const cut = noPush.includes(bi) ? 1 : 1 + 0.04 * (1 - easeOut(clamp(lt / 0.25)));
  const cam0 = camAt(t, CAM0, CAM_KEYS);
  const sh = shakeAt(t, SHAKES);
  const cam: Cam = {x: cam0.x - sh.x, y: cam0.y - sh.y, z: cam0.z};
  const pose = poseAt(t, POSES);
  const squash = Math.max(squashAt(t, POSES), t > END - 0.07 ? Math.sin(((t - END + 0.07) / 0.07) * Math.PI / 2) : 0);
  const vf = Math.round(t * FPS);
  const talking = TALKABLE.includes(pose) && vf < MOUTH.length;
  const mouth = talking ? MOUTH[vf] : 0;
  const blink = BLINKS.some((b) => t >= b && t < b + 0.1) && pose !== 'shocked' && t > 0.3 && !(t > T.fahman - 0.2) && pose !== 'temple';
  const wink = pose === 'temple' && t >= T.kasban;
  const sweat = false; // no worried beat in this episode
  const myst = seg(t, SENT[MQ].s, MYST[0]) * (1 - seg(t, MYST[1] - 0.02, MYST[1] + 0.1));
  const ROOM = 0.06; // the study set stays normally lit the whole video (= the series' base level)
  const ws = POSES.filter(([, p]) => p === 'worried').map(([k]) => k).filter((k) => k <= t).pop() ?? 0;
  const Board = bi > 0 ? BOARDS_24[bi] : null;
  const board = bi === 0 ? <HookBoard t={t} hk={hookK(t)} />
    : bi < 0 ? <HookBoard t={t - END} hk={hookK(t)} />          // the loop board: same drawing + layout as frame 0
      : bi === MQ ? <B12 t={bt} d={b1 - b0} b0={b0} tq={lt} />
        : Board && <Board t={bt} d={b1 - b0} b0={b0} />;
  return (
    <AbsoluteFill style={{backgroundColor: '#140e0b'}}>
      <Fonts />
      <SetBack cam={cam} dim={ROOM} />
      <Layer cam={cam} z={1000}>
        <div style={{position: 'absolute', left: BX - BW * 0.32, top: BY - BH * 0.48, width: BW * 1.64, height: BH * 1.96, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(255,233,176,0.18) 55%, rgba(255,233,176,0) 72%)'}} />
        <div style={{position: 'absolute', left: BX - 16, top: BY - 16, width: BW + 32, height: BH + 32, borderRadius: 26, background: '#8a5a33', border: `10px solid ${INK}`, boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: BX, top: BY, width: BW, height: BH, borderRadius: 14, overflow: 'hidden', border: `6px solid ${INK}`, boxSizing: 'border-box', background: '#FBF6EA'}}>
          <div style={{position: 'absolute', left: -6, top: -6, width: 1080, height: 1920, transformOrigin: '0 0',
            transform: `translate(${BW / 2}px, ${BH / 2}px) scale(${(BW * VIEW.z) / 1080}) translate(${-VIEW.cx}px, ${-VIEW.cy}px)`}}>
            <div style={{position: 'absolute', inset: 0, transformOrigin: `${VIEW.cx}px ${VIEW.cy}px`, transform: `scale(${cut})`}}>
              {board}
            </div>
          </div>
          <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 62% 58% at 50% 42%, rgba(255,246,216,0.06) 0%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.22) 100%)`}} />
          {myst > 0 && <div style={{position: 'absolute', inset: 0, background: '#0b1210', opacity: myst * 0.15}} />}
        </div>
        <div style={{position: 'absolute', inset: 0}}>
          <Character pose={pose} mouth={mouth} blink={blink} wink={wink} x={CHAR_X} y={CHAR_Y} scale={CS} squash={squash} t={t}>
            <svg width={10} height={10} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              {wink && <Sparkle x={HEAD[0] + 210} y={HEAD[1] - 40} dt={t - T.kasban} r={48} />}
              {sweat && [0, 1, 2].map((i) => <SweatDrop key={i} x={HEAD[0] + (i % 2 ? 230 : -220)} y={HEAD[1] - 170} dt={t - (ws + 0.15 + i * 0.95)} s={0.9} />)}
            </svg>
          </Character>
        </div>
      </Layer>
      <SetFront cam={cam} dim={ROOM} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 78% 62% at 50% 36%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.3) 100%)`}} />
      <HookCard t={t} />
      <Captions t={t} groups={GROUPS} colors={{}} y={CAP_Y} x={460} />
      <Audio src={VO} />
      {[...SFX, ...BOARD_SWISH].map(([tt, n, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(tt * FPS))} durationInFrames={Math.round(3 * FPS)}>
          <Audio src={sfxFile(n)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
