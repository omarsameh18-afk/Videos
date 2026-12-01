import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from '../lib/fonts';
import {FPS, clamp, easeOut, seg} from '../lib/anim';
import {Cam, CamKey, Layer, camAt, shakeAt} from '../lib/camera';
import {SetBack, SetFront, DESK_SCREEN_Y} from '../lib/Set';
import {CANVAS, Character, HEAD, Pose, PoseKey, blinkTimes, mouthStates, poseAt, squashAt} from '../lib/Character';
import {Captions, GOLD, Group, RED, YELLOW, Word} from '../lib/Captions';
import {Sparkle, SweatDrop} from '../lib/fx';
import {BOARDS_19, B10, makeLoop} from '../Boards19';
import WORDS from './internet.words.json';
import ENV from './internet.env.json';
import TIMING from './internet.timing.json';
import WW from './internet.wordw.json';

// Episode 19: "لو النت وقع عن الدنيا أسبوع". ONE eleven_v4 take of the fully diacritized VOICE TEXT (voice XFkxnO6GgzVSxqEN2NVq, 1,313 credits,
// tags inline exactly as #18), re-paced with tools/pace.py at 1.0x (silence only cut / digital silence added): hook in one go (0.2 s beat at
// "…"), 0.45 s after the hook, sentence gaps ~0.42 s, commas ~0.2 s, "…" beats ~0.3 s, 0.82 s mystery pause after "بس تفتكر ده ممكن يحصل بجد؟",
// 0.4 s tail. 16 story boards + the loop board (../Boards19.tsx), all drawn in code (0 picture credits; حمادة + neighbours = the #17 drawings).
// LAYOUT = video #18 (Water.tsx) = #17 = #14 v2, copied exactly: set, board x 110 y 106 820 x 910 on the character plane, الفهمان at 0.42 sitting
// behind the desk, captions at y 1385, same camera framings. The study set stays normally lit the whole video (no room dim); only the board
// itself changes colour (day 5 a little grey, day 7 warm, the mystery board dark, the twist part sea-blue).

// ============================================================ timing
const words = WORDS as (Word & {sent: number})[];
const wi = (i: number) => words[i].s;
const SENT = (TIMING as {sentences: {s: number; e: number}[]}).sentences;
export const INTERNET_DURATION_S = Math.round(TIMING.duration * FPS) / FPS;
const END = INTERNET_DURATION_S;
const NB = 17;
const T = {
  osboo3: wi(6), wa2a3: wi(2), ya2s2al: wi(32), marfood: wi(39), malek: wi(44), mestanni: wi(50), akhooh: wi(61), lo2aha: wi(78),
  twist: 39.08, sana: wi(94), markebeen: 55.43, eb3ato: wi(144),
  fahman: 62.13, kasban: 62.87, // measured on vo.mp3 (timing.py onset check): فعلا 39.08, مركبين 55.43, الفهمان 62.13, كسبان 62.87
};
const MQ = 9; // the mystery sentence / board
const MYST: [number, number] = [SENT[MQ].e, SENT[MQ + 1].s];
const B = (i: number) => (i === 0 ? 0 : SENT[i].s); // board i starts on its sentence
const boardAt = (t: number) => { let i = 0; for (let k = 0; k < NB; k++) if (t >= B(k)) i = k; return i; };
const BOARDS = [...BOARDS_19, makeLoop(END)];

// board-only tint (the set never dims): day 5 (board 7) a little grey/tense, day 7 (board 8) warm; the rest none.
const WARM = [0, 0, 0, 0, 0, 0, 0, 0, 0.1, 0, 0, 0, 0, 0, 0, 0, 0];
const GREY = [0, 0, 0, 0, 0, 0, 0, 0.14, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const tintAt = (arr: number[], t: number) => {
  const i = boardAt(t), lt = t - B(i), prev = i > 0 ? arr[i - 1] : arr[0];
  return prev + (arr[i] - prev) * clamp(lt / 0.35);
};

// ============================================================ character
const TALKABLE: Pose[] = ['hero', 'explain', 'point_up', 'thinking', 'temple', 'thumbs_up', 'worried'];
const POSES: PoseKey[] = [
  [0, 'hero'],                  // hook: raised eyebrows, half smile (shocked-lite)
  [T.osboo3, 'explain'],        // "أسبوع كامل؟"
  [SENT[1].s, 'thinking'],      // the chat with one grey tick
  [SENT[2].s, 'laughing'],      // the router, 10 times (small, natural)
  [SENT[3].s, 'explain'],       // the street map
  [T.ya2s2al, 'laughing'],      // "يسأل الناس" (natural)
  [SENT[4].s, 'explain'],       // the cashier
  [T.marfood, 'shocked'],       // "مرفوض" (small)
  [SENT[5].s, 'explain'],       // day 2: the office
  [T.mestanni, 'temple'],       // hand on temple: "مستني الصفحة تحمل"
  [SENT[6].s, 'explain'],       // dinner
  [T.akhooh, 'laughing'],       // "أخوه الصغير طول" (natural)
  [SENT[7].s, 'worried'],       // day 5: queues + newspapers (sweat drop)
  [SENT[8].s, 'explain'],       // day 7: the ahwa
  [T.lo2aha, 'thumbs_up'],      // "لقاها زحمة زي التمانينات"
  [SENT[MQ].s, 'thinking'],     // "بس تفتكر…؟" held through the mystery pause
  [SENT[10].s, 'explain'],      // "حصل…"
  [T.twist, 'shocked'],         // TWIST exactly on "فعلا"
  [T.sana, 'explain'],          // "سنة ألفين وتمانية"
  [SENT[11].s, 'explain'],      // the cables
  [SENT[12].s, 'explain'],      // India + the Gulf
  [SENT[13].s, 'thinking'],     // "مصر قالت: مكانش فيه ولا مركب" (calm, serious)
  [SENT[14].s, 'explain'],      // the satellite photo
  [T.markebeen, 'point_up'],    // SECOND REVEAL on "مركبين"
  [SENT[15].s, 'explain'],      // CTA
  [T.eb3ato, 'point_up'],       // "وابعته…" (no point-down pose in the library: finger up + the bouncing ⬇ under the comment icon, as #16-#18)
  [T.fahman, 'temple'],         // hand on temple exactly on "الفهمان" (+ wink on "كسبان")
];
const MOUTH = mouthStates((ENV as {level: number[]}).level);
const BLINKS = blinkTimes(END, 19);
const CS = 0.42; // = #18 / #17 / #14 v2
const CHAR_X = 540 - (CANVAS[0] * CS) / 2;
const CHAR_Y = DESK_SCREEN_Y - 1450 * CS;

// ============================================================ camera (2.5D) — framings = #18 / #17 / #14 v2
const SHAKES: [number, number, number][] = [[T.wa2a3, 3, 9], [T.marfood, 3, 9], [T.twist, 12, 7], [T.fahman, 3, 10]];
const CAM0: Cam = {x: 520, y: 860, z: 180};
const BASE: Cam = {x: 512, y: 866, z: 125};
const NEAR: Cam = {x: 510, y: 850, z: 150};
const CAM_KEYS: CamKey[] = [
  [0, 1.0, {x: 516, y: 866, z: 150}],
  [SENT[1].s - 0.1, SENT[1].s + 0.4, BASE],
  [SENT[3].s - 0.05, SENT[3].s + 0.4, NEAR],                       // the street
  [SENT[4].s - 0.1, SENT[4].s + 0.4, BASE],
  [SENT[5].s - 0.05, SENT[5].s + 0.4, NEAR],                       // day 2
  [SENT[6].s - 0.1, SENT[6].s + 0.4, BASE],
  [SENT[8].s - 0.05, SENT[8].s + 0.4, NEAR],                       // the ahwa
  [SENT[MQ].s - 0.1, MYST[1] - 0.02, {x: 512, y: 880, z: 200}],    // slow push on the question + the mystery pause
  [MYST[1] - 0.02, MYST[1] + 0.4, NEAR],
  [T.twist - 0.04, T.twist + 0.1, {x: 540, y: 900, z: 270}],       // TWIST punch-in exactly on "فعلا"
  [SENT[11].s - 0.15, SENT[11].s + 0.4, BASE],                     // eases out of the punch on the next line
  [SENT[15].s - 0.05, SENT[15].s + 0.4, NEAR],
  [T.fahman - 0.1, T.fahman + 0.5, CAM0],                          // ends on the opening framing (loop)
];

// ============================================================ captions: cards by hand (2-3 words), numbers as digits, key words coloured, ZERO tashkeel
const strip = (w: string) => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
const REP: Record<number, string | null> = {25: '١٠', 95: '٢٠٠٨', 96: null, 104: '٧٠٪', 105: null, 106: null};
const COL: Record<number, string> = {
  8: YELLOW, 16: RED, 17: RED, 21: YELLOW, 25: RED, 26: RED, 32: YELLOW, 33: YELLOW, 38: RED, 39: RED, 42: YELLOW, 44: YELLOW,
  50: YELLOW, 51: YELLOW, 61: YELLOW, 62: YELLOW, 63: YELLOW, 66: RED, 72: YELLOW, 75: YELLOW, 81: YELLOW, 89: YELLOW, 91: RED, 93: YELLOW,
  95: RED, 101: YELLOW, 104: RED, 111: YELLOW, 112: YELLOW, 122: RED, 123: RED, 130: YELLOW, 131: YELLOW, 133: RED,
};
const CARDS: number[][] = [
  [8, 9, 10], [11, 12], [13, 14], [15, 16, 17],
  [18, 19], [20, 21], [22, 23, 24], [25, 26],
  [27, 28], [29, 30], [31, 32, 33], [34, 35],
  [36, 37], [38, 39], [40, 41, 42], [43, 44],
  [45, 46], [47, 48, 49], [50, 51, 52],
  [53], [54, 55, 56], [57, 58], [59, 60], [61, 62, 63],
  [64, 65], [66, 67, 68], [69, 70], [71, 72],
  [73, 74], [75, 76, 77], [78, 79], [80, 81], [82, 83],
  [84, 85], [86, 87, 88], [89],
  [90, 91], [92, 93], [94, 95, 96],
  [97, 98, 99], [100, 101], [102], [103, 104, 105, 106], [107, 108, 109], [110],
  [111, 112], [113, 114], [115, 116, 117],
  [118, 119], [120, 121], [122, 123], [124, 125],
  [126, 127, 128], [129, 130, 131], [132, 133], [134],
  [135, 136, 137], [138, 139], [140, 141], [142, 143], [144, 145], [146, 147, 148], [149],
  [150, 151],
];
const GROUPS: Group[] = (() => {
  const out: Group[] = [];
  // hook: caption 1 "لو النت وقع" from frame 0, caption 2 "عن الدنيا كلها… أسبوع كامل؟" on the onset of "عن"
  const O = wi(3);
  out.push({words: [{w: 'لو', s: 0, e: 0}, {w: 'النت', s: 0, e: 0, c: YELLOW}, {w: 'وقع', s: 0, e: 0}], s: 0, e: O, style: 'hook', fs: 132, x: 500, maxW: 820});
  out.push({words: [{w: 'عن', s: O, e: O}, {w: 'الدنيا', s: O, e: O, c: YELLOW}, {w: 'كلها…', s: O, e: O, c: YELLOW}, {w: 'أسبوع', s: O, e: O, c: RED}, {w: 'كامل؟', s: O, e: O, c: RED}], s: O, e: 0, style: 'hook', fs: 116, br: 3, x: 500, maxW: 820});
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
  out[0].s = 0; out[1].s = O;
  for (const g of out) for (const w of g.words) w.w = strip(w.w);
  const ww = WW as Record<string, number>;
  const cl = (w: string) => w.replace(/\.\.\.|…/g, '').replace(/[.،,:]$/g, '');
  for (const g of out) {
    const cuts = [0, ...(g.br === undefined ? [] : [g.br as number]), g.words.length];
    g.w100 = Math.max(...cuts.slice(1).map((c, i) => g.words.slice(cuts[i], c).reduce((a, w, j) => a + (ww[cl(w.w)] ?? 60 * cl(w.w).length) + (j ? ww[' '] : 0), 0)));
    if (g.style !== 'hook') g.maxW = 780;
  }
  for (let k = 0; k < out.length; k++) { const nx = out[k + 1]; out[k].e = nx ? (nx.s - (out[k].e || nx.s) < 1.2 ? nx.s : out[k].e + 0.25) : 1e9; }
  return out;
})();
export const INTERNET_GROUPS = GROUPS;
void GOLD;
const CAP_Y = 1385; // = #18 / #17 / #14 v2

// ============================================================ board (= #14 v2: x 110, y 106, 820 x 910 on the character plane)
const BX = 110, BY = 106, BW = 820, BH = 910;
const INK = '#2d1c14';
const VIEW = {z: 1, cx: 540, cy: 600}; // board space 1080 x 1200 shown 1:1

// ============================================================ sound (SFX ~18 dB under the voice)
type Cue = [number, string, number];
const S = (n: string) => `internet/sfx/${n}`;
const ROUTER = (() => { // the 10 presses of Boards19 B3 (same formula)
  const b0 = SENT[2].s, eY = wi(23), eEnd = wi(26) + 0.5, span = eEnd - eY;
  return Array.from({length: 10}, (_, i) => eY + span * (1 - Math.pow(1 - i / 9, 1.6)) * 0.98).map((x) => x + 0 * b0);
})();
const SFX: Cue[] = [
  [0.15, S('powerdown'), 0.32], [wi(2), 'pop', 0.14], [wi(4) + 0.1, 'swish', 0.08], [wi(6) + 0.25, 'whoosh', 0.12],
  [wi(11) + 0.1, S('sent'), 0.3], [wi(16), 'pop', 0.1],
  ...ROUTER.flatMap((x, i): Cue[] => [[x, S('click'), 0.3], [x + 0.06, S('beep'), 0.16 + i * 0.01]]),
  [SENT[3].s, S('street'), 0.22], [wi(32) - 0.15, 'swish', 0.1], [wi(32) + 0.3, 'pop', 0.1],
  [wi(39), S('error'), 0.28], [wi(42), S('cash'), 0.3], [wi(44), 'sparkle', 0.18],
  [SENT[5].s, S('ticking'), 0.26],
  [SENT[6].s, S('cutlery'), 0.24], [wi(61), 'boing', 0.08],
  [SENT[7].s, S('murmur'), 0.2], [wi(69) - 0.1, 'whoosh', 0.12], [wi(72), 'pop', 0.12],
  [SENT[8].s, S('ahwa'), 0.28], [wi(81), 'pop', 0.1],
  [SENT[MQ].s, 'whoosh', 0.1],
  [T.twist - 0.02, 'stinger', 0.3], [wi(93), 'pop', 0.12], [wi(95) - 0.1, 'blackout/sfx/flip', 0.32], [wi(95) + 0.15, 'thud', 0.18],
  [SENT[11].s, 'bubbles', 0.2], [wi(102), S('snap'), 0.3], [wi(104), 'pop', 0.12],
  [wi(113), 'whoosh', 0.1],
  [wi(119) + 0.15, 'thud', 0.14], [wi(123), 'pop', 0.12],
  [wi(129) - 0.4, 'whoosh', 0.1], [T.markebeen - 0.1, S('zoom'), 0.3], [T.markebeen + 0.2, 'ding', 0.12], [wi(134), 'water/sfx/lock', 0.3],
  [wi(140), 'pop', 0.14], [T.eb3ato, 'whoosh', 0.16], [T.eb3ato + 0.7, 'ding', 0.1],
  [T.fahman - 0.15, 'swish', 0.2], [T.fahman, 'pop', 0.18], [T.kasban, 'twinkle', 0.32],
];
const BOARD_SWISH: Cue[] = SENT.slice(1).filter((_, i) => ![MQ, MQ + 1, 16].includes(i + 1)).map((s): Cue => [s.s - 0.08, 'whoosh', 0.08]);
const sfxFile = (n: string) => (n.includes('/') ? `elfahman/${n}.wav` : `elfahman/sfx/${n}.wav`);

// ============================================================ composition
export const Internet: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const bi = boardAt(t);
  const b0 = B(bi), b1 = bi < NB - 1 ? B(bi + 1) : END;
  const lt = t - b0;
  const Board = BOARDS[bi];
  const bt = bi === MQ ? Math.min(lt, MYST[0] - b0) : lt; // the "؟" board holds still in the mystery pause except the pulse
  const noPush = [0, MQ, MQ + 1, NB - 1];
  const cut = noPush.includes(bi) ? 1 : 1 + 0.04 * (1 - easeOut(clamp(lt / 0.25)));
  const cam0 = camAt(t, CAM0, CAM_KEYS);
  const sh = shakeAt(t, SHAKES);
  const cam: Cam = {x: cam0.x - sh.x, y: cam0.y - sh.y, z: cam0.z};
  const pose = poseAt(t, POSES);
  const squash = Math.max(squashAt(t, POSES), t > END - 0.07 ? Math.sin(((t - END + 0.07) / 0.07) * Math.PI / 2) : 0);
  const vf = Math.round(t * FPS);
  const talking = TALKABLE.includes(pose) && vf < MOUTH.length;
  const mouth = talking ? MOUTH[vf] : 0;
  const tu = POSES.filter(([, p]) => p === 'thumbs_up').map(([k]) => k).filter((k) => k <= t).pop() ?? 0;
  const nod = pose === 'thumbs_up' ? Math.sin(clamp((t - tu) / 0.5) * Math.PI * 2) * 8 : 0;
  const blink = BLINKS.some((b) => t >= b && t < b + 0.1) && pose !== 'shocked' && t > 0.3 && !(t > T.fahman - 0.2) && pose !== 'temple';
  const wink = pose === 'temple' && t >= T.kasban;
  const sweat = pose === 'worried';
  const myst = seg(t, SENT[MQ].s, MYST[0]) * (1 - seg(t, MYST[1] - 0.02, MYST[1] + 0.1));
  const sig = 0; // the twist board itself flashes back to light (no extra board dim)
  void easeOut;
  const ROOM = 0.06; // the study set stays normally lit the whole video (= the series' base level)
  const warm = tintAt(WARM, t);
  const grey = tintAt(GREY, t);
  const ws = POSES.filter(([, p]) => p === 'worried').map(([k]) => k).filter((k) => k <= t).pop() ?? 0;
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
              {bi === MQ ? <B10 t={bt} d={b1 - b0} b0={b0} tq={lt} /> : <Board t={bt} d={b1 - b0} b0={b0} />}
            </div>
          </div>
          <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 62% 58% at 50% 42%, rgba(255,246,216,0.06) 0%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.22) 100%)`}} />
          {warm > 0 && <div style={{position: 'absolute', inset: 0, background: '#E8A94A', opacity: warm, mixBlendMode: 'multiply'}} />}
          {grey > 0 && <div style={{position: 'absolute', inset: 0, background: '#7D8790', opacity: grey, mixBlendMode: 'saturation'}} />}
          {(sig > 0 || myst > 0) && <div style={{position: 'absolute', inset: 0, background: '#0b1210', opacity: (sig / 0.3) * 0.12 + myst * 0.15}} />}
        </div>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${nod}px)`}}>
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
      <Captions t={t} groups={GROUPS.slice(0, 2)} colors={{}} y={CAP_Y} x={500} />
      <Captions t={t} groups={GROUPS.slice(2)} colors={{}} y={CAP_Y} x={460} />
      <Audio src={staticFile('elfahman/internet/vo/vo.mp3')} />
      <Audio src={staticFile('elfahman/internet/music/bed.wav')} />
      {[...SFX, ...BOARD_SWISH].map(([tt, n, v], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(tt * FPS))} durationInFrames={Math.round(3 * FPS)}>
          <Audio src={staticFile(sfxFile(n))} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
