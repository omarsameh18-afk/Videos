import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {FPS, clamp, easeInOut, easeOut, seg} from '../../../../../src/elfahman/lib/anim';
import {Cam, CamKey, Layer, camAt, shakeAt} from '../../../../../src/elfahman/lib/camera';
import {SetBack, SetFront, DESK_SCREEN_Y} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, HEAD, Pose, PoseKey, blinkTimes, mouthStates, poseAt, squashAt} from '../../../../../src/elfahman/lib/Character';
import {Captions, GOLD, Group, RED, YELLOW, Word} from '../../../../../src/elfahman/lib/Captions';
import {Sparkle, SweatDrop} from '../../../../../src/elfahman/lib/fx';
import {BOARDS_22, B9, PotBoard} from './Boards22';
import WORDS from './rice.words.json';
import ENV from './rice.env.json';
import TIMING from './rice.timing.json';
import WW from './rice.wordw.json';
// episode audio lives in the episode folder (series/elfahman/videos/22-leftover-rice/audio), imported as files
import VO from '../audio/vo.mp3';
import S_LID from '../audio/sfx/lid.wav';
import S_HISS from '../audio/sfx/hiss.wav';
import S_SWITCH from '../audio/sfx/switch.wav';
import S_FWOOMP from '../audio/sfx/fwoomp.wav';
import S_BOIL from '../audio/sfx/boil.wav';
import S_DIVE from '../audio/sfx/dive.wav';
import S_CRACK from '../audio/sfx/armor.wav';
import S_MARCH from '../audio/sfx/march.wav';
import S_DRIP from '../audio/sfx/drip.wav';
import S_HUM from '../audio/sfx/hum.wav';
import S_SNIFF from '../audio/sfx/sniff.wav';
import S_STEPS from '../audio/sfx/steps.wav';
import S_LOW from '../audio/sfx/low.wav';
import S_ALARM from '../audio/sfx/alarm.wav';
import S_FRIDGE from '../audio/sfx/fridge.wav';
import S_SEND from '../audio/sfx/send.wav';
import S_SPLIT from '../audio/sfx/split.wav';

// Episode 22: "رز امبارح ممكن يسممك… حتى لو سخنته!". ONE eleven_v4 take of the fully diacritized VOICE TEXT (voice XFkxnO6GgzVSxqEN2NVq,
// 698 credits, tags inline exactly as #21), re-paced with tools/pace.py at 1.0x (silence only cut / digital silence added): the hook in one go
// (one 0.25 s "…" beat), 0.47 s after the hook, sentence gaps 0.38–0.48 s, commas 0.17–0.25 s, "…" beats 0.25–0.35 s, 0.78 s mystery pause after
// "طب ما حمادة سخنه؟", 0.4 s tail; one missing sentence gap (after "نفس الميكروب ده.") filled with 0.305 s of digital silence and 4 sentence gaps measured under 0.35 s (after بالميكروويف، كلهم، صحيش، الغدا) lengthened to 0.38 s. Omar approved the
// natural-gap version (74.6 s) (limit 76 s for this video). 19 story boards + the loop board (./Boards22.tsx), all drawn in code (0 picture credits).
// LAYOUT = video #21 (series/elfahman/videos/21-everyone-jumps/code/Jumps.tsx), copied exactly: set, board x 110 y 106 820 x 910 on the
// character plane, الفهمان at 0.42 sitting behind the desk, captions at y 1385, same camera framings, same HOOK CARD system. The study set stays
// normally lit the whole video (no room dim); only the board itself changes colour / dims.

// ============================================================ timing
const words = WORDS as (Word & {sent: number})[];
const wi = (i: number) => words[i].s;
const SENT = (TIMING as {sentences: {s: number; e: number}[]}).sentences;
export const RICE_DURATION_S = Math.round(TIMING.duration * FPS) / FPS;
const END = RICE_DURATION_S;
const NB = 20;
const T = {
  yesm: wi(3), nar: wi(27), salma: wi(57), point16: wi(144), bas13: wi(113), btbat: wi(166),
  twist: 39.56, fahman: 72.97, kasban: 73.77, // measured on vo.mp3 (timing.py onset check): مش 39.56, الفهمان 72.97, كسبان 73.77
};
const HOOK_OUT = SENT[0].e + 0.3; // the hook card stays until the hook line has been spoken + 0.3 s ...
const HOOK_GONE = HOOK_OUT + 0.2; // ... then slides up and fades out over 0.2 s
const LOOP_IN = END - 0.4; // the last 0.4 s: back to the exact frame-0 board + hook card
const MQ = 9; // the mystery sentence / board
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
  [T.yesm, 'explain'],          // "يسممك"
  [SENT[1].s, 'thinking'],      // the pot spends the night on the stove
  [SENT[2].s, 'explain'],       // حمادة heats it
  [T.nar, 'temple'],            // hand on temple (small, amused): "النار بتموت أي ميكروب"
  [SENT[3].s, 'point_up'],      // "طب تعالى نبص جوه الحلة"
  [SENT[4].s, 'explain'],       // the armoured seed
  [T.salma, 'shocked'],         // "سليمة" (small)
  [SENT[6].s, 'worried'],       // the seeds wake up (sweat drop)
  [SENT[7].s, 'thinking'],      // the army
  [SENT[8].s, 'worried'],       // the poison (sweat drop)
  [SENT[MQ].s, 'thinking'],     // "طب ما حمادة سخنه؟" held through the mystery pause
  [SENT[10].s, 'explain'],      // "السم ده لو غليته ساعتين"
  [T.twist, 'shocked'],         // TWIST exactly on "مش بيتأثر"
  [SENT[11].s, 'explain'],      // no smell, no taste
  [SENT[12].s, 'temple'],       // hand on temple: 1 h -> 6 h
  [SENT[13].s, 'explain'],      // most people recover
  [T.bas13, 'worried'],         // "بس مش كلهم": serious from here (no sweat drop, no laugh)
  [SENT[16].s, 'explain'],      // the rules
  [T.point16, 'point_up'],      // finger up through the four rule cards
  [SENT[17].s, 'laughing'],     // the soft laugh: "وحمادة؟" (natural)
  [wi(157), 'explain'],
  [T.btbat, 'point_up'],        // comments (no point-down pose in the library: finger up + the bouncing ⬇ under the comment icon, as #16-#21)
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
  [SENT[2].s - 0.05, SENT[2].s + 0.4, NEAR],                       // حمادة at the stove
  [SENT[3].s - 0.1, SENT[3].s + 0.4, BASE],                        // the dive into the pot
  [SENT[5].s - 0.05, SENT[5].s + 0.4, NEAR],                       // boiling bubbles
  [SENT[7].s - 0.1, SENT[7].s + 0.4, BASE],                        // the army
  [SENT[8].s - 0.05, SENT[8].s + 0.4, NEAR],                       // the poison
  [SENT[MQ].s - 0.1, MYST[1] - 0.02, {x: 512, y: 880, z: 200}],    // slow push on the question + the mystery pause
  [MYST[1] - 0.02, MYST[1] + 0.4, NEAR],
  [T.twist - 0.04, T.twist + 0.1, {x: 540, y: 900, z: 270}],       // TWIST punch-in exactly on "مش بيتأثر"
  [SENT[11].s - 0.15, SENT[11].s + 0.4, BASE],                     // eases out of the punch on the next line
  [SENT[16].s - 0.05, SENT[16].s + 0.4, NEAR],                     // the rules
  [SENT[18].s - 0.1, SENT[18].s + 0.4, BASE],                      // CTA
  [T.fahman - 0.1, T.fahman + 0.5, CAM0],                          // ends on the opening framing (loop)
];

// ============================================================ captions (from line 2): cards by hand (2-3 words), numbers as digits, key words coloured, ZERO tashkeel
const strip = (w: string) => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, ''); // harakat / shadda / sukun only (NOT the Arabic-Indic digits U+0660-0669)
const REP: Record<number, string | null> = {72: '٢٠', 104: 'لـ٦', 117: '٢٠٠٨', 118: null, 123: '٢٠', 130: '٥'};
const Y = YELLOW, R = RED;
const COL: Record<number, string> = {
  7: Y, 14: Y, 18: Y, 21: Y, 29: Y, 30: Y, 34: Y, 35: Y, 42: R, 43: R, 48: Y, 57: R, 65: R, 72: Y, 73: Y, 76: R, 80: R, 86: Y, 88: R,
  92: Y, 93: R, 94: R, 99: Y, 100: Y, 101: Y, 106: R, 107: R, 114: R, 115: R, 117: Y, 120: Y, 130: R, 131: R, 134: R, 135: R, 137: R, 138: R,
  144: Y, 145: Y, 147: Y, 149: Y, 150: Y, 152: Y, 153: Y, 155: Y, 166: Y, 167: Y, 169: Y,
};
const CARDS: number[][] = [
  [7, 8], [9, 10, 11], [12, 13, 14], [15, 16], [17, 18],
  [19, 20, 21], [22, 23, 24], [25, 26], [27, 28], [29, 30],
  [31, 32, 33], [34, 35],
  [36, 37, 38], [39, 40, 41], [42, 43], [44, 45], [46, 47, 48],
  [49, 50], [51, 52], [53, 54, 55], [56, 57],
  [58, 59, 60], [61, 62, 63], [64, 65],
  [66, 67, 68], [69, 70], [71, 72, 73], [74, 75, 76],
  [77, 78, 79], [80, 81], [82, 83],
  [84, 85], [86, 87],
  [88, 89], [90, 91, 92], [93, 94], [95, 96], [97],
  [98, 99], [100, 101],
  [102, 103], [104, 105], [106, 107],
  [108, 109, 110], [111, 112], [113, 114, 115],
  [116, 117, 118], [119, 120], [121, 122], [123, 124], [125, 126, 127], [128, 129], [130, 131],
  [132, 133], [134, 135], [136], [137, 138, 139],
  [140, 141], [142, 143], [144, 145], [146, 147], [148], [149, 150], [151], [152, 153, 154],
  [155], [156, 157], [158, 159], [160, 161, 162],
  [163, 164], [165], [166, 167], [168, 169], [170, 171],
  [172, 173],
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
export const RICE_GROUPS = GROUPS;
void GOLD;
const CAP_Y = 1385; // = #21 / #20 / #19 / #18 / #17

// ============================================================ the HOOK CARD (= #21's system; only the text and colours change)
// 2 lines, Cairo Black, white with a thick black outline; "رز امبارح" yellow, "يسممك" red, "سخنته" yellow. Sized from the measured widths so the
// widest line (line 1) fills x 110..918 (the box minus the right 15%).
const HOOK_L1: [string, string][] = [['رز', YELLOW], ['امبارح', YELLOW], ['ممكن', '#fff'], ['يسممك…', RED]];
const HOOK_L2: [string, string][] = [['حتى', '#fff'], ['لو', '#fff'], ['سخنته!', YELLOW]];
const HOOK_W100 = 1189.3; // line 1 at 100 px (Cairo Black, measured in headless Chromium)
const HOOK_FS = Math.floor(808 / (HOOK_W100 / 100 + 0.2)); // + the outline on both sides
const HOOK_X = 514, HOOK_Y1 = 744, HOOK_Y2 = 862;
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
  lid: S_LID, hiss: S_HISS, switch: S_SWITCH, fwoomp: S_FWOOMP, boil: S_BOIL, dive: S_DIVE, crack: S_CRACK, march: S_MARCH, drip: S_DRIP,
  hum: S_HUM, sniff: S_SNIFF, steps: S_STEPS, low: S_LOW, alarm: S_ALARM, fridge: S_FRIDGE, send: S_SEND, split: S_SPLIT,
};
const S = (i: number) => SENT[i].s;
const SFX: Cue[] = [
  [0, 'd:hiss', 0.12], [0.03, 'd:lid', 0.14],                                                              // 1 pot lid clink + soft steam hiss
  [S(1) + 0.7, 'blackout/sfx/tick', 0.12], [S(1) + 1.5, 'blackout/sfx/tick', 0.12], [S(1) + 2.3, 'blackout/sfx/tick', 0.12], [wi(16), 'd:switch', 0.3], // 2 clock + light switch
  [S(2) + 0.55, 'd:fwoomp', 0.3], [wi(25) - 0.35, 'd:boil', 0.2],                                         // 3 burner + boiling
  [wi(34), 'd:dive', 0.26],                                                                                // 4 whoosh dive
  [S(4) + 0.25, 'randy/sfx/snore', 0.14], [wi(48), 'twinkle', 0.12],                                       // 5 tiny snore, armour glint
  [S(5) + 0.05, 'bubbles', 0.12], ...[0, 1, 2, 3, 4, 5].map((i): Cue => [wi(50) + i * 0.14, 'pop', 0.1]),   // 6 bubble pops
  [wi(65) + 0.05, 'd:crack', 0.3],                                                                         // 7 armour crack
  [wi(70), 'd:split', 0.16], [wi(71), 'd:split', 0.16], [wi(72), 'd:split', 0.16], [wi(73), 'd:split', 0.16], [wi(76) - 0.05, 'd:march', 0.22], // 8 pops + march drum
  [S(8) + 0.55, 'd:drip', 0.2], [S(8) + 1.1, 'd:drip', 0.18], [S(8) + 1.65, 'd:drip', 0.18],               // 9 drips
  // 10: silence
  [S(10) + 0.05, 'd:boil', 0.2], [T.twist, 'thud', 0.12], [wi(95) - 0.1, 'd:hum', 0.16], [wi(97) + 0.45, 'ding', 0.18], // 11 boiling + microwave
  [S(11) + 0.2, 'd:sniff', 0.3], [wi(99), 'pop', 0.1], [wi(101), 'pop', 0.1],                              // 12 sniff
  [wi(103), 'blackout/sfx/tick', 0.14], [wi(105), 'blackout/sfx/tick', 0.16], [wi(106) - 0.05, 'd:steps', 0.26], // 13 quick footsteps
  [wi(113), 'd:low', 0.07], [S(14) + 0.1, 'd:low', 0.06], [S(15) + 0.1, 'd:low', 0.06], [wi(134) - 0.2, 'd:alarm', 0.09], // 14-16 low soft tone, short alarm
  [wi(144), 'pop', 0.14], [wi(147), 'pop', 0.14], [wi(149), 'pop', 0.14], [wi(152), 'pop', 0.14],         // 17 card pops
  [wi(159) + 0.25, 'd:fridge', 0.28],                                                                      // 18 fridge door close
  [T.btbat, 'pop', 0.12], [wi(168) + 0.25, 'd:send', 0.24],                                                // 19 message send swoosh
  [T.fahman - 0.15, 'swish', 0.2], [T.fahman, 'pop', 0.18], [T.kasban, 'twinkle', 0.3],
];
const BOARD_SWISH: Cue[] = [1, 2, 3, 5, 6, 7, 8, 11, 12, 13, 16, 17, 18].map((i): Cue => [B(i) - 0.08, 'whoosh', 0.07]);
const sfxFile = (n: string) => (n.startsWith('d:') ? D[n.slice(2)] : staticFile(n.includes('/') ? `elfahman/${n}.wav` : `elfahman/sfx/${n}.wav`));

// ============================================================ composition
export const Rice: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const bi = t >= LOOP_IN ? -1 : boardAt(t);
  const b0 = bi < 0 ? END : B(bi), b1 = bi < 0 ? END : bi < NB - 1 ? B(bi + 1) : END;
  const lt = t - b0;
  const bt = bi === MQ ? Math.min(lt, MYST[0] - b0) : lt; // the "؟" board holds still in the mystery pause except the pulse
  const noPush = [0, 1, MQ, MQ + 1, NB - 1, -1];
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
  const sweat = pose === 'worried' && t < SENT[13].s; // beats 7 + 9 only; the serious beats 14-16 have no sweat drop
  const myst = seg(t, SENT[MQ].s, MYST[0]) * (1 - seg(t, MYST[1] - 0.02, MYST[1] + 0.1));
  const ROOM = 0.06; // the study set stays normally lit the whole video (= the series' base level)
  const ws = POSES.filter(([, p]) => p === 'worried').map(([k]) => k).filter((k) => k <= t).pop() ?? 0;
  const Board = bi > 0 ? BOARDS_22[bi] : null;
  const board = bi === 0 ? <PotBoard t={t} hk={hookK(t)} />
    : bi < 0 ? <PotBoard t={t - END} hk={hookK(t)} />          // the loop board: same drawing + layout as frame 0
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
