import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {FPS, clamp, easeInOut, easeOut, seg} from '../../../../../src/elfahman/lib/anim';
import {Cam, CamKey, Layer, camAt, shakeAt} from '../../../../../src/elfahman/lib/camera';
import {SetBack, SetFront, DESK_SCREEN_Y} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, HEAD, Pose, PoseKey, blinkTimes, mouthStates, poseAt, squashAt} from '../../../../../src/elfahman/lib/Character';
import {Captions, GOLD, Group, RED, YELLOW, Word} from '../../../../../src/elfahman/lib/Captions';
import {Sparkle, SweatDrop} from '../../../../../src/elfahman/lib/fx';
import {BOARDS_23, B15, HookBoard} from './Boards23';
import WORDS from './gas.words.json';
import ENV from './gas.env.json';
import TIMING from './gas.timing.json';
import WW from './gas.wordw.json';
// episode audio lives in the episode folder (series/elfahman/videos/23-gas-heater/audio), imported as files
import VO from '../audio/vo.mp3';
import S_SHOWER from '../audio/sfx/shower.wav';
import S_HISS from '../audio/sfx/hiss.wav';
import S_SLAM from '../audio/sfx/slam.wav';
import S_GAS from '../audio/sfx/gaswhoosh.wav';
import S_WOBBLE from '../audio/sfx/wobble.wav';
import S_STAMP from '../audio/sfx/stamp.wav';
import S_DIVE from '../audio/sfx/dive.wav';
import S_GULP from '../audio/sfx/gulp.wav';
import S_DRAIN from '../audio/sfx/drain.wav';
import S_COUGH from '../audio/sfx/cough.wav';
import S_SNIFF from '../audio/sfx/sniff.wav';
import S_DRIP from '../audio/sfx/drip.wav';
import S_HEART from '../audio/sfx/heart.wav';
import S_HIT from '../audio/sfx/hit.wav';
import S_DING from '../audio/sfx/dingc.wav';
import S_PING from '../audio/sfx/ping.wav';
import S_BUZZ from '../audio/sfx/buzz.wav';
import S_KNOB from '../audio/sfx/knob.wav';
import S_CREAK from '../audio/sfx/creak.wav';
import S_STEPS from '../audio/sfx/steps.wav';
import S_CHATTER from '../audio/sfx/chatter.wav';
import S_WIND from '../audio/sfx/wind.wav';
import S_POCK from '../audio/sfx/pock.wav';
import S_SWITCH from '../audio/sfx/switch.wav';
import S_LOW from '../audio/sfx/low.wav';
import S_SEND from '../audio/sfx/send.wav';

// Episode 23: "الدش السخن في الشتا… ممكن يكون آخر دش!". ONE eleven_v4 take of the fully diacritized VOICE TEXT (voice XFkxnO6GgzVSxqEN2NVq,
// 625 credits, tags inline exactly as #22), re-paced with tools/pace.py at 1.0x (silence only cut / digital silence added): sentence gaps 0.35-0.47 s,
// commas 0.17-0.24 s, "…" beats 0.26-0.34 s, 0.81 s mystery pause after "والأغرب؟", 0.4 s tail; line gain only (hook +4 dB, line 11 +1.5 dB,
// lines 16 / 18 -4 / -3 dB). 66.8 s. 19 story boards + the loop board (./Boards23.tsx), all drawn in code (0 picture credits).
// LAYOUT = video #22 (series/elfahman/videos/22-leftover-rice/code/Rice.tsx), copied exactly: set, board x 110 y 106 820 x 910 on the
// character plane, الفهمان at 0.42 sitting behind the desk, captions at y 1385, same camera framings, same HOOK CARD system. The study set stays
// normally lit the whole video (no room dim); only the board itself changes colour / dims.

// ============================================================ timing
const words = WORDS as (Word & {sent: number})[];
const wi = (i: number) => words[i].s;
const SENT = (TIMING as {sentences: {s: number; e: number}[]}).sentences;
export const GAS_DURATION_S = Math.round(TIMING.duration * FPS) / FPS;
const END = GAS_DURATION_S;
const NB = 20;
const T = {
  mumkin: wi(4), tajou: wi(45), point14: [wi(108), wi(110), wi(112)], lawnha: wi(153),
  twist: 36.22, fahman: 65.42, kasban: 65.98, // measured on vo.mp3 (timing.py onset check + energy): ميتين 36.22, الفهمان 65.42, كسبان 65.98
};
const HOOK_OUT = SENT[0].e + 0.3; // the hook card stays until the hook line has been spoken + 0.3 s ...
const HOOK_GONE = HOOK_OUT + 0.2; // ... then slides up and fades out over 0.2 s
const LOOP_IN = END - 0.4; // the last 0.4 s: back to the exact frame-0 board + hook card
const MQ = 15; // the mystery sentence / board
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
  [T.mumkin, 'explain'],        // "ممكن يكون آخر دش" -> explaining
  [SENT[1].s, 'thinking'],      // 2 حمادة shuts the window, lights the heater
  [SENT[2].s, 'worried'],       // 3 headache, dizzy (sweat drop)
  [SENT[3].s, 'temple'],        // 4 hand on temple (small, amused): "سخونية المية. لأ يا سيدي"
  [SENT[4].s, 'point_up'],      // 5 "طب إيه اللي بيحصل؟"
  [SENT[5].s, 'explain'],       // 6 the flame eats oxygen
  [T.tajou, 'shocked'],         // 7 "تجوع" (small)
  [SENT[7].s, 'thinking'],      // 8 he would smell gas?
  [SENT[8].s, 'explain'],       // 9 the smell is added
  [SENT[9].s, 'worried'],       // 10 no colour, smell, taste (sweat drop)
  [SENT[10].s, 'explain'],      // 11 "وجوه دمك"
  [T.twist, 'shocked'],         // TWIST exactly on "ميتين وخمسين مرة"
  [SENT[11].s, 'worried'],      // 12 serious (no sweat drop, no laugh)
  [SENT[12].s, 'point_up'],     // 13 "بص على لون النار"
  [wi(103), 'explain'],         // 14 blue / yellow
  [T.point14[0], 'point_up'],   //    finger up on "اقفل السخان"
  [T.point14[1] - 0.38, 'explain'],
  [T.point14[1], 'point_up'],   //    ... "افتح الشباك"
  [T.point14[2] - 0.36, 'explain'],
  [T.point14[2], 'point_up'],   //    ... "واطلع حالا"
  [SENT[14].s, 'laughing'],     // 15 the soft laugh (natural)
  [SENT[MQ].s, 'thinking'],     // 16 "والأغرب؟" held through the mystery pause
  [SENT[16].s, 'worried'],      // 17 serious, quiet (no sweat drop, no laugh, no wink)
  [SENT[18].s, 'explain'],      // 19 CTA
  [T.lawnha, 'point_up'],       // comments (no point-down pose in the library: finger up + the bouncing ⬇ under the comment bubble, as #16-#22)
  [T.fahman, 'temple'],         // hand on temple exactly on "الفهمان" (+ wink on "كسبان")
];
const MOUTH = mouthStates((ENV as {level: number[]}).level);
const BLINKS = blinkTimes(END, 22);
const CS = 0.42; // = #21 / #20 / #19 / #18 / #17
const CHAR_X = 540 - (CANVAS[0] * CS) / 2;
const CHAR_Y = DESK_SCREEN_Y - 1450 * CS;

// ============================================================ camera (2.5D) — framings = #21 / #20
const SHAKES: [number, number, number][] = [[T.twist, 12, 7], [T.fahman, 3, 10]];
const CAM0: Cam = {x: 520, y: 860, z: 180};
const BASE: Cam = {x: 512, y: 866, z: 125};
const NEAR: Cam = {x: 510, y: 850, z: 150};
const CAM_KEYS: CamKey[] = [
  [HOOK_OUT, HOOK_OUT + 0.6, BASE],                                // holds the opening framing while the hook card is up
  [SENT[2].s - 0.05, SENT[2].s + 0.4, NEAR],                       // 3 the shower: headache, dizzy
  [SENT[4].s - 0.1, SENT[4].s + 0.4, BASE],                        // 5 the dive into the heater
  [SENT[6].s - 0.05, SENT[6].s + 0.4, NEAR],                       // 7 the hungry flame
  [SENT[8].s - 0.1, SENT[8].s + 0.4, BASE],                        // 9 the smell
  [SENT[9].s - 0.05, SENT[9].s + 0.4, NEAR],                       // 10 no colour / smell / taste
  [SENT[10].s - 0.1, SENT[10].s + 0.4, BASE],                      // 11 the blood vessel
  [T.twist - 0.04, T.twist + 0.1, {x: 540, y: 900, z: 270}],       // TWIST punch-in exactly on "ميتين وخمسين مرة"
  [SENT[11].s - 0.15, SENT[11].s + 0.4, BASE],                     // eases out of the punch on the next line
  [SENT[12].s - 0.05, SENT[12].s + 0.4, NEAR],                     // 13 the flame colour
  [SENT[14].s - 0.1, SENT[14].s + 0.4, BASE],                      // 15 حمادة in the blanket
  [SENT[MQ].s - 0.1, MYST[1] - 0.02, {x: 512, y: 880, z: 200}],    // slow push on the question + the mystery pause
  [MYST[1] - 0.02, MYST[1] + 0.4, NEAR],                           // 17-18 stay NEAR: quiet, no punch, no shake on the second reveal
  [SENT[18].s - 0.1, SENT[18].s + 0.4, BASE],                      // 19 CTA
  [T.fahman - 0.1, T.fahman + 0.5, CAM0],                          // ends on the opening framing (loop)
];

// ============================================================ captions (from line 2): cards by hand (2-3 words), numbers as digits, key words coloured, ZERO tashkeel
const strip = (w: string) => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, ''); // harakat / shadda / sukun only (NOT the Arabic-Indic digits U+0660-0669)
const REP: Record<number, string | null> = {83: '٢٥٠', 84: null}; // "ميتين وخمسين مرة" -> "٢٥٠ مرة" (spoken words unchanged)
const Y = YELLOW, R = RED;
const COL: Record<number, string> = {
  8: Y, 10: Y, 11: Y, 15: Y, 18: R, 19: R, 24: Y, 25: Y, 33: Y, 38: Y, 41: Y, 42: R, 49: R, 50: R, 51: R, 57: Y, 58: Y, 66: Y,
  70: R, 72: R, 74: R, 81: Y, 83: R, 85: R, 92: R, 93: R, 94: R, 95: R, 101: Y, 102: Y, 103: Y, 105: R, 106: R, 107: R, 109: Y, 112: R, 113: R,
  114: Y, 120: Y, 126: Y, 127: Y, 128: Y, 132: R, 133: R, 134: R, 139: R, 140: R, 141: R, 144: Y, 145: Y, 151: Y, 153: Y, 154: Y,
};
const CARDS: number[][] = [
  [8, 9], [10, 11], [12, 13], [14, 15],
  [16, 17], [18], [19], [20, 21, 22],
  [23, 24, 25], [26, 27, 28],
  [29, 30], [31, 32],
  [33, 34, 35], [36, 37, 38], [39, 40], [41, 42],
  [43, 44, 45], [46, 47, 48], [49, 50, 51],
  [52, 53, 54], [55, 56], [57, 58],
  [59], [60, 61], [62, 63], [64, 65], [66],
  [67, 68], [69, 70], [71, 72], [73, 74],
  [75, 76], [77, 78], [79, 80, 81], [82], [83, 84, 85],
  [86, 87], [88, 89], [90, 91], [92, 93], [94, 95],
  [96, 97, 98], [99, 100], [101, 102],
  [103], [104], [105, 106, 107], [108, 109], [110, 111], [112, 113],
  [114, 115, 116], [117, 118], [119, 120], [121, 122], [123, 124],
  [125],
  [126, 127, 128], [129, 130], [131], [132, 133, 134], [135, 136, 137],
  [138], [139, 140, 141], [142, 143],
  [144, 145], [146, 147, 148], [149], [150, 151], [152], [153, 154],
  [155, 156],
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
  for (let i = 8; i < words.length; i++) if (!used.has(i)) throw new Error(`word ${i} not in a card`);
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
export const GAS_GROUPS = GROUPS;
void GOLD;
const CAP_Y = 1385; // = #21 / #20 / #19 / #18 / #17

// ============================================================ the HOOK CARD (= #22's system; only the text and colours change)
// 2 lines, Cairo Black, white with a thick black outline; "الدش السخن" yellow, "آخر دش" red. Sized from the measured widths so the
// widest line (line 1) fills x 110..918 (the box minus the right 15%).
const HOOK_L1: [string, string][] = [['الدش', YELLOW], ['السخن', YELLOW], ['في', '#fff'], ['الشتا…', '#fff']];
const HOOK_L2: [string, string][] = [['ممكن', '#fff'], ['يكون', '#fff'], ['آخر', RED], ['دش!', RED]];
const HOOK_W100 = (WW as Record<string, number>)['الدش السخن في الشتا…']; // line 1 at 100 px (Cairo Black, measured in headless Chromium): 1108.4
const HOOK_FS = Math.floor(808 / (HOOK_W100 / 100 + 0.2)); // + the outline on both sides
const HOOK_X = 514, HOOK_Y1 = 752, HOOK_Y2 = 874;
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
      </g>
    </svg>
  );
};
export const HOOK_INFO = {fs: HOOK_FS, x: HOOK_X, y1: HOOK_Y1, y2: HOOK_Y2, out: HOOK_OUT, gone: HOOK_GONE, loopIn: LOOP_IN};

// ============================================================ board (= #21 / #20: x 110, y 106, 820 x 910 on the character plane)
const BX = 110, BY = 106, BW = 820, BH = 910;
const INK = '#2d1c14';
const VIEW = {z: 1, cx: 540, cy: 600}; // board space 1080 x 1200 shown 1:1

// ============================================================ sound (synthesized SFX ~18 dB under the voice; no music)
type Cue = [number, string, number];
const D: Record<string, string> = {
  shower: S_SHOWER, hiss: S_HISS, slam: S_SLAM, gas: S_GAS, wobble: S_WOBBLE, stamp: S_STAMP, dive: S_DIVE, gulp: S_GULP, drain: S_DRAIN,
  cough: S_COUGH, sniff: S_SNIFF, drip: S_DRIP, heart: S_HEART, hit: S_HIT, ding: S_DING, ping: S_PING, buzz: S_BUZZ, knob: S_KNOB,
  creak: S_CREAK, steps: S_STEPS, chatter: S_CHATTER, wind: S_WIND, pock: S_POCK, switch: S_SWITCH, low: S_LOW, send: S_SEND,
};
const S = (i: number) => SENT[i].s;
const SFX: Cue[] = [
  [0, 'd:shower', 0.1], [0.02, 'd:hiss', 0.1],                                                            // 1 shower water + soft steam hiss
  [wi(9), 'd:slam', 0.3], [wi(14) + 0.45, 'd:knob', 0.25], [wi(14) + 0.5, 'd:gas', 0.28],                 // 2 window slam, knob, gas whoosh
  [S(2) + 0.05, 'd:shower', 0.08], [wi(19), 'd:wobble', 0.14],                                            // 3 shower + dizzy wobble
  [wi(26), 'd:stamp', 0.3],                                                                                // 4 stamp thud
  [S(5) - 0.6, 'd:dive', 0.26],                                                 // 5 whoosh dive
  [wi(37) - 0.1, 'd:gulp', 0.22], [wi(40), 'd:drain', 0.14],                                              // 6 gulps + drain tone
  [wi(46), 'd:cough', 0.24],                                                                               // 7 cough puffs
  [S(7) + 0.2, 'd:sniff', 0.3],                                                                            // 8 sniff
  [wi(62), 'd:drip', 0.2], [wi(62) + 0.4, 'd:drip', 0.18], [wi(62) + 0.8, 'd:drip', 0.18],                // 9 drips
  [wi(70), 'pop', 0.12], [wi(72), 'pop', 0.12], [wi(74), 'pop', 0.12],                                     // 10 three soft pops
  [S(10) + 0.1, 'd:heart', 0.2], [T.twist, 'd:hit', 0.3],                                                  // 11 heartbeat + stamp hit
  [S(11) + 0.1, 'blackout/sfx/tick', 0.06], [S(11) + 1.1, 'blackout/sfx/tick', 0.06],                       // 12 clock tick, very quiet
  [wi(99), 'd:ding', 0.16],                                                                                // 13 clear ding
  [wi(104), 'd:ping', 0.2], [wi(105) + 0.3, 'd:buzz', 0.12], [T.point14[0], 'd:knob', 0.3], [T.point14[1], 'd:creak', 0.16], [T.point14[2], 'd:steps', 0.22], // 14
  [S(14) + 0.05, 'd:wind', 0.12], [S(14) + 0.3, 'd:chatter', 0.14],                                       // 15 wind + teeth chatter
  // 16: silence
  [S(16) + 0.1, 'd:pock', 0.18], [wi(137) + 0.3, 'd:switch', 0.3],                                       // 17 racket pock + ball, soft light switch
  [wi(139), 'd:low', 0.06],                                                                                // 18 low soft tone, very quiet
  [wi(144) + 0.25, 'd:send', 0.24],                                                                        // 19 message send swoosh
  [T.fahman - 0.15, 'swish', 0.2], [T.fahman, 'pop', 0.18], [T.kasban, 'twinkle', 0.3],
];
const BOARD_SWISH: Cue[] = [1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14, 16, 18].map((i): Cue => [B(i) - 0.08, 'whoosh', 0.07]);
const sfxFile = (n: string) => (n.startsWith('d:') ? D[n.slice(2)] : staticFile(n.includes('/') ? `elfahman/${n}.wav` : `elfahman/sfx/${n}.wav`));

// ============================================================ composition
export const Gas: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const bi = t >= LOOP_IN ? -1 : boardAt(t);
  const b0 = bi < 0 ? END : B(bi), b1 = bi < 0 ? END : bi < NB - 1 ? B(bi + 1) : END;
  const lt = t - b0;
  const bt = bi === MQ ? Math.min(lt, MYST[0] - b0) : lt; // the "؟" board holds still in the mystery pause except the pulse
  const noPush = [0, 1, MQ, MQ + 1, MQ + 2, NB - 1, -1]; // 18 pans on from 17's night scene (no push)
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
  const sweat = pose === 'worried' && t < SENT[11].s; // beats 3 + 10 only; the serious beats 12 / 17 / 18 have no sweat drop
  const myst = seg(t, SENT[MQ].s, MYST[0]) * (1 - seg(t, MYST[1] - 0.02, MYST[1] + 0.1));
  const ROOM = 0.06; // the study set stays normally lit the whole video (= the series' base level)
  const ws = POSES.filter(([, p]) => p === 'worried').map(([k]) => k).filter((k) => k <= t).pop() ?? 0;
  const Board = bi > 0 ? BOARDS_23[bi] : null;
  const board = bi === 0 ? <HookBoard t={t} hk={hookK(t)} />
    : bi < 0 ? <HookBoard t={t - END} hk={hookK(t)} />          // the loop board: same drawing + layout as frame 0
      : bi === MQ ? <B15 t={bt} d={b1 - b0} b0={b0} tq={lt} />
        : Board && <Board t={bt} d={b1 - b0} b0={b0} />;
  return (
    <AbsoluteFill style={{backgroundColor: '#140e0b'}}>
      <Fonts />
      <SetBack cam={cam} dim={ROOM} />
      <Layer cam={cam} z={1000}>
        <div style={{position: 'absolute', left: BX - BW * 0.32, top: BY - BH * 0.48, width: BW * 1.64, height: BH * 1.96, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(255,233,176,0.18) 55%, rgba(255,233,176,0) 72%)'}} />
        <div style={{position: 'absolute', left: BX - 16, top: BY - 16, width: BW + 32, height: BH + 32, borderRadius: 26, background: '#8a5a33', border: `10px solid ${INK}`, boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: BX, top: BY, width: BW, height: BH, borderRadius: 14, overflow: 'hidden', border: `6px solid ${INK}`, boxSizing: 'border-box', background: '#21302b'}}>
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
