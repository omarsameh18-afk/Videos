import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {FPS, clamp, easeOut, seg} from '../../../../../src/elfahman/lib/anim';
import {Cam, CamKey, Layer, camAt, shakeAt} from '../../../../../src/elfahman/lib/camera';
import {SetBack, SetFront, DESK_SCREEN_Y} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, HEAD, Pose, PoseKey, blinkTimes, mouthStates, poseAt, squashAt} from '../../../../../src/elfahman/lib/Character';
import {Captions, GOLD, Group, RED, YELLOW, Word} from '../../../../../src/elfahman/lib/Captions';
import {Sparkle, SweatDrop} from '../../../../../src/elfahman/lib/fx';
import {BOARDS_20, B9, makeLoop} from './Boards20';
import WORDS from './dig.words.json';
import ENV from './dig.env.json';
import TIMING from './dig.timing.json';
import WW from './dig.wordw.json';
// episode audio lives in the episode folder (series/elfahman/videos/20-dig-through-earth/audio), imported as files
import VO from '../audio/vo.mp3';
import BED from '../audio/music/bed.wav';
import S_DIG from '../audio/sfx/dig.wav';
import S_MUD from '../audio/sfx/mud.wav';
import S_CLANK from '../audio/sfx/clank.wav';
import S_SCRAPE from '../audio/sfx/scrape.wav';
import S_RUMBLE from '../audio/sfx/rumble.wav';
import S_LAVA from '../audio/sfx/lava.wav';
import S_SIZZLE from '../audio/sfx/sizzle.wav';
import S_FALL from '../audio/sfx/fall.wav';
import S_TICK from '../audio/sfx/tick.wav';
import S_SPLASH from '../audio/sfx/splash.wav';
import S_WAVES from '../audio/sfx/waves.wav';
import S_WIND from '../audio/sfx/wind.wav';
import S_DRILL from '../audio/sfx/drill.wav';
import S_COUNTER from '../audio/sfx/counter.wav';
import S_CREAK from '../audio/sfx/creak.wav';
import S_POWER from '../audio/sfx/powerdown.wav';
import S_CLINK from '../audio/sfx/clink.wav';

// Episode 20: "إيه اللي هيحصل لو حفرت لحد الناحية التانية من الأرض؟". ONE eleven_v4 take of the fully diacritized VOICE TEXT (voice
// XFkxnO6GgzVSxqEN2NVq, 1,333 credits, tags inline exactly as #19), re-paced with tools/pace.py at 1.0x (silence only cut / digital silence
// added): hook in one go, 0.42 s after the hook, sentence gaps ~0.42 s, commas ~0.2 s, "…" beats ~0.3 s, 0.79 s mystery pause after
// "بس تفتكر حد حاول يحفرها بجد؟", 0.4 s tail. 15 story boards + the loop board (./Boards20.tsx), all drawn in code (0 picture credits).
// LAYOUT = video #19 (src/elfahman/videos/Internet.tsx), copied exactly: set, board x 110 y 106 820 x 910 on the character plane, الفهمان at
// 0.42 sitting behind the desk, captions at y 1385, same camera framings. The study set stays normally lit the whole video (no room dim);
// only the board itself changes colour.

// ============================================================ timing
const words = WORDS as (Word & {sent: number})[];
const wi = (i: number) => words[i].s;
const SENT = (TIMING as {sentences: {s: number; e: number}[]}).sentences;
export const DIG_DURATION_S = Math.round(TIMING.duration * FPS) / FPS;
const END = DIG_DURATION_S;
const NB = 16;
const T = {
  ard: wi(9), skyline: wi(20), zaa2: wi(27), ya3ra2: wi(40), hadeed: wi(50), sat7: wi(59), myst: wi(86), lt: wi(129),
  mo7eet: wi(84), twist: 35.8, sana: wi(95), mayya: wi(118), tary: wi(123), wa2afo: wi(126), adth: wi(144), nefsak: wi(152),
  fahman: 63.2, kasban: 63.98, // measured on vo.mp3 (timing.py onset check): فعلا 35.80, الفهمان 63.20, كسبان 63.98
};
const MQ = 8; // the mystery sentence / board
const MYST: [number, number] = [SENT[MQ].e, SENT[MQ + 1].s];
const B = (i: number) => (i === 0 ? 0 : SENT[i].s); // board i starts on its sentence
const boardAt = (t: number) => { let i = 0; for (let k = 0; k < NB; k++) if (t >= B(k)) i = k; return i; };
const BOARDS = [...BOARDS_20, makeLoop(END)];

// ============================================================ character
const TALKABLE: Pose[] = ['hero', 'explain', 'point_up', 'thinking', 'temple', 'thumbs_up', 'worried'];
const POSES: PoseKey[] = [
  [0, 'hero'],                  // hook: raised eyebrows, half smile
  [T.ard, 'explain'],           // "الأرض؟"
  [SENT[1].s, 'explain'],       // حمادة digging
  [wi(16) + 0.35, 'laughing'],  // the soft laugh before "وقال: أنا طالع أمريكا" (natural)
  [SENT[2].s, 'explain'],       // the shallow hole
  [T.zaa2, 'laughing'],         // "أمه بتزعق له" (small)
  [SENT[3].s, 'explain'],       // 4 km
  [T.ya3ra2, 'temple'],         // hand on temple: "بيعرق بالبيجامة"
  [SENT[4].s, 'explain'],       // 3000 km
  [T.hadeed, 'shocked'],        // "الحديد السايح" (small)
  [SENT[5].s, 'explain'],       // the centre
  [T.sat7, 'worried'],          // "سطح الشمس" (sweat drop)
  [SENT[6].s, 'thinking'],      // the jump + the timer
  [SENT[7].s, 'explain'],       // he pops out
  [T.mo7eet, 'laughing'],       // "المحيط الهادي" (natural)
  [SENT[MQ].s, 'thinking'],     // "بس تفتكر…؟" held through the mystery pause
  [SENT[9].s, 'explain'],       // "الروس عملوها"
  [T.twist, 'shocked'],         // TWIST exactly on "فعلا"
  [T.sana, 'explain'],          // "سنة ألف تسعمية وسبعين"
  [SENT[10].s, 'explain'],      // the drill vs the trench
  [SENT[11].s, 'explain'],      // the bottom
  [T.mayya, 'shocked'],         // "مية وتمانين درجة" (small)
  [wi(121), 'explain'],         // the rock gets soft
  [SENT[12].s, 'explain'],      // the scratch
  [T.lt, 'temple'],             // hand on temple: "أقل من واحد في المية"
  [SENT[13].s, 'explain'],      // the abandoned site
  [T.adth, 'point_up'],         // SECOND REVEAL on "قد الطبق" (no shake, no punch)
  [SENT[14].s, 'explain'],      // CTA
  [T.nefsak, 'point_up'],       // comments (no point-down pose in the library: finger up + the bouncing ⬇ under the comment icon, as #16-#19)
  [T.fahman, 'temple'],         // hand on temple exactly on "الفهمان" (+ wink on "كسبان")
];
const MOUTH = mouthStates((ENV as {level: number[]}).level);
const BLINKS = blinkTimes(END, 20);
const CS = 0.42; // = #19 / #18 / #17 / #14 v2
const CHAR_X = 540 - (CANVAS[0] * CS) / 2;
const CHAR_Y = DESK_SCREEN_Y - 1450 * CS;

// ============================================================ camera (2.5D) — framings = #19 / #18 / #17 / #14 v2
const SHAKES: [number, number, number][] = [[T.twist, 12, 7], [T.fahman, 3, 10]];
const CAM0: Cam = {x: 520, y: 860, z: 180};
const BASE: Cam = {x: 512, y: 866, z: 125};
const NEAR: Cam = {x: 510, y: 850, z: 150};
const CAM_KEYS: CamKey[] = [
  [0, 1.0, {x: 516, y: 866, z: 150}],
  [SENT[1].s - 0.1, SENT[1].s + 0.4, BASE],
  [SENT[2].s - 0.05, SENT[2].s + 0.4, NEAR],                       // the hole
  [SENT[3].s - 0.1, SENT[3].s + 0.4, BASE],
  [SENT[4].s - 0.05, SENT[4].s + 0.4, NEAR],                       // 3000 km
  [SENT[5].s - 0.1, SENT[5].s + 0.4, BASE],
  [SENT[7].s - 0.05, SENT[7].s + 0.4, NEAR],                       // the ocean
  [SENT[MQ].s - 0.1, MYST[1] - 0.02, {x: 512, y: 880, z: 200}],    // slow push on the question + the mystery pause
  [MYST[1] - 0.02, MYST[1] + 0.4, NEAR],
  [T.twist - 0.04, T.twist + 0.1, {x: 540, y: 900, z: 270}],       // TWIST punch-in exactly on "فعلا"
  [SENT[10].s - 0.15, SENT[10].s + 0.4, BASE],                     // eases out of the punch on the next line
  [SENT[14].s - 0.05, SENT[14].s + 0.4, NEAR],
  [T.fahman - 0.1, T.fahman + 0.5, CAM0],                          // ends on the opening framing (loop)
];

// ============================================================ captions: cards by hand (2-3 words), numbers as digits, key words coloured, ZERO tashkeel
const strip = (w: string) => w.replace(/[ً-ٰٟۖ-ۭ]/g, '');
const REP: Record<number, string | null> = {
  32: '٤', 44: '٣٠٠٠', 45: null, 71: '٤٠', 96: '١٩٧٠', 97: null, 98: null, 102: '٢٠', 105: '١٢', 118: '١٨٠', 119: null, 131: '١٪', 132: null, 133: null,
};
const COL: Record<number, string> = {
  10: YELLOW, 38: YELLOW, 20: YELLOW, 80: YELLOW, 37: RED, 50: RED, 51: RED, 59: RED, 60: RED, 71: YELLOW, 72: YELLOW, 84: RED, 85: RED,
  91: YELLOW, 92: YELLOW, 94: RED, 96: RED, 105: RED, 106: RED, 118: RED, 120: RED, 123: YELLOW, 124: YELLOW, 125: YELLOW, 131: RED,
  144: YELLOW, 145: YELLOW, 152: YELLOW, 153: YELLOW, 154: YELLOW,
};
const CARDS: number[][] = [
  [10, 11, 12], [13, 14], [15, 16], [17, 18], [19, 20],
  [21, 22, 23], [24, 25], [26, 27, 28], [29, 30],
  [31, 32, 33], [34, 35], [36, 37], [38, 39], [40, 41],
  [42, 43], [44, 45, 46], [47, 48, 49], [50, 51],
  [52, 53, 54], [55, 56], [57, 58], [59, 60, 61],
  [62, 63, 64], [65, 66, 67], [68, 69], [70, 71, 72],
  [73, 74], [75, 76, 77], [78, 79, 80], [81, 82, 83], [84, 85],
  [86, 87, 88], [89, 90, 91],
  [92, 93], [94], [95, 96, 97, 98],
  [99, 100], [101, 102, 103], [104, 105, 106], [107, 108, 109], [110, 111], [112, 113],
  [114, 115], [116, 117], [118, 119, 120], [121, 122], [123, 124, 125], [126],
  [127, 128], [129, 130, 131, 132, 133], [134, 135], [136, 137],
  [138, 139, 140], [141, 142, 143], [144, 145],
  [146, 147, 148], [149, 150, 151], [152, 153, 154], [155, 156], [157, 158, 159], [160, 161, 162],
  [163, 164],
];
const GROUPS: Group[] = (() => {
  const out: Group[] = [];
  // hook: caption 1 "إيه اللي هيحصل لو" from frame 0, caption 2 "حفرت لحد الناحية التانية من الأرض؟" on the onset of "حفرت"
  const O = wi(4);
  out.push({words: [{w: 'إيه', s: 0, e: 0}, {w: 'اللي', s: 0, e: 0}, {w: 'هيحصل', s: 0, e: 0}, {w: 'لو', s: 0, e: 0}], s: 0, e: O, style: 'hook', fs: 132, br: 2, x: 500, maxW: 820});
  out.push({words: [{w: 'حفرت', s: O, e: O, c: YELLOW}, {w: 'لحد', s: O, e: O}, {w: 'الناحية', s: O, e: O, c: RED}, {w: 'التانية', s: O, e: O, c: RED}, {w: 'من', s: O, e: O}, {w: 'الأرض؟', s: O, e: O}], s: O, e: 0, style: 'hook', fs: 112, br: 3, x: 500, maxW: 820});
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
  for (let i = 10; i < words.length; i++) if (!used.has(i)) throw new Error(`word ${i} not in a card`);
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
export const DIG_GROUPS = GROUPS;
void GOLD;
const CAP_Y = 1385; // = #19 / #18 / #17 / #14 v2

// ============================================================ board (= #14 v2: x 110, y 106, 820 x 910 on the character plane)
const BX = 110, BY = 106, BW = 820, BH = 910;
const INK = '#2d1c14';
const VIEW = {z: 1, cx: 540, cy: 600}; // board space 1080 x 1200 shown 1:1

// ============================================================ sound (SFX ~18 dB under the voice)
type Cue = [number, string, number];
const D: Record<string, string> = {
  dig: S_DIG, mud: S_MUD, clank: S_CLANK, scrape: S_SCRAPE, rumble: S_RUMBLE, lava: S_LAVA, sizzle: S_SIZZLE, fall: S_FALL, tick: S_TICK,
  splash: S_SPLASH, waves: S_WAVES, wind: S_WIND, drill: S_DRILL, counter: S_COUNTER, creak: S_CREAK, power: S_POWER, clink: S_CLINK,
};
const TICKS = (() => { const a = wi(68) - 0.4, b = wi(72); const out: number[] = []; for (let x = a; x < b; x += 0.12) out.push(x); return out; })();
const SFX: Cue[] = [
  [0.08, 'd:dig', 0.16], [wi(6), 'pop', 0.14],
  [SENT[1].s, 'd:dig', 0.26], [SENT[1].s + 2.3, 'd:dig', 0.2], [wi(20), 'pop', 0.14],
  [SENT[2].s, 'd:mud', 0.3], [wi(24) + 0.1, 'd:mud', 0.22], [wi(25), 'd:clank', 0.24], [wi(27), 'pop', 0.1],
  [SENT[3].s, 'd:scrape', 0.3], [SENT[3].s + 0.3, 'd:rumble', 0.36], [wi(32), 'pop', 0.12], [wi(41), 'pop', 0.1],
  [wi(44), 'pop', 0.12], [wi(50) - 0.1, 'd:lava', 0.32],
  [SENT[5].s, 'd:sizzle', 0.28], [wi(59), 'sparkle', 0.16],
  [wi(65), 'd:fall', 0.32], ...TICKS.map((x): Cue => [x, 'd:tick', 0.12]), [wi(72), 'ding', 0.12],
  [wi(78), 'pop', 0.14], [wi(84) - 0.06, 'd:splash', 0.34], [wi(84) + 0.6, 'd:waves', 0.24],
  [SENT[MQ].s, 'whoosh', 0.1],
  [T.twist - 0.02, 'stinger', 0.3], [T.twist, 'd:wind', 0.3], [T.twist + 0.5, 'd:drill', 0.16], [wi(96) - 0.1, 'blackout/sfx/flip', 0.32], [wi(96) + 0.15, 'thud', 0.18],
  [SENT[10].s, 'd:drill', 0.2], [SENT[10].s + 0.2, 'd:counter', 0.16], [wi(105), 'ding', 0.1], [wi(107), 'pop', 0.12],
  [wi(116), 'd:counter', 0.12], [wi(118), 'pop', 0.14], [wi(123), 'd:creak', 0.3], [wi(126), 'd:power', 0.3],
  [SENT[12].s + 0.35, 'whoosh', 0.1], [wi(129), 'pop', 0.12], [wi(131), 'pop', 0.14],
  [SENT[13].s, 'd:wind', 0.22], [wi(141), 'whoosh', 0.1], [wi(144) + 0.35, 'd:clink', 0.3],
  [wi(152), 'pop', 0.14], [wi(155), 'whoosh', 0.16], [wi(155) + 0.7, 'ding', 0.1],
  [T.fahman - 0.15, 'swish', 0.2], [T.fahman, 'pop', 0.18], [T.kasban, 'twinkle', 0.32],
];
const BOARD_SWISH: Cue[] = SENT.slice(1).filter((_, i) => ![MQ, MQ + 1, 15].includes(i + 1)).map((s): Cue => [s.s - 0.08, 'whoosh', 0.08]);
const sfxFile = (n: string) => (n.startsWith('d:') ? D[n.slice(2)] : staticFile(n.includes('/') ? `elfahman/${n}.wav` : `elfahman/sfx/${n}.wav`));

// ============================================================ composition
export const Dig: React.FC = () => {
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
  const blink = BLINKS.some((b) => t >= b && t < b + 0.1) && pose !== 'shocked' && t > 0.3 && !(t > T.fahman - 0.2) && pose !== 'temple';
  const wink = pose === 'temple' && t >= T.kasban;
  const sweat = pose === 'worried';
  const myst = seg(t, SENT[MQ].s, MYST[0]) * (1 - seg(t, MYST[1] - 0.02, MYST[1] + 0.1));
  const ROOM = 0.06; // the study set stays normally lit the whole video (= the series' base level)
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
              {bi === MQ ? <B9 t={bt} d={b1 - b0} b0={b0} tq={lt} /> : <Board t={bt} d={b1 - b0} b0={b0} />}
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
      <Captions t={t} groups={GROUPS.slice(0, 2)} colors={{}} y={CAP_Y} x={500} />
      <Captions t={t} groups={GROUPS.slice(2)} colors={{}} y={CAP_Y} x={460} />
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
