import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {FPS, clamp, easeInOut, easeOut, popIn, seg} from '../../../../../src/elfahman/lib/anim';
import {Cam, CamKey, Layer, camAt, shakeAt} from '../../../../../src/elfahman/lib/camera';
import {SetBack, SetFront, DESK_SCREEN_Y} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, HEAD, Pose, PoseKey, blinkTimes, mouthStates, poseAt, squashAt} from '../../../../../src/elfahman/lib/Character';
import {Captions, GOLD, Group, RED, YELLOW, Word} from '../../../../../src/elfahman/lib/Captions';
import {Sparkle, SweatDrop} from '../../../../../src/elfahman/lib/fx';
import {BOARDS_25, B7, HookBoard, wiNew} from './Boards25v2';
import WORDS from './eyes_v2.words.json';
import ENV from './eyes_v2.env.json';
import TIMING from './eyes_v2.timing.json';
import WW from './eyes_v2.wordw.json';
// episode audio lives in the episode folder (series/elfahman/videos/25-eyes-2050/audio), imported as files
import VO from '../audio/vo_v2.mp3';
import S_GPOP from '../audio/sfx/gpop.wav';
import S_GPOP2 from '../audio/sfx/gpop2.wav';
import S_GWHOOSH from '../audio/sfx/gwhoosh.wav';
import S_LOWTHUD from '../audio/sfx/lowthud.wav';
import S_BLIP from '../audio/sfx/blip.wav';
import S_SNATCH from '../audio/sfx/snatch.wav';
import S_AWW from '../audio/sfx/aww.wav';
import S_CRACK from '../audio/sfx/crack.wav';
import S_LOW from '../audio/sfx/low.wav';
import S_PAGE from '../audio/sfx/page.wav';
import S_HUM from '../audio/sfx/hum.wav';
import S_BLUR from '../audio/sfx/blur.wav';
import S_BELL from '../audio/sfx/bell.wav';
import S_CHIME from '../audio/sfx/chime.wav';
import S_DOOR from '../audio/sfx/doorcreak.wav';
import S_BOUNCE from '../audio/sfx/bounce.wav';
import S_CPOP from '../audio/sfx/cpop.wav';
import S_SEND from '../audio/sfx/send.wav';
import S_TICK from '../audio/sfx/tick.wav';

// Episode 25 v2 (fix round): line 2 removed (voice, captions, board); new line "والسبب مش الموبايل بس!" (1 short eleven_v4 take, 15 credits) after the hook,
// 0.40 s after it and 0.40 s before line 3; everything from line 3 on = v1 shifted by -1.233 s (tools_v2_audio.py). Episode 25: "نص الناس هيلبسوا نضارة سنة ٢٠٥٠". ONE eleven_v4 take of the fully diacritized VOICE TEXT (voice XFkxnO6GgzVSxqEN2NVq, 615 credits,
// tags inline exactly as #24, NO whisper tag), re-paced with tools/pace.py at 1.0x (silence only cut / digital silence added): sentence gaps 0.35-0.43 s,
// commas 0.16-0.23 s, "…" beats 0.28-0.34 s, 0.81 s mystery pause after "طب إيه اللي مشترك بينهم؟", 0.4 s tail; line gain only (tools_lines25.py).
// 63.3 s. 14 story boards + the hook / loop board (./Boards25.tsx), ALL drawn in code (0 generated pictures).
// LAYOUT = video #24 (series/elfahman/videos/24-hitchhiker-thumb/code/Hitch.tsx), copied exactly: set, board x 110 y 106 820 x 910 on the
// character plane, الفهمان at 0.42 sitting behind the desk, captions at y 1385, same camera framings, same HOOK CARD system (3 lines).
// The study set stays normally lit the whole video; only the board content changes (clean cream explainer board).

// ============================================================ timing
const words = WORDS as (Word & {sent: number})[];
const wi = (i: number) => words[i >= 19 ? i - 7 : i].s; // v1 indices (line 3 on = v2 index - 7 ... see Boards25v2)
const SENT = (TIMING as {sentences: {s: number; e: number}[]}).sentences;
export const EYES_V2_DURATION_S = Math.round(TIMING.duration * FPS) / FPS;
const END = EYES_V2_DURATION_S;
const NB = 15;
const T = {
  nos: wi(3), why: wiNew(8), mob: wiNew(10), bil: wi(27), laugh: wi(50), twist: wi(61), weak: wi(76), down: wi(122), give: wi(125), fahman: 61.67 - 1.233, kasban: 62.43 - 1.233,
  // measured on vo.mp3 (timing.py onset check): الفهمان 61.67, كسبان 62.43; "الحكاية" 23.90 (twist on "مش هي الحكاية كلها" = onset of "مش")
};
const HOOK_OUT = SENT[1].e + 0.3; // v2: the hook card stays until the NEW line (sentence 1) has been spoken + 0.3 s ...
const HOOK_GONE = HOOK_OUT + 0.2; // ... then slides up and fades out over 0.2 s
const LOOP_IN = END - 0.4; // the last 0.4 s: back to the exact frame-0 board + hook card
const MQ = 7; // the mystery sentence / board ("طب إيه اللي مشترك بينهم؟")
const MYST: [number, number] = [SENT[MQ].e, SENT[MQ + 1].s];
// board i starts on its sentence; board 1 waits for the hook card to leave
const B = (i: number) => (i === 0 ? 0 : SENT[i].s); // v2: board 1 (the new line) = the hook board + phone; board 2 on line 3 as in v1
const boardAt = (t: number) => { let i = 0; for (let k = 0; k < NB; k++) if (t >= B(k)) i = k; return i; };
// hook layout: 1 = drawing in the board's upper part + card; 0 = full board
const hookK = (t: number) => (t >= LOOP_IN ? easeInOut(seg(t, LOOP_IN, LOOP_IN + 0.12)) : 1 - easeInOut(seg(t, HOOK_OUT, HOOK_GONE)));

// ============================================================ character
const TALKABLE: Pose[] = ['hero', 'explain', 'point_up', 'thinking', 'temple', 'thumbs_up', 'worried'];
const POSES: PoseKey[] = [
  [0, 'hero'],                  // hook: raised eyebrows, half smile (shocked-lite) ...
  [T.nos, 'point_up'],          //   ... finger up on "نص الناس"
  [SENT[1].s, 'explain'],       // v2 new line "والسبب… مش الموبايل بس!" (confident, a little teasing)
  [SENT[2].s, 'explain'],       // 3 the globe ...
  [T.bil, 'shocked'],           //   ... small shocked stare on "مليار"
  [SENT[3].s, 'explain'],       // 4 حمادة + his son
  [T.laugh, 'laughing'],        // 5 "وشد منه الموبايل" (small laugh)
  [SENT[5].s, 'explain'],       // 6 "ماشي، كلام منطقي" ...
  [T.twist, 'shocked'],         //   TWIST exactly on "مش هي الحكاية كلها"
  [SENT[6].s, 'explain'],       // 7 Korea ...
  [T.weak, 'shocked'],          //   ... "نظرهم ضعيف"
  [SENT[MQ].s, 'thinking'],     // 8 "طب إيه اللي مشترك بينهم؟" held through the mystery pause
  [SENT[8].s, 'point_up'],      // 9 inside all day
  [SENT[9].s, 'explain'],       // 10 the eye (ANSWER)
  [SENT[10].s, 'explain'],      // 11 Taiwan ...
  [T.down, 'thumbs_up'],        //   ... thumbs up on "بدأت تنزل"
  [SENT[11].s, 'laughing'],     // 12 the laugh (natural) ...
  [T.give, 'explain'],          //   ... حمادة gives the phone back
  [SENT[12].s, 'point_up'],     // 13 + 14 CTA (no point-at-board pose in the library: finger up next to the board, as #16-#24)
  [T.fahman, 'temple'],         // hand on temple exactly on "الفهمان" (+ wink on "كسبان")
];
const MOUTH = mouthStates((ENV as {level: number[]}).level);
const BLINKS = blinkTimes(63.267, 25).filter((b) => b < 3.0 || b >= 7.336).map((b) => (b >= 7.336 ? b - 1.233 : b)).concat([4.9]); // v1 blinks, shifted with the tail
const CS = 0.42; // = #24 / #23 / #22 / #21 / #20 / #19 / #18 / #17
const CHAR_X = 540 - (CANVAS[0] * CS) / 2;
const CHAR_Y = DESK_SCREEN_Y - 1450 * CS;

// ============================================================ camera (2.5D) — framings = #24
const SHAKES: [number, number, number][] = [[T.twist, 12, 7], [T.fahman, 3, 10]];
const CAM0: Cam = {x: 520, y: 860, z: 180};
const BASE: Cam = {x: 512, y: 866, z: 125};
const NEAR: Cam = {x: 510, y: 850, z: 150};
const CAM_KEYS: CamKey[] = [
  [HOOK_OUT, HOOK_OUT + 0.6, BASE],                                // holds the opening framing while the hook card is up
  [SENT[2].s - 0.05, SENT[2].s + 0.4, NEAR],                       // 3 the globe
  [SENT[3].s - 0.1, SENT[3].s + 0.4, BASE],                        // 4 حمادة's house
  [SENT[5].s - 0.05, SENT[5].s + 0.4, NEAR],                       // 6 the ✗ over the phone
  [T.twist - 0.04, T.twist + 0.1, {x: 515, y: 800, z: 230}],       // TWIST punch-in exactly on "مش هي الحكاية كلها" (aimed at the board)
  [SENT[6].s - 0.15, SENT[6].s + 0.4, BASE],                       // eases out of the punch on the next line
  [SENT[MQ].s - 0.1, MYST[1] - 0.02, {x: 512, y: 880, z: 200}],    // slow push on the question + the mystery pause
  [MYST[1] - 0.02, MYST[1] + 0.4, BASE],                           // 9 inside all day
  [SENT[9].s - 0.05, SENT[9].s + 0.4, NEAR],                       // 10 the eye
  [SENT[10].s - 0.1, SENT[10].s + 0.4, BASE],                      // 11 Taiwan
  [SENT[12].s - 0.1, SENT[12].s + 0.4, NEAR],                      // 13 CTA
  [T.fahman - 0.1, T.fahman + 0.5, CAM0],                          // ends on the opening framing (loop)
];

// ============================================================ captions (from line 2): cards by hand (2-3 words), key words coloured, ZERO tashkeel
const strip = (w: string) => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, ''); // harakat / shadda / sukun / tanween only (NOT the Arabic-Indic digits U+0660-0669)
const REP: Record<number, string | null> = {};
const Y = YELLOW, R = RED;
const COL: Record<number, string> = { // v2 indices
  15: Y, 20: R, 33: Y, 34: Y, 35: Y, 38: R, 48: Y, 54: R, 55: R, 56: R, 57: R, 59: Y, 69: R, 70: R, 74: Y, 78: Y, 82: Y, 83: Y, 88: Y, 89: Y, 97: R, 98: R, 104: Y, 111: Y, 115: Y, 116: Y, 124: Y, 125: Y, 126: Y, 127: Y, 131: Y, 132: Y, 137: Y, 138: Y, 139: Y, 140: Y,
};
const CARDS: number[][] = [ // v2 indices; line 2's cards removed, the new line is on the hook card (no normal caption)
  [12, 13, 14], [15, 16], [17, 18], [19, 20], [21, 22], [23, 24, 25], [26, 27], [28, 29], [30, 31, 32], [33, 34, 35], [36, 37], [38, 39, 40], [41, 42], [43, 44, 45], [46], [47, 48], [49, 50], [51, 52, 53], [54, 55], [56, 57], [58, 59], [60, 61], [62, 63, 64], [65, 66], [67, 68], [69, 70], [71, 72], [73, 74], [75], [76, 77], [78, 79, 80], [81], [82, 83], [84, 85], [86, 87], [88, 89], [90, 91], [92, 93, 94], [95, 96], [97, 98], [99], [100, 101], [102, 103], [104, 105], [106, 107], [108, 109], [110, 111], [112, 113], [114], [115, 116], [117, 118], [119, 120], [121], [122, 123], [124, 125, 126], [127], [128], [129, 130], [131, 132], [133, 134], [135, 136], [137], [138, 139, 140], [141, 142], [143, 144], [145], [146, 147], [148, 149], [150, 151],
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
  for (let i = 12; i < words.length; i++) if (!used.has(i)) throw new Error(`word ${i} not in a card`);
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
export const EYES_GROUPS = GROUPS;
void GOLD;
const CAP_Y = 1385; // = #24 / #23 / #22 / #21 / #20 / #19 / #18 / #17

// ============================================================ the HOOK CARD (= #24's system). v2: a 4th line "والسبب مش الموبايل بس!" pops in exactly on "والسبب";
// at that moment lines 1-3 shrink evenly 95 -> 80 px and move up so all 4 lines stay inside x 110..910, y 620..1000. Line 4 is 1,226 px wide at
// 100 px (eyes_v2.wordw.json), so on one line inside the 800 px box it can be at most 64 px. Frame 0 and the loop = the v1 3-line card, unchanged.
const HOOK_L1: [string, string][] = [['سنة', '#fff'], ['٢٠٥٠', RED], ['…', '#fff']];
const HOOK_L2: [string, string][] = [['نص', YELLOW], ['الناس', YELLOW], ['هيبقوا', '#fff']];
const HOOK_L3: [string, string][] = [['لابسين', '#fff'], ['نضارة!', '#fff']];
const HOOK_L4: [string, string][] = [['والسبب', '#fff'], ['مش', RED], ['الموبايل', RED], ['بس!', '#fff']];
const HOOK_W100 = Math.max(...['سنة ٢٠٥٠…', 'نص الناس هيبقوا', 'لابسين نضارة!'].map((l) => (WW as Record<string, number>)[l])); // widest line at 100 px
const HOOK_FS = Math.min(98, Math.floor(800 / (HOOK_W100 / 100 + 0.2))); // + the outline on both sides (= v1: 95 px)
const HOOK_FS4 = Math.min(80, Math.floor(800 / ((WW as Record<string, number>)['والسبب مش الموبايل بس!'] / 100 + 0.2))); // line 4 (64 px)
const HOOK_FS13 = 80; // lines 1-3 once line 4 is up
const HOOK_X = 510, HOOK_Y1 = 698, HOOK_Y2 = 818, HOOK_Y3 = 938; // v1 3-line layout (ink y 619..972)
const H4 = {y1: 686, y2: 782, y3: 878, y4: 974}; // 4-line layout (ink box measured with hookbox25v2.mjs)
const HookCard: React.FC<{t: number}> = ({t}) => {
  const out = t < LOOP_IN ? seg(t, HOOK_OUT, HOOK_GONE) : 1 - seg(t, LOOP_IN, LOOP_IN + 0.12);
  if (out >= 1) return null;
  const o = 1 - out, dy = -70 * easeOut(out);
  const k4 = t < LOOP_IN ? easeOut(seg(t, T.why, T.why + 0.15)) : 0;
  const fs = HOOK_FS + (HOOK_FS13 - HOOK_FS) * k4;
  const ly = (a: number, b: number) => a + (b - a) * k4;
  const txt = (y: number, parts: [string, string][], f: number) => (
    <text x={HOOK_X} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={f}
      stroke="#000" strokeWidth={f * 0.2} strokeLinejoin="round" paintOrder="stroke" fill="#fff" style={{filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.35))'}}>
      {parts.map(([w, c], i) => <tspan key={i} fill={c}>{w}{i < parts.length - 1 && parts[i + 1][0] !== '…' ? ' ' : ''}</tspan>)}
    </text>
  );
  const p4 = t < LOOP_IN ? popIn(t - T.why, 0.22) : 0;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <g transform={`translate(0 ${dy})`}>
        {txt(ly(HOOK_Y1, H4.y1), HOOK_L1, fs)}
        {txt(ly(HOOK_Y2, H4.y2), HOOK_L2, fs)}
        {txt(ly(HOOK_Y3, H4.y3), HOOK_L3, fs)}
        {p4 > 0 && <g transform={`translate(${HOOK_X} ${H4.y4 - HOOK_FS4 * 0.25}) scale(${p4}) translate(${-HOOK_X} ${-(H4.y4 - HOOK_FS4 * 0.25)})`}>{txt(H4.y4, HOOK_L4, HOOK_FS4)}</g>}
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
const D: Record<string, string> = {gpop: S_GPOP, gpop2: S_GPOP2, gwhoosh: S_GWHOOSH, lowthud: S_LOWTHUD, blip: S_BLIP, snatch: S_SNATCH, aww: S_AWW, crack: S_CRACK, low: S_LOW, page: S_PAGE, hum: S_HUM, blur: S_BLUR, bell: S_BELL, chime: S_CHIME, door: S_DOOR, bounce: S_BOUNCE, cpop: S_CPOP, send: S_SEND, tick: S_TICK};
const S = (i: number) => SENT[i].s;
const KOREA_POPS = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k): Cue => [wi(76) + k * 0.09 + 0.1, 'd:gpop2', 0.07]);
const SFX: Cue[] = [
  [0.06, 'd:gpop', 0.1], [1.86, 'd:gpop', 0.08],                                                       // 1 the living glasses pop (hook)
  [S(2) - 0.05, 'd:gwhoosh', 0.16], [wi(22), 'pop', 0.08], [wi(27), 'd:lowthud', 0.26],                // 3 globe whoosh + low thud on "مليار"
  [S(3) + 0.15, 'd:blip', 0.14], [wi(40), 'd:blip', 0.1],                                              // 4 phone notification blip
  [wi(50) - 0.02, 'd:snatch', 0.22], [wi(51) + 0.05, 'd:aww', 0.12],                                   // 5 snatch swoosh + small sad "awww"
  [wi(61), 'd:crack', 0.24],                                                                           // 6 glass-crack tick on the ✗
  [S(6) + 0.1, 'whoosh', 0.06], [wi(72), 'pop', 0.08], ...KOREA_POPS,                                  // 7 young men pop in, glasses pop on (lighter)
  [wi(81), 'pop', 0.08], [MYST[0] + 0.05, 'd:low', 0.09],                                              // 8 near silence, one low soft tone
  [S(8), 'd:hum', 0.07], [wi(88) + 0.1, 'd:page', 0.2], [wi(89), 'd:tick', 0.1],                       // 9 classroom page-turn + soft hum
  [wi(102), 'boing', 0.18], [wi(104), 'pop', 0.08], [wi(106) + 0.05, 'd:blur', 0.16],                   // 10 elastic stretch "boing" + soft blur whoosh
  [wi(115), 'd:bell', 0.12], [wi(118), 'pop', 0.08], [wi(123) + 0.55, 'd:chime', 0.14],                 // 11 schoolyard bell + bright chime on ✔
  [wi(128), 'd:door', 0.12], [wi(131) + 0.15, 'd:bounce', 0.18], [wi(131) + 0.65, 'd:bounce', 0.12], [wi(134), 'pop', 0.08], // 12 door + ball
  [S(12), 'pop', 0.08], [wi(144), 'd:cpop', 0.2],                                                       // 13 comment pop
  [wi(146) + 0.05, 'd:send', 0.24],                                                                     // 14 message send swoosh
  [T.fahman - 0.15, 'swish', 0.2], [T.fahman, 'pop', 0.18], [T.kasban, 'twinkle', 0.3],
];
const BOARD_SWISH: Cue[] = [2, 3, 5, 6, 8, 9, 10, 11, 12, 13, 14].map((i): Cue => [B(i) - 0.08, 'whoosh', 0.07]);
const sfxFile = (n: string) => (n.startsWith('d:') ? D[n.slice(2)] : staticFile(n.includes('/') ? `elfahman/${n}.wav` : `elfahman/sfx/${n}.wav`));

// ============================================================ composition
export const EyesV2: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const bi = t >= LOOP_IN ? -1 : boardAt(t);
  const b0 = bi < 0 ? END : B(bi), b1 = bi < 0 ? END : bi < NB - 1 ? B(bi + 1) : END;
  const lt = t - b0;
  const bt = bi === MQ ? Math.min(lt, MYST[0] - b0) : lt; // the "؟" board holds still in the mystery pause except the pulse
  const noPush = [0, 1, 4, MQ, NB - 1, -1]; // 5 continues the scene before it (no push)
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
  const Board = bi > 0 ? BOARDS_25[bi] : null;
  const board = bi === 0 || bi === 1 ? <HookBoard t={t} hk={hookK(t)} ph={t - T.mob} />   // v2: the new line keeps the frame-0 faces (+ phone and ؟ on "الموبايل")
    : bi < 0 ? <HookBoard t={t - END} hk={hookK(t)} />          // the loop board: same drawing + layout as frame 0
      : bi === MQ ? <B7 t={bt} d={b1 - b0} b0={b0} tq={lt} />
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
