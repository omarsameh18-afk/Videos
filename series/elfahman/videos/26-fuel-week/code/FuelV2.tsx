import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {FPS, clamp, easeInOut, easeOut, popIn, seg} from '../../../../../src/elfahman/lib/anim';
import {Cam, CamKey, Layer, camAt, shakeAt} from '../../../../../src/elfahman/lib/camera';
import {SetBack, SetFront, DESK_SCREEN_Y} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, HEAD, Pose, PoseKey, blinkTimes, mouthStates, poseAt, squashAt} from '../../../../../src/elfahman/lib/Character';
import {Captions, GOLD, Group, RED, YELLOW, Word} from '../../../../../src/elfahman/lib/Captions';
import {Sparkle, SweatDrop} from '../../../../../src/elfahman/lib/fx';
import {T as Txt, YEL, INK} from '../../../../../src/elfahman/Boards17';
import {BOARDS_26, B9, HookBoard, TAPS} from './Boards26v2';
import WORDS from './fuel_v2.words.json';
import ENV from './fuel_v2.env.json';
import TIMING from './fuel_v2.timing.json';
import WW from './fuel_v2.wordw.json';
// episode audio lives in the episode folder (series/elfahman/videos/26-fuel-week/audio), imported as files
import VO from '../audio/vo_v2.mp3';
import S_PUMPBUZZ from '../audio/sfx/pumpbuzz.wav';
import S_HORNS from '../audio/sfx/horns.wav';
import S_SADBEEP from '../audio/sfx/sadbeep.wav';
import S_DOORTHUD from '../audio/sfx/doorthud.wav';
import S_WIND from '../audio/sfx/wind.wav';
import S_TRUCK from '../audio/sfx/truckstop.wav';
import S_WHISTLE from '../audio/sfx/whistle.wav';
import S_FLOPS from '../audio/sfx/flops.wav';
import S_GEN from '../audio/sfx/genrumble.wav';
import S_SQUEAK from '../audio/sfx/squeak.wav';
import S_BELL from '../audio/sfx/bell.wav';
import S_LOW from '../audio/sfx/low.wav';
import S_FILM from '../audio/sfx/filmthud.wav';
import S_KEYS from '../audio/sfx/keys.wav';
import S_VALVE from '../audio/sfx/valve.wav';
import S_OFF from '../audio/sfx/offclick.wav';
import S_PING from '../audio/sfx/ping.wav';
import S_STAMP from '../audio/sfx/stamp.wav';
import S_PAGE from '../audio/sfx/page.wav';
import S_CPOP from '../audio/sfx/cpop.wav';
import S_TICK from '../audio/sfx/tick.wav';
import S_FUELDIN from '../audio/sfx/fueldin.wav';
import S_SEND from '../audio/sfx/send.wav';
import S_COUGH from '../audio/sfx/cough.wav';
import S_TOK from '../audio/sfx/tok.wav';

// Episode 26 v2 (fix round): lines 7-9 replaced by ONE new eleven_v4 take (143 credits) spliced into the v1 voice (vo_v2.mp3: cut on the measured
// silences, 15 ms fades, per-line gain to the body average); everything after line 9 = v1 shifted by +0.839 s. Word indices after line 9 are +2.
// Episode 26: "لو البنزين خلص من الدنيا أسبوع" (part 4 of the "لو … أسبوع" series after #17 / #18 / #19). ONE eleven_v4 take of the fully diacritized
// VOICE TEXT (voice XFkxnO6GgzVSxqEN2NVq, 646 credits, tags inline exactly as #24/#25, NO whisper tag), re-paced with tools/pace.py at 1.0x (silence only
// cut / digital silence added): sentence gaps 0.35-0.45 s, commas 0.17-0.23 s, "…" beats 0.26-0.32 s, 0.79 s mystery pause after "خيال؟", 0.4 s tail;
// line gain only (tools_lines26.py). 67.4 s. 16 story boards + the hook / loop board (./Boards26.tsx), ALL drawn in code (0 generated pictures).
// LAYOUT = video #24 (series/elfahman/videos/24-hitchhiker-thumb/code/Hitch.tsx, as copied by #25 Eyes.tsx), unchanged: set, board x 110 y 106 820 x 910 on
// the character plane, الفهمان at 0.42 sitting behind the desk, captions at y 1385, same camera framings, same HOOK CARD system (3 lines).
// #17/#18 board elements: the DAY COUNTER (the DayPill look: yellow pill, ink outline, Cairo Black) in the board's top-left corner, lines 2-9;
// the "real event" tint (desaturated + film grain) on lines 11-14. The study set stays normally lit the whole video.

// ============================================================ timing
const words = WORDS as (Word & {sent: number})[];
const wi = (i: number) => words[i].s;
const SENT = (TIMING as {sentences: {s: number; e: number}[]}).sentences;
export const FUEL_V2_DURATION_S = Math.round(TIMING.duration * FPS) / FPS;
const END = FUEL_V2_DURATION_S;
const NB = 17;
const T = {
  q: wi(7), baasha: wi(26), raaken: wi(37), legs: wi(46), stop: wi(54), pile: wi(61), gen: wi(75), refuel: wi(78), laugh: words[89].e,
  twist: wi(104), seven: wi(122), bags: wi(139), write: wi(153), fahman: 66.639, kasban: 67.369,
  // v1 onsets (حصل 43.02, الفهمان 65.80, كسبان 66.53) + the +0.839 s shift of everything after line 9
};
const HOOK_OUT = SENT[0].e + 0.3; // the hook card stays until the hook line has been spoken + 0.3 s ...
const HOOK_GONE = HOOK_OUT + 0.2; // ... then slides up and fades out over 0.2 s
const LOOP_IN = END - 0.4; // the last 0.4 s: back to the exact frame-0 board + hook card
const MQ = 9; // the mystery sentence / board ("إنت فاكر ده كله خيال؟")
const MYST: [number, number] = [SENT[MQ].e, SENT[MQ + 1].s];
const B = (i: number) => (i === 0 ? 0 : i === 1 ? HOOK_GONE : SENT[i].s);
const boardAt = (t: number) => { let i = 0; for (let k = 0; k < NB; k++) if (t >= B(k)) i = k; return i; };
const hookK = (t: number) => (t >= LOOP_IN ? easeInOut(seg(t, LOOP_IN, LOOP_IN + 0.12)) : 1 - easeInOut(seg(t, HOOK_OUT, HOOK_GONE)));

// ============================================================ day counter (#17/#18 DayPill look, small, top-left, flips on the day words; gone from line 10)
const DAYS: [number, string][] = [[Math.max(wi(9), HOOK_GONE + 0.05), 'يوم ١'], [wi(38), 'يوم ٣'], [wi(48), 'يوم ٤'], [wi(70), 'يوم ٥'], [wi(80), 'يوم ٧']];
const DAY_OFF = SENT[MQ].s;
const DayCounter: React.FC<{t: number}> = ({t}) => {
  if (t < DAYS[0][0] - 0.01 || t >= DAY_OFF + 0.2) return null;
  let k = 0; for (let i = 0; i < DAYS.length; i++) if (t >= DAYS[i][0]) k = i;
  const dt = t - DAYS[k][0];
  const flipIn = k === 0 ? popIn(dt, 0.25) : 1;
  const fy = k > 0 && dt < 0.22 ? Math.abs(Math.cos((dt / 0.22) * Math.PI)) : 1; // flip: squash to 0 and back, the text swaps at the middle
  const txt = k > 0 && dt < 0.11 ? DAYS[k - 1][1] : DAYS[k][1];
  const out = 1 - seg(t, DAY_OFF, DAY_OFF + 0.2);
  return (
    <g transform={`translate(150 78) scale(${flipIn * out} ${flipIn * out * fy})`}>
      <rect x={-118} y={-46} width={236} height={92} rx={46} fill="#000" opacity={0.3} transform="translate(5 7)" />
      <rect x={-118} y={-46} width={236} height={92} rx={46} fill={YEL} stroke={INK} strokeWidth={7} />
      <Txt x={0} y={3} size={56} color={INK}>{txt}</Txt>
    </g>
  );
};
// ============================================================ the subscribe label (beats 15-16 only): pops on "وإنت", gone before the ending
const SUB_IN = SENT[14].s, SUB_OUT = SENT[16].s - 0.3;
const Bell: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${12 * Math.sin(t * 10)}) scale(${s})`}>
    <path d="M -34 20 Q -34 -34 0 -38 Q 34 -34 34 20 L 42 30 L -42 30 Z" fill={YEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={38} r={9} fill={YEL} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-42} r={6} fill={YEL} stroke={INK} strokeWidth={4} />
  </g>
));
const SubLabel: React.FC<{t: number}> = ({t}) => {
  const s = popIn(t - SUB_IN) * (1 - seg(t, SUB_OUT, SUB_OUT + 0.2));
  if (s <= 0) return null;
  return (
    <g transform={`translate(400 76) scale(${s})`}>
      <rect x={-360} y={-48} width={720} height={96} rx={48} fill={RED} stroke={INK} strokeWidth={7} />
      <Txt x={40} y={0} size={44} color="#fff">الجزء الجاي قريب… اشترك</Txt>
      <Bell x={-305} y={-2} s={0.72} t={t} />
    </g>
  );
};
// ============================================================ "real event" tint (lines 11-14): slightly desaturated + warm film + grain
const REAL_IN = SENT[10].s, REAL_OUT = SENT[14].s;
const realK = (t: number) => seg(t, REAL_IN - 0.05, REAL_IN + 0.25) * (1 - seg(t, REAL_OUT - 0.1, REAL_OUT + 0.1));

// ============================================================ character
const TALKABLE: Pose[] = ['hero', 'explain', 'point_up', 'thinking', 'temple', 'thumbs_up', 'worried'];
const POSES: PoseKey[] = [
  [0, 'hero'],                  // 1 hook: raised eyebrows, half smile (shocked-lite) ...
  [T.q, 'point_up'],            //   ... finger up on "هيحصل إيه"
  [SENT[1].s, 'explain'],       // 2 day 1, the queue
  [T.baasha, 'shocked'],        // 3 small shocked stare on "خلص يا باشا"
  [SENT[3].s, 'explain'],       // 4 the microbus ...
  [T.raaken, 'laughing'],       //   ... small laugh on "راكن"
  [SENT[4].s, 'explain'],       // 5 day 3, empty street ...
  [T.legs, 'thumbs_up'],        //   ... ironic thumbs up on "على رجليه"
  [SENT[5].s, 'explain'],       // 6 day 4 ...
  [T.stop, 'worried'],          //   ... worried + sweat drop from "وقفت"
  [T.pile, 'temple'],           // 7 hand on temple on "جبل"
  [SENT[7].s, 'worried'],       // 8 day 5, hospital: worried + sweat drop
  [SENT[8].s, 'explain'],       // 9 day 7, the bike ...
  [T.laugh, 'laughing'],        //   ... natural laugh with the [laughs]
  [SENT[MQ].s, 'thinking'],     // 10 "إنت فاكر ده كله خيال؟" held through the mystery pause
  [SENT[10].s, 'explain'],      // 11 the year card ...
  [T.twist, 'shocked'],         //   TWIST: shocked stare exactly on "حصل بجد"
  [SENT[11].s, 'explain'],      // 12 hackers, pipeline
  [SENT[12].s, 'explain'],      // 13 one state ...
  [T.seven, 'shocked'],         //   ... small shocked stare on "سبعة من كل عشر"
  [SENT[13].s, 'explain'],      // 14 PAYOFF ...
  [T.bags, 'temple'],           //   ... hand on temple on "أكياس بلاستيك" ...
  [words[140].e + 0.05, 'laughing'], //   ... + a short natural laugh
  [SENT[14].s, 'thinking'],     // 15 comment question (hand on chin) ...
  [T.write, 'point_up'],        //   ... finger up toward the viewer on "اكتبهالي"
  [SENT[15].s, 'point_up'],     // 16 SEND (no point-at-board pose in the library: finger up next to the board, as #16-#25)
  [wi(158), 'explain'],
  [T.fahman, 'temple'],         // hand on temple exactly on "الفهمان" (+ wink on "كسبان")
];
const MOUTH = mouthStates((ENV as {level: number[]}).level);
const BLINKS = blinkTimes(END, 26);
const CS = 0.42; // = #25 / #24 / #23 / ... / #17
const CHAR_X = 540 - (CANVAS[0] * CS) / 2;
const CHAR_Y = DESK_SCREEN_Y - 1450 * CS;

// ============================================================ camera (2.5D) — framings = #24 / #25
const SHAKES: [number, number, number][] = [[T.twist, 12, 7], [T.fahman, 3, 10]];
const CAM0: Cam = {x: 520, y: 860, z: 180};
const BASE: Cam = {x: 512, y: 866, z: 125};
const NEAR: Cam = {x: 510, y: 850, z: 150};
const CAM_KEYS: CamKey[] = [
  [HOOK_OUT, HOOK_OUT + 0.6, BASE],                                // holds the opening framing while the hook card is up
  [SENT[2].s - 0.05, SENT[2].s + 0.4, NEAR],                       // 3 the pump
  [SENT[3].s - 0.1, SENT[3].s + 0.4, BASE],                        // 4 microbus
  [SENT[5].s - 0.05, SENT[5].s + 0.4, NEAR],                       // 6 day 4
  [SENT[6].s - 0.1, SENT[6].s + 0.4, BASE],                        // 7 garbage
  [SENT[8].s - 0.05, SENT[8].s + 0.4, NEAR],                       // 9 the bike
  [SENT[MQ].s - 0.1, MYST[1] - 0.02, {x: 512, y: 880, z: 200}],    // slow push on the question + the mystery pause
  [MYST[1] - 0.02, MYST[1] + 0.4, BASE],                           // 11 year card
  [T.twist - 0.04, T.twist + 0.1, {x: 515, y: 800, z: 230}],       // TWIST punch-in exactly on "حصل بجد" (aimed at the board)
  [SENT[11].s - 0.15, SENT[11].s + 0.4, BASE],                     // eases out of the punch on the next line
  [SENT[13].s - 0.05, SENT[13].s + 0.4, NEAR],                     // 14 payoff
  [SENT[14].s - 0.1, SENT[14].s + 0.4, BASE],                      // 15 CTA
  [T.fahman - 0.1, T.fahman + 0.5, CAM0],                          // ends on the opening framing (loop)
];

// ============================================================ captions (from line 2): cards by hand (2-3 words), key words coloured, ZERO tashkeel
const strip = (w: string) => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, ''); // harakat / shadda / sukun / tanween only (NOT the Arabic-Indic digits)
const REP: Record<number, string | null> = {100: '٢٠٢١', 101: null, 102: null}; // the year is shown as "٢٠٢١" while the voice says it in words
const Y = YELLOW, R = RED;
const COL: Record<number, string> = {
  15: Y, 26: R, 27: R, 28: R, 37: Y, 46: Y, 47: Y, 58: R, 61: Y, 69: R, 75: Y, 76: Y, 78: R, 79: R, 91: Y, 92: Y, 93: Y,
  98: Y, 100: R, 104: R, 105: R, 109: R, 115: Y, 116: Y, 117: Y, 122: Y, 123: Y, 124: Y, 125: Y, 139: R, 140: R, 147: Y, 148: Y, 149: Y, 150: Y,
  153: Y, 154: Y, 160: Y,
};
const CARDS: number[][] = [
  [9, 10], [11, 12, 13], [14, 15], [16, 17], [18, 19],
  [20, 21], [22, 23], [24, 25], [26, 27, 28],
  [29, 30, 31], [32, 33], [34, 35], [36, 37],
  [38, 39], [40, 41, 42], [43, 44, 45], [46, 47],
  [48, 49], [50, 51, 52], [53, 54], [55, 56], [57, 58],
  [59, 60, 61], [62, 63], [64, 65, 66], [67, 68, 69],
  [70, 71], [72, 73], [74, 75], [76, 77], [78, 79],
  [80, 81], [82, 83, 84], [85, 86], [87, 88, 89], [90], [91, 92, 93],
  [94, 95], [96, 97, 98],
  [99, 100, 101, 102], [103, 104, 105], [106, 107],
  [108, 109], [110, 111, 112], [113, 114], [115, 116, 117],
  [118, 119, 120], [121, 122], [123, 124, 125], [126, 127],
  [128, 129], [130, 131, 132], [133, 134], [135, 136], [137, 138], [139, 140],
  [141], [142, 143, 144], [145, 146], [147, 148], [149, 150], [151, 152], [153],
  [154, 155], [156, 157], [158, 159, 160],
  [161, 162],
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
  for (let i = 9; i < words.length; i++) if (!used.has(i)) throw new Error(`word ${i} not in a card`);
  const last = out[out.length - 1];
  last.style = 'gold'; last.fs = 104; last.words[0].s = T.fahman; last.words[1].s = T.kasban; last.s = T.fahman;
  for (const g of out) if (g.style === undefined) g.fs = 92;
  out[0].s = HOOK_GONE; // no normal caption while the hook card is up
  for (const g of out) for (const w of g.words) w.w = strip(w.w);
  const ww = WW as Record<string, number>;
  const cl = (w: string) => w.replace(/\.\.\.|…/g, '').replace(/[.،,:!؟?]$/g, '');
  for (const g of out) {
    g.w100 = g.words.reduce((a, w, j) => a + (ww[cl(w.w)] ?? ww[w.w] ?? 60 * cl(w.w).length) + (j ? ww[' '] : 0), 0);
    g.maxW = 780;
  }
  for (let k = 0; k < out.length; k++) { const nx = out[k + 1]; out[k].e = nx ? (nx.s - (out[k].e || nx.s) < 1.2 ? nx.s : out[k].e + 0.25) : 1e9; }
  return out;
})();
export const FUEL_V2_GROUPS = GROUPS;
void GOLD;
const CAP_Y = 1385; // = #25 / #24 / ... / #17

// ============================================================ the HOOK CARD (= #24/#25's system; only the text, the colours and the number of lines change)
// 3 lines, Cairo Black, white with a thick black outline; "البنزين خلص" red, "أسبوع" yellow. Sized from the measured widths so the widest line fits the
// 800 px box (x 110..910, centred on x 510), clamped to 98 px so the 3 lines' ink (descenders included) stays between y 620 and 1000.
const HOOK_L1: [string, string][] = [['لو', '#fff'], ['البنزين', RED], ['خلص', RED]];
const HOOK_L2: [string, string][] = [['من', '#fff'], ['الدنيا', '#fff'], ['كلها', '#fff'], ['أسبوع', YELLOW], ['…', '#fff']];
const HOOK_L3: [string, string][] = [['هيحصل', '#fff'], ['إيه؟', '#fff']];
export const HOOK_LINES = ['لو البنزين خلص', 'من الدنيا كلها أسبوع…', 'هيحصل إيه؟'];
// each line as big as fits the 800 px box (+ the outline on both sides), capped at 98 px (= #24): line 2 is 1,043 px wide at 100 px -> 75 px
const HOOK_FSL = HOOK_LINES.map((l) => Math.min(98, Math.floor(800 / ((WW as Record<string, number>)[l] / 100 + 0.2))));
const HOOK_FS = Math.max(...HOOK_FSL);
const HOOK_X = 510, HOOK_Y1 = 698, HOOK_Y2 = 818, HOOK_Y3 = 938;
const HookCard: React.FC<{t: number}> = ({t}) => {
  const out = t < LOOP_IN ? seg(t, HOOK_OUT, HOOK_GONE) : 1 - seg(t, LOOP_IN, LOOP_IN + 0.12);
  if (out >= 1) return null;
  const o = 1 - out, dy = -70 * easeOut(out);
  const txt = (y: number, parts: [string, string][], fs: number) => (
    <text x={HOOK_X} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={fs}
      stroke="#000" strokeWidth={fs * 0.2} strokeLinejoin="round" paintOrder="stroke" fill="#fff" style={{filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.35))'}}>
      {parts.map(([w, c], i) => <tspan key={i} fill={c}>{w}{i < parts.length - 1 && parts[i + 1][0] !== '…' ? ' ' : ''}</tspan>)}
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
export const HOOK_INFO = {fs: HOOK_FS, fsl: HOOK_FSL, x: HOOK_X, y1: HOOK_Y1, y2: HOOK_Y2, y3: HOOK_Y3, out: HOOK_OUT, gone: HOOK_GONE, loopIn: LOOP_IN};

// ============================================================ board (= #24 / #25: x 110, y 106, 820 x 910 on the character plane)
const BX = 110, BY = 106, BW = 820, BH = 910;
const VIEW = {z: 1, cx: 540, cy: 600}; // board space 1080 x 1200 shown 1:1

// ============================================================ sound (synthesized SFX ~18 dB under the voice; no music)
type Cue = [number, string, number];
const D: Record<string, string> = {pumpbuzz: S_PUMPBUZZ, horns: S_HORNS, sadbeep: S_SADBEEP, doorthud: S_DOORTHUD, wind: S_WIND, truck: S_TRUCK, whistle: S_WHISTLE,
  flops: S_FLOPS, gen: S_GEN, squeak: S_SQUEAK, bell: S_BELL, low: S_LOW, film: S_FILM, keys: S_KEYS, valve: S_VALVE, off: S_OFF, ping: S_PING, stamp: S_STAMP,
  page: S_PAGE, cpop: S_CPOP, tick: S_TICK, fueldin: S_FUELDIN, send: S_SEND, cough: S_COUGH, tok: S_TOK};
const S = (i: number) => SENT[i].s;
const OFF_T = [0, 1, 2, 3, 4, 5, 6].map((k): Cue => [wi(122) + k * ((words[125].e - wi(122)) / 7), 'd:off', 0.09]);
const SFX: Cue[] = [
  [0.05, 'd:pumpbuzz', 0.1],                                                                            // 1 pump beep + low error buzz
  [S(1) + 0.3, 'd:horns', 0.07], [wi(17), 'd:horns', 0.08],                                             // 2 far car horns
  [wi(21), 'd:tick', 0.12], [wi(21) + 0.3, 'd:tick', 0.1], [wi(21) + 0.6, 'd:tick', 0.1], [wi(26), 'd:sadbeep', 0.13], // 3 clock + sad empty beep
  [wi(35) - 0.3, 'whoosh', 0.06], [wi(37), 'd:doorthud', 0.16],                                         // 4 door thud + dust puff
  [S(4), 'd:wind', 0.1], [wi(44), 'step', 0.06], [wi(45), 'step', 0.06], [wi(46), 'step', 0.06], [wi(47), 'step', 0.06], // 5 wind + footsteps
  [S(5) + 0.1, 'd:truck', 0.1], [wi(58), 'd:whistle', 0.1],                                             // 6 truck stops + wind whistle in the shelves
  [wi(61) - 0.25, 'd:flops', 0.16], [wi(65) - 0.3, 'd:truck', 0.08], [wi(69), 'd:cough', 0.14],         // 7 bag flops, truck engine coughs and dies (no gulp)
  [wi(75) - 0.05, 'd:gen', 0.1],                                                                        // 8 generator rumble that sputters
  [S(8) + 0.2, 'd:squeak', 0.08], [wi(86), 'd:bell', 0.1], ...TAPS().map((x): Cue => [x, 'd:tok', 0.16]), // 9 squeaky small bike + bell + a tiny "tok" per chin tap
  [MYST[0] + 0.05, 'd:low', 0.09],                                                                      // 10 near silence, one low soft tone
  [S(10), 'd:film', 0.14], [wi(107) - 0.1, 'whoosh', 0.06],                                             // 11 film-reel click + soft thud on the year
  [wi(109), 'd:keys', 0.14], [wi(114), 'd:valve', 0.12], [wi(115), 'pop', 0.08],                         // 12 keyboard clicks + valve squeak
  ...OFF_T,                                                                                             // 13 seven small "off" clicks
  [S(13) + 0.05, 'd:ping', 0.12], [wi(139), 'd:stamp', 0.22],                                           // 14 phone ping + stamp
  [wi(143), 'd:page', 0.18], [wi(149), 'd:cpop', 0.14], [wi(153), 'd:tick', 0.08], [wi(153) + 0.25, 'd:tick', 0.07], // 15 page flip + "pop" + typing ticks
  [S(15) + 0.2, 'd:send', 0.2], [wi(160), 'd:fueldin', 0.14],                                            // 16 send swoosh + fuel-light ding
  [T.fahman - 0.15, 'swish', 0.2], [T.fahman, 'pop', 0.18], [T.kasban, 'twinkle', 0.3],
];
const BOARD_SWISH: Cue[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((i): Cue => [B(i) - 0.08, 'whoosh', 0.06]);
const sfxFile = (n: string) => (n.startsWith('d:') ? D[n.slice(2)] : staticFile(n.includes('/') ? `elfahman/${n}.wav` : `elfahman/sfx/${n}.wav`));

// ============================================================ composition
export const FuelV2: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const bi = t >= LOOP_IN ? -1 : boardAt(t);
  const b0 = bi < 0 ? END : B(bi), b1 = bi < 0 ? END : bi < NB - 1 ? B(bi + 1) : END;
  const lt = t - b0;
  const bt = bi === MQ ? Math.min(lt, MYST[0] - b0) : lt; // the "؟" board holds still in the mystery pause except the pulse
  const noPush = [0, 1, MQ, NB - 1, -1];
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
  const sweat = pose === 'worried';
  const myst = seg(t, SENT[MQ].s, MYST[0]) * (1 - seg(t, MYST[1] - 0.02, MYST[1] + 0.1));
  const ROOM = 0.06; // the study set stays normally lit the whole video (= the series' base level)
  const ws = POSES.filter(([, p]) => p === 'worried').map(([k]) => k).filter((k) => k <= t).pop() ?? 0;
  const rk = realK(t);
  const Board = bi > 0 ? BOARDS_26[bi] : null;
  const board = bi === 0 ? <HookBoard t={t} hk={hookK(t)} />
    : bi < 0 ? <HookBoard t={t - END} hk={hookK(t)} />          // the loop board: same drawing + layout as frame 0
      : bi === MQ ? <B9 t={bt} d={b1 - b0} b0={b0} tq={lt} />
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
            <div style={{position: 'absolute', inset: 0, transformOrigin: `${VIEW.cx}px ${VIEW.cy}px`, transform: `scale(${cut})`,
              filter: rk > 0 ? `saturate(${1 - 0.4 * rk}) sepia(${0.2 * rk}) contrast(${1 + 0.05 * rk})` : undefined}}>
              {board}
            </div>
            <svg width={1080} height={1200} style={{position: 'absolute', left: 0, top: 0}}>
              <DayCounter t={t} />
              <SubLabel t={t} />
            </svg>
          </div>
          {rk > 0 && <svg width={BW} height={BH} style={{position: 'absolute', inset: 0, opacity: 0.2 * rk, mixBlendMode: 'multiply'}}>
            <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 9} /><feColorMatrix type="saturate" values="0" /></filter>
            <rect width={BW} height={BH} filter="url(#grain)" />
          </svg>}
          {rk > 0 && <div style={{position: 'absolute', inset: 0, opacity: rk, background: 'radial-gradient(ellipse 70% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(40,28,14,0.35) 100%)'}} />}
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
