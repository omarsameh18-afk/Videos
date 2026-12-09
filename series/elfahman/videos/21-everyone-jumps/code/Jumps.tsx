import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {FPS, clamp, easeInOut, easeOut, seg} from '../../../../../src/elfahman/lib/anim';
import {Cam, CamKey, Layer, camAt, shakeAt} from '../../../../../src/elfahman/lib/camera';
import {SetBack, SetFront, DESK_SCREEN_Y} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, HEAD, Pose, PoseKey, blinkTimes, mouthStates, poseAt, squashAt} from '../../../../../src/elfahman/lib/Character';
import {Captions, GOLD, Group, RED, YELLOW, Word} from '../../../../../src/elfahman/lib/Captions';
import {Sparkle, SweatDrop} from '../../../../../src/elfahman/lib/fx';
import {BOARDS_21, B7, CrowdBoard} from './Boards21';
import WORDS from './jumps.words.json';
import ENV from './jumps.env.json';
import TIMING from './jumps.timing.json';
import WW from './jumps.wordw.json';
// episode audio lives in the episode folder (series/elfahman/videos/21-everyone-jumps/audio), imported as files
import VO from '../audio/vo.mp3';
import BED from '../audio/music/bed.wav';
import S_CARDS from '../audio/sfx/cards.wav';
import S_MEGA from '../audio/sfx/megaphone.wav';
import S_BEEP1 from '../audio/sfx/beep1.wav';
import S_BEEP2 from '../audio/sfx/beep2.wav';
import S_BEEP3 from '../audio/sfx/beep3.wav';
import S_TINK from '../audio/sfx/tink.wav';
import S_BELL from '../audio/sfx/bell.wav';
import S_NEEDLE from '../audio/sfx/needle.wav';
import S_SQUIG from '../audio/sfx/squiggle.wav';
import S_CROWD from '../audio/sfx/crowd.wav';

// Episode 21: "إيه اللي هيحصل لو الدنيا كلها نطت مرة واحدة؟". ONE eleven_v4 take of the fully diacritized VOICE TEXT (voice
// XFkxnO6GgzVSxqEN2NVq, 1,220 credits, tags inline exactly as #20; "ذَرَّة" sent as "زَرَّة" after the pre-test), re-paced with tools/pace.py
// at 1.0x (silence only cut / digital silence added): hook in one go, 0.40 s after the hook, sentence gaps ~0.4 s, commas ~0.19 s, "…" beats
// ~0.28 s, 0.79 s mystery pause after "بس تفتكر فيه حد جرب الكلام ده بجد؟", 0.4 s tail. 15 story boards + the loop board (./Boards21.tsx),
// all drawn in code (0 picture credits).
// LAYOUT = video #20 (series/elfahman/videos/20-dig-through-earth/code/Dig.tsx), copied exactly: set, board x 110 y 106 820 x 910 on the
// character plane, الفهمان at 0.42 sitting behind the desk, captions at y 1385, same camera framings. The study set stays normally lit the whole
// video (no room dim); only the board itself changes colour.
// NEW: the HOOK CARD. From frame 0 the whole hook sentence is on screen, inside the board under the frame-0 drawing (2 lines, screen
// y ~700..890, x 110..918), the drawing sits in the board's upper part; the camera holds the opening framing until the card has left.

// ============================================================ timing
const words = WORDS as (Word & {sent: number})[];
const wi = (i: number) => words[i].s;
const SENT = (TIMING as {sentences: {s: number; e: number}[]}).sentences;
export const JUMPS_DURATION_S = Math.round(TIMING.duration * FPS) / FPS;
const END = JUMPS_DURATION_S;
const NB = 16;
const T = {
  natt: wi(6), kotsh: wi(16), jump: 14.23, akal: wi(35), myst: wi(72), twist: 31.0, sana: wi(77), hdasher: wi(87),
  sherka: wi(97), shakh: 46.88, akbar: wi(116), hatnot: wi(127),
  fahman: 58.92, kasban: 59.68, // measured on vo.mp3 (timing.py onset check): ونطوا 14.22, فعلا 31.00, شخبطة 46.88, الفهمان 58.92, كسبان 59.68
};
const HOOK_OUT = SENT[0].e + 0.3; // the hook card stays until the hook line has been spoken + 0.3 s ...
const HOOK_GONE = HOOK_OUT + 0.2; // ... then slides up and fades out over 0.2 s
const LOOP_IN = END - 0.4; // the last 0.4 s: back to the exact frame-0 board + hook card
const MQ = 7; // the mystery sentence / board
const MYST: [number, number] = [SENT[MQ].e, SENT[MQ + 1].s];
// board i starts on its sentence; board 1 waits for the hook card to leave, the twist board starts exactly on "فعلا"
const B = (i: number) => (i === 0 ? 0 : i === 1 ? HOOK_GONE : i === MQ + 1 ? T.twist : SENT[i].s);
const boardAt = (t: number) => { let i = 0; for (let k = 0; k < NB; k++) if (t >= B(k)) i = k; return i; };
// hook layout: 1 = drawing in the board's upper part + card; 0 = full board
const hookK = (t: number) => (t >= LOOP_IN ? easeInOut(seg(t, LOOP_IN, LOOP_IN + 0.12)) : 1 - easeInOut(seg(t, HOOK_OUT, HOOK_GONE)));

// ============================================================ character
const TALKABLE: Pose[] = ['hero', 'explain', 'point_up', 'thinking', 'temple', 'thumbs_up', 'worried'];
const LAUGH1 = 18.27, LAUGH2 = 46.2; // the two soft laughs in the take (audio onsets)
const POSES: PoseKey[] = [
  [0, 'hero'],                  // hook: raised eyebrows, half smile (shocked-lite)
  [T.natt, 'explain'],          // "نطت"
  [SENT[1].s, 'thinking'],      // حمادة: the earth will shake
  [SENT[2].s, 'explain'],       // the megaphone + 8 billion
  [T.jump, 'shocked'],          // "ونطوا!" (small)
  [SENT[4].s, 'explain'],
  [T.akal, 'temple'],           // hand on temple: "أقل من عرض ذرة"
  [LAUGH1, 'laughing'],         // the soft laugh: "ولا عمارة وقعت" (natural)
  [SENT[6].s, 'explain'],       // the elephant
  [SENT[MQ].s, 'thinking'],     // "بس تفتكر…؟" held through the mystery pause
  [SENT[8].s, 'explain'],       // "حصل"
  [T.twist, 'shocked'],         // TWIST exactly on "فعلا"
  [T.sana, 'explain'],          // "سنة ألفين وواحد"
  [SENT[9].s, 'explain'],       // the school yard
  [T.hdasher, 'point_up'],      // "حداشر الصبح"
  [SENT[10].s, 'thinking'],     // the scientists wait
  [SENT[11].s, 'explain'],      // "والأغرب؟"
  [T.sherka, 'laughing'],       // "ولا شركة تأمين" (small)
  [SENT[12].s, 'explain'],      // they all jump
  [LAUGH2, 'laughing'],         // SECOND REVEAL: the soft laugh + "شخبطة صغيرة" (natural; no shake, no punch)
  [SENT[13].s, 'explain'],      // "بس دخلوا موسوعة جينيس"
  [T.akbar, 'thumbs_up'],       // "أكبر نطة"
  [SENT[14].s, 'explain'],      // CTA
  [T.hatnot, 'point_up'],       // comments (no point-down pose in the library: finger up + the bouncing ⬇ under the comment icon, as #16-#20)
  [T.fahman, 'temple'],         // hand on temple exactly on "الفهمان" (+ wink on "كسبان")
];
const MOUTH = mouthStates((ENV as {level: number[]}).level);
const BLINKS = blinkTimes(END, 21);
const CS = 0.42; // = #20 / #19 / #18 / #17
const CHAR_X = 540 - (CANVAS[0] * CS) / 2;
const CHAR_Y = DESK_SCREEN_Y - 1450 * CS;

// ============================================================ camera (2.5D) — framings = #20 / #19 / #18 / #17
const SHAKES: [number, number, number][] = [[T.twist, 12, 7], [T.fahman, 3, 10]];
const CAM0: Cam = {x: 520, y: 860, z: 180};
const BASE: Cam = {x: 512, y: 866, z: 125};
const NEAR: Cam = {x: 510, y: 850, z: 150};
const CAM_KEYS: CamKey[] = [
  [HOOK_OUT, HOOK_OUT + 0.6, BASE],                                // holds the opening framing while the hook card is up
  [SENT[2].s - 0.05, SENT[2].s + 0.4, NEAR],                       // the rooftop
  [SENT[3].s - 0.1, SENT[3].s + 0.4, BASE],                        // the countdown
  [SENT[4].s - 0.05, SENT[4].s + 0.4, NEAR],                       // the magnifier
  [SENT[5].s - 0.1, SENT[5].s + 0.4, BASE],
  [SENT[6].s - 0.05, SENT[6].s + 0.4, NEAR],                       // the elephant
  [SENT[MQ].s - 0.1, MYST[1] - 0.02, {x: 512, y: 880, z: 200}],    // slow push on the question + the mystery pause
  [MYST[1] - 0.02, MYST[1] + 0.4, NEAR],
  [T.twist - 0.04, T.twist + 0.1, {x: 540, y: 900, z: 270}],       // TWIST punch-in exactly on "فعلا"
  [SENT[9].s - 0.15, SENT[9].s + 0.4, BASE],                       // eases out of the punch on the next line
  [SENT[12].s - 0.05, SENT[12].s + 0.4, NEAR],                     // the jump + the squiggle
  [SENT[13].s - 0.1, SENT[13].s + 0.4, BASE],
  [SENT[14].s - 0.05, SENT[14].s + 0.4, NEAR],
  [T.fahman - 0.1, T.fahman + 0.5, CAM0],                          // ends on the opening framing (loop)
];

// ============================================================ captions (from line 2): cards by hand (2-3 words), numbers as digits, key words coloured, ZERO tashkeel
const strip = (w: string) => w.replace(/[ً-ٰٟۖ-ۭ]/g, '');
const REP: Record<number, string | null> = {19: '٨', 24: '١٢', 28: '٣…', 29: '٢…', 30: '١…', 78: '٢٠٠١', 79: null, 87: '١١'};
const COL: Record<number, string> = {
  9: YELLOW, 12: RED, 19: YELLOW, 20: YELLOW, 24: YELLOW, 31: RED, 35: RED, 36: RED, 37: RED, 38: RED, 45: YELLOW, 46: YELLOW,
  60: YELLOW, 64: YELLOW, 72: YELLOW, 74: RED, 76: YELLOW, 78: RED, 81: YELLOW, 82: YELLOW, 87: YELLOW, 88: YELLOW,
  96: RED, 97: RED, 98: RED, 103: RED, 108: RED, 109: RED, 116: YELLOW, 117: YELLOW, 129: YELLOW, 138: RED,
};
const CARDS: number[][] = [
  [9, 10], [11, 12], [13, 14], [15, 16],
  [17, 18], [19, 20], [21, 22], [23, 24, 25], [26, 27],
  [28], [29], [30], [31],
  [32, 33], [34, 35, 36], [37, 38, 39],
  [40, 41, 42], [43, 44], [45, 46], [47, 48, 49],
  [50, 51], [52, 53, 54], [55, 56], [57, 58], [59, 60, 61], [62, 63, 64],
  [65, 66], [67, 68, 69], [70, 71, 72],
  [73, 74], [75, 76], [77, 78, 79],
  [80, 81, 82], [83, 84, 85], [86, 87, 88], [89],
  [90, 91], [92, 93], [94],
  [95], [96, 97, 98], [99, 100], [101, 102],
  [103, 104], [105, 106], [107], [108, 109], [110, 111],
  [112, 113], [114, 115], [116, 117], [118, 119], [120, 121],
  [122, 123], [124, 125, 126], [127, 128, 129], [130, 131], [132, 133], [134, 135, 136], [137, 138],
  [139, 140],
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
  const cl = (w: string) => w.replace(/\.\.\.|…/g, '').replace(/[.،,:]$/g, '');
  for (const g of out) {
    g.w100 = g.words.reduce((a, w, j) => a + (ww[cl(w.w)] ?? 60 * cl(w.w).length) + (j ? ww[' '] : 0), 0);
    g.maxW = 780;
  }
  for (let k = 0; k < out.length; k++) { const nx = out[k + 1]; out[k].e = nx ? (nx.s - (out[k].e || nx.s) < 1.2 ? nx.s : out[k].e + 0.25) : 1e9; }
  return out;
})();
export const JUMPS_GROUPS = GROUPS;
void GOLD;
const CAP_Y = 1385; // = #20 / #19 / #18 / #17

// ============================================================ the HOOK CARD (screen space, drawn over the board's lower part, above الفهمان's head)
// 2 lines, Cairo Black, white with a thick black outline; "الدنيا كلها" yellow, "نطت" red. Sized from the measured widths so the widest line
// (line 2) fills x 110..918 (the box minus the right 15%).
const HOOK_L1 = ['إيه', 'اللي', 'هيحصل', 'لو'];
const HOOK_L2: [string, string][] = [['الدنيا', YELLOW], ['كلها', YELLOW], ['نطت', RED], ['مرة', '#fff'], ['واحدة؟', '#fff']];
const HOOK_W100 = 1267.3; // line 2 at 100 px (Cairo Black, measured in headless Chromium)
const HOOK_FS = Math.floor(808 / (HOOK_W100 / 100 + 0.2)); // + the outline on both sides
const HOOK_X = 514, HOOK_Y1 = 742, HOOK_Y2 = 852;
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
        {txt(HOOK_Y1, HOOK_L1.map((w) => [w, '#fff']))}
        {txt(HOOK_Y2, HOOK_L2)}
      </g>
    </svg>
  );
};
export const HOOK_INFO = {fs: HOOK_FS, x: HOOK_X, y1: HOOK_Y1, y2: HOOK_Y2, out: HOOK_OUT, gone: HOOK_GONE, loopIn: LOOP_IN};

// ============================================================ board (= #20: x 110, y 106, 820 x 910 on the character plane)
const BX = 110, BY = 106, BW = 820, BH = 910;
const INK = '#2d1c14';
const VIEW = {z: 1, cx: 540, cy: 600}; // board space 1080 x 1200 shown 1:1

// ============================================================ sound (SFX ~18 dB under the voice)
type Cue = [number, string, number];
const D: Record<string, string> = {
  cards: S_CARDS, mega: S_MEGA, beep1: S_BEEP1, beep2: S_BEEP2, beep3: S_BEEP3, tink: S_TINK, bell: S_BELL, needle: S_NEEDLE, squig: S_SQUIG, crowd: S_CROWD,
};
const SFX: Cue[] = [
  [0, 'd:crowd', 0.22], [0.02, 'whoosh', 0.14], [0.95, 'thud', 0.12],                                          // 1 crowd murmur + whoosh, landing
  [T.kotsh, 'd:cards', 0.3], [wi(11), 'pop', 0.1],                                                           // 2 cards falling
  [SENT[2].s + 0.05, 'd:mega', 0.16], [wi(20), 'pop', 0.14], [wi(23), 'blackout/sfx/tick', 0.16], [wi(24), 'blackout/sfx/tick', 0.2], [wi(24) + 0.02, 'ding', 0.1], // 3 megaphone + clock
  [wi(28), 'd:beep1', 0.14], [wi(29), 'd:beep2', 0.15], [wi(30), 'd:beep3', 0.16], [T.jump, 'boing', 0.22], [T.jump + 0.02, 'd:crowd', 0.16], [T.jump + 0.78, 'thud', 0.22], // 4 countdown, boing/thud
  [wi(35), 'whoosh', 0.08], [wi(38), 'd:tink', 0.22],                                                        // 5 tiny tink
  [wi(45) + 0.1, 'randy/sfx/clink', 0.22],                                                                  // 6 tea glass clink
  [wi(61), 'boing', 0.12],                                                                                   // 7 soft cartoon boing
  [SENT[MQ].s, 'whoosh', 0.1],
  [T.twist - 0.02, 'stinger', 0.3], [wi(76), 'pop', 0.12], [wi(78) - 0.1, 'blackout/sfx/flip', 0.32], [wi(78) + 0.15, 'thud', 0.16], // 9 calendar flip
  [SENT[9].s + 0.1, 'd:bell', 0.12], [wi(87), 'blackout/sfx/tick', 0.18],                                   // 10 school bell
  [SENT[10].s + 0.2, 'd:needle', 0.1], [SENT[10].s + 1.8, 'd:needle', 0.08],                                // 11 needle scratching
  [wi(96), 'phone/sfx/stamp', 0.3],                                                                         // 12 stamp thump
  [SENT[12].s + 0.05, 'd:crowd', 0.14], [SENT[12].s + 0.5, 'thud', 0.24], [wi(107), 'whoosh', 0.1], [T.shakh, 'd:squig', 0.22], // 13 kids' thud + squiggle
  [wi(114), 'pop', 0.14], [T.akbar, 'randy/sfx/cheer', 0.16],                                               // 14 small cheer
  [T.hatnot, 'pop', 0.14], [wi(130) + 0.15, 'whoosh', 0.16], [wi(130) + 0.75, 'ding', 0.1], [wi(136), 'boing', 0.1],
  [T.fahman - 0.15, 'swish', 0.2], [T.fahman, 'pop', 0.18], [T.kasban, 'twinkle', 0.32],
];
const BOARD_SWISH: Cue[] = [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14].map((i): Cue => [B(i) - 0.08, 'whoosh', 0.08]);
const sfxFile = (n: string) => (n.startsWith('d:') ? D[n.slice(2)] : staticFile(n.includes('/') ? `elfahman/${n}.wav` : `elfahman/sfx/${n}.wav`));

// ============================================================ composition
export const Jumps: React.FC = () => {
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
  const sweat = pose === 'worried';
  const myst = seg(t, SENT[MQ].s, MYST[0]) * (1 - seg(t, T.twist - 0.02, T.twist + 0.1));
  const ROOM = 0.06; // the study set stays normally lit the whole video (= the series' base level)
  const ws = POSES.filter(([, p]) => p === 'worried').map(([k]) => k).filter((k) => k <= t).pop() ?? 0;
  const Board = bi > 0 ? BOARDS_21[bi] : null;
  const board = bi === 0 ? <CrowdBoard t={t} hk={hookK(t)} />
    : bi < 0 ? <CrowdBoard t={t - END} hk={hookK(t)} />          // the loop board: same drawing + layout as frame 0
      : bi === NB - 1 ? <CrowdBoard t={-10} hk={0} />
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
      <Audio src={BED} />
      {[...SFX, ...BOARD_SWISH].map(([tt, n, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(tt * FPS))} durationInFrames={Math.round(3 * FPS)}>
          <Audio src={sfxFile(n)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
