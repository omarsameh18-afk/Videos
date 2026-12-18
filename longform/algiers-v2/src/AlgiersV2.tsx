// الفهمان long video #1, DEMO v2 (hook + chapter 1): "عيلة سرقت 14 مليار من بنك… واتمسكت بسبب 32 بقرة".
// 1920x1080, 30 fps. Rules: no shot holds more than 2.5 s without a new camera move or a cut; the camera always floats a little;
// every character breathes and blinks; cuts sit on real word onsets (ElevenLabs forced alignment of the one take).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {CAIRO_CSS} from '../../remotion/cairoFont';
import {clamp, eio, eout, lerp, ramp} from '../../remotion/lib/core';
import {Fahman, FPose, INK} from '../../remotion/lib/cast';
import {Counter, GOLD, Label, RED} from '../../remotion/lib/ui';
import timing from './words.json';
import env from './env.json';
import cues from './cues.json';
import {
  Approach, BankFront, Bridge, Calendar, Cam, CloseAtDoor, COW, CowField, EyesECU, FONT, Flashlight, Handle, HandsBags, Inside, LINE_X, Lineup,
  LivingRoom, MoneyBurst, SceneDefs, STAGE, toScreen, TopDown, VaultRoom, WalkHome,
} from './scenes';

export const FPS = 30;
export const DURATION = timing.duration;
const BLACK = timing.black_at;
const words = timing.words as {i: number; text: string; start: number; end: number}[];
const W = (i: number) => words[i].start;
const CUT = (i: number) => W(i) - 0.04;
const CREAK = W(cues.creak[0]) + cues.creak[1];

// camera path: keys [dt, s, x, y, r] relative to the shot start, eased between keys (each key = a new move)
type Key = [number, number, number, number, number?];
const path = (t0: number, keys: Key[]) => (t: number): Cam => {
  const u = t - t0;
  let i = 0;
  while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const k = b[0] > a[0] ? eio(clamp((u - a[0]) / (b[0] - a[0]))) : 1;
  const s = Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), k));
  return {s, x: lerp(a[2], b[2], k), y: lerp(a[3], b[3], k), r: lerp(a[4] ?? 0, b[4] ?? 0, k)};
};
// always a little alive: slow float on top of every move (never two identical frames)
const float = (c: Cam, t: number): Cam => ({s: c.s * (1 + 0.004 * Math.sin(t * 0.9)), x: c.x + (7 * Math.sin(t * 0.63) + 3 * Math.sin(t * 1.7)) / c.s,
  y: c.y + (5 * Math.cos(t * 0.51) + 2 * Math.sin(t * 1.3)) / c.s, r: (c.r ?? 0) + 0.18 * Math.sin(t * 0.37)});

const mouthEnv = (t: number) => {
  const f = Math.floor(t * FPS);
  const v = Math.max((env as number[])[f] ?? 0, (env as number[])[f + 1] ?? 0);
  return v;
};
const chatter = (t: number, a: number, b: number) => (t > a && t < b ? 0.35 + 0.35 * Math.sin(t * 23) * Math.sin(t * 7) : 0);
const fl = (t: number) => { // street light flicker on
  if (t < 0.12) return 0;
  if (t > 0.75) return 1;
  const pat = [0, 0.8, 0, 0, 1, 0.3, 0, 1, 1, 0.6, 1, 1];
  return pat[Math.floor((t - 0.12) / 0.0525) % pat.length];
};

type Shot = {at: number; id: string; line: string; target: string; move: string; scene: (t: number, cam: Cam) => React.ReactNode;
  cam: (t: number) => Cam; ui?: (t: number, cam: Cam) => React.ReactNode; whip?: [number, number]; slow?: number};

const sit = STAGE.guard;
const C16 = W(107) + 0.9;
const ECU = W(124) + 0.48; // the real end of "كتير" + the added pause
const S21 = W(127) - 0.15;
const xc0 = W(137) + 0.74, xcLen = (W(138) - xc0) / 4;

const SHOTS: Shot[] = [
  // ================================================================ HOOK
  {at: 0, id: '1', line: 'أربع شُنَط فاضْيَة…', target: 'four hands + four empty bags', move: 'push (low angle)',
    scene: (t, c) => <HandsBags t={t} cam={c} full={false} bg="street" lamp={fl(t)} />, cam: path(0, [[0, 1.0, 960, 640], [2.06, 1.16, 900, 700]]),
    ui: (t) => <Label text="الجزائر • سنة 2000" t={t} at={0.6} x={1820} y={110} size={50} />},
  {at: CUT(3), id: '2', line: 'دخلوا بيها بَنْك في قلبِ الجزايِر.', target: 'the four walking into the vault room', move: 'truck (door frame foreground)',
    scene: (t, c) => <VaultRoom t={t} cam={c} walk={ramp(t, W(3) - 0.2, W(9) + 0.3, (x) => x)} />, cam: path(CUT(3), [[0, 1.06, 1180, 560], [2.1, 1.14, 860, 590]]),
    ui: (t) => <Label text="الجزائر • سنة 2000" t={t} at={-1} x={1820} y={110} size={50} />},
  {at: CUT(9), id: '3', line: 'وخرجوا بيها مليانة:', target: 'the same bags coming out full', move: 'pull-out',
    scene: (t, c) => <HandsBags t={t} cam={c} full bg="bank" walkDir={1} speed={150} />, cam: path(CUT(9), [[0, 1.32, 960, 780], [1.72, 1.04, 960, 650]])},
  {at: CUT(12), id: '4', line: 'أربعتاشر مليار سنتيم… يعني أكتر من مليون دولار.', target: 'money bursting toward the lens + the counter', move: 'crash-out, push, drift',
    scene: (t, c) => <MoneyBurst t={t} cam={c} at={W(12) + 0.05} />,
    cam: path(CUT(12), [[0, 1.3, 960, 780], [0.35, 1.0, 960, 600], [2.3, 1.08, 990, 570], [4.4, 1.18, 930, 520]]),
    ui: (t) => <>
      <Counter t={t} a={W(12) + 0.1} b={W(14) + 0.35} to={14000000000} unit="سنتيم" x={960} y={190} size={120} />
      {t >= W(18) && <div style={{position: 'absolute', left: 960, top: 330, transform: `translate(-50%, -50%) scale(${1 + 0.25 * Math.max(0, 1 - (t - W(18)) / 0.15)})`,
        direction: 'rtl', fontFamily: FONT, fontWeight: 900, fontSize: 76, color: '#fff', whiteSpace: 'nowrap',
        textShadow: '0 0 24px rgba(0,0,0,0.9)', WebkitTextStroke: '3px #10142a', paintOrder: 'stroke'}}>
        <span style={{color: GOLD}}>+</span> مليون دولار</div>}
    </>},
  {at: CUT(20), id: '5', line: 'واللي شايلين الشنط دول مش عصابة…', target: 'the four carrying the full bags', move: 'truck',
    scene: (t, c) => <HandsBags t={t} cam={c} full bg="street" speed={190} />, cam: path(CUT(20), [[0, 1.08, 1120, 700], [2.24, 1.1, 800, 680]]),
    ui: (t) => <Label text="مش عصابة" t={t} at={W(24)} x={1820} y={120} size={58} bar={RED} />},
  {at: CUT(26), id: '6', line: 'دول عيلة: أب، وأم، وتلات بنات، وجوزْ بنت.', target: 'each one lit as named, right to left', move: 'whip-pan, then truck along the line',
    whip: [CUT(26), CUT(26) + 0.26],
    scene: (t, c) => <Lineup t={t} cam={c} litAt={[W(28), W(29), W(30), W(30) + 0.3, W(31), W(32)]} />,
    cam: path(CUT(26), [[0, 1.3, 2500, 600, -3], [0.26, 1.3, 1640, 600], [W(29) - CUT(26), 1.32, 1450, 600], [W(30) - CUT(26), 1.32, 1200, 600],
      [W(31) - CUT(26), 1.32, 940, 600], [W(32) - CUT(26), 1.32, 640, 600], [W(34) - CUT(26), 1.12, 980, 580]])},
  {at: CUT(34), id: '7', line: 'وعملوها بحيث الشكّ يروح بعيد عنهم خالص.', target: 'the police beam passes over the six, stops far away on ؟', move: 'pan with the beam, pull-out',
    scene: (t, c) => <Flashlight t={t} cam={c} beamX={lerp(-300, 2350, ramp(t, W(34), W(40), eio))} qAt={W(40) + 0.05} />,
    cam: path(CUT(34), [[0, 1.12, 300, 580], [1.6, 1.12, 1120, 600], [2.7, 0.92, 1860, 560], [3.0, 0.9, 1900, 560]])},
  {at: CUT(41), id: '8', line: 'بس العيلة دي غِلْطِت غلطة واحدة… اسمها:', target: 'the father: red !', move: 'drift, rush-in, creep',
    whip: [W(44) - 0.04, W(44) + 0.2],
    scene: (t, c) => <Lineup t={t} cam={c} litAt={[-9, -9, -9, -9, -9, -9]} tags={false} dim={0.45} exclaim={W(45)} />,
    cam: path(CUT(41), [[0, 1.0, 1030, 580], [W(44) - CUT(41), 1.05, 1090, 580], [W(44) + 0.24 - CUT(41), 2.0, LINE_X[0], 520], [W(48) - CUT(41), 2.25, LINE_X[0] - 20, 430]])},
  {at: CUT(48), id: '9', line: 'اتنين وتلاتين بقرة.', target: 'one cow, the herd, 32, الفهمان enters', move: 'pull-out, pan to الفهمان',
    scene: (t, c) => <CowField t={t} cam={c} herdAt={W(48) + 0.1}>
      <FahmanIn t={t} />
    </CowField>,
    cam: path(CUT(48), [[0, 1.7, COW.x + 40, COW.y - 40], [1.1, 1.0, 960, 560], [1.7, 1.0, 1040, 560], [3.3, 1.12, 1260, 560]]),
    ui: (t, c) => <>
      <Counter t={t} a={W(48)} b={W(49) + 0.35} to={32} unit="بقرة" x={760} y={170} size={170} />
      <Pop t={t} at={FIN + 0.55} cam={c} px={1490} py={330} text="32 بقرة؟!" />
    </>},
  // ================================================================ BRIDGE
  {at: CUT(51), id: '10', line: 'بس عشان تفهم إزاي عيلة عادية تسرق بنك… لازم تقعد الأول مع الحارس.', target: 'الفهمان drags a chair into the night street and sits', move: 'pan with him, push-in',
    scene: (t, c) => <Bridge t={t} cam={c} night={ramp(t, W(51) + 0.3, W(58), eio)}><FahmanBridge t={t} /></Bridge>,
    cam: path(CUT(51), [[0, 1.0, 860, 600], [2.4, 1.0, -120, 610], [W(59) - CUT(51), 1.0, -620, 620], [W(64) - CUT(51), 1.32, -700, 690]])},
  {at: CUT(64), id: '11', line: 'لأن الحارس ده… هو اللي هيدفع التمن.', target: "the guard's warm face, tea steam", move: 'slow push-in, drift',
    scene: (t, c) => <CloseAtDoor t={t} cam={c} who="guard" fg={false} face={{tea: 0.25 + 0.2 * Math.sin(t * 1.3), smile: 1, squint: 0.35, gaze: -0.2}} />,
    cam: path(CUT(64), [[0, 1.0, 1150, 560], [1.8, 1.32, 1170, 440], [3.1, 1.4, 1110, 430]])},
  // ================================================================ CHAPTER 1
  {at: CUT(71), id: '12', line: 'في شارع علي بومِنْجِل، فيه فرع لبنك التنمية المحلية.', target: 'street sign (foreground) -> the bank front', move: 'crane down, push to the bank sign',
    scene: (t, c) => <BankFront t={t} cam={c} guard={{dir: -1, tea: 0.2, smile: 0.9, gaze: -0.4}} fahman={null} sign />,
    cam: path(CUT(71), [[0, 1.12, 560, -260], [1.95, 1.0, 900, 470], [3.3, 1.14, 1120, 360]])},
  {at: CUT(80), id: '13a', line: 'وكل ليلة، على باب الفرع ده،', target: 'the bank door at night', move: 'push',
    scene: (t, c) => <BankFront t={t} cam={c} guard={{dir: -1, tea: 0.2 + 0.25 * Math.sin(t * 1.1), smile: 0.9, gaze: -0.5}} fahman={{pose: 'hero'}} />,
    cam: path(CUT(80), [[0, 1.0, 1000, 520], [2.05, 1.22, 1060, 610]])},
  {at: CUT(86), id: '13b', line: 'حارس قاعد. راجل طيّب…', target: 'the guard laughing with الفهمان', move: 'arc around the table',
    scene: (t, c) => <BankFront t={t} cam={c} guard={{dir: -1, tea: 0.15, laugh: 0.6 + 0.4 * Math.sin(t * 6), gaze: -0.6, tilt: 3 * Math.sin(t * 3)}}
      fahman={{pose: 'hero', prev: 'hero', swapAt: -1}} />,
    cam: path(CUT(86), [[0, 1.45, 720, 680, -2], [1.85, 1.55, 860, 670, 2]])},
  {at: CUT(90), id: '13c', line: 'وبيحب الدَّرْدَشة.', target: 'guard talking + gesture, الفهمان answers', move: 'arc back',
    scene: (t, c) => <BankFront t={t} cam={c} guard={{dir: -1, mouth: chatter(t, W(90), W(92)), smile: 1, gaze: -0.6, armF: [40 + 20 * Math.sin(t * 5), 120], tilt: -3}}
      fahman={{pose: 'explain', prev: 'hero', swapAt: W(90) + 0.1}} />,
    cam: path(CUT(90), [[0, 1.6, 860, 670, 2], [1.22, 1.42, 760, 670, -1]])},
  {at: CUT(92), id: '14', line: 'وكان ليه صاحب بيِيجي يسهر معاه:', target: 'the friend walks in, the guard gets up, handshake', move: 'pull-out, pan right',
    scene: (t, c) => <BankFront t={t} cam={c} guard={guard14(t)} friend={friend14(t)} fahman={{pose: 'hero', prev: 'explain', swapAt: W(92)}} />,
    cam: path(CUT(92), [[0, 1.25, 900, 640], [2.05, 1.12, 1060, 620]])},
  {at: CUT(98), id: '15', line: 'كان عسكري زمان، ودلوقتي شغّال أمن في نفس البنك.', target: 'the friend (label)', move: 'punch-in, push, pan',
    scene: (t, c) => <CloseAtDoor t={t} cam={c} who="friend" fg={false} face={{smile: 0.35, squint: 0.3, gaze: 0.6, tea: 0.1}} fahman={{pose: 'hero'}} />,
    cam: path(CUT(98), [[0, 1.0, 760, 560], [1.8, 1.12, 770, 500], [3.5, 1.12, 900, 520]]),
    ui: (t) => <Label text="عسكري سابق • أمن البنك" t={t} at={W(99)} x={1820} y={120} size={54} />},
  {at: CUT(107), id: '16a', line: 'وفي سهرة من السهرات،', target: 'over the guard\'s shoulder: the friend, tea glasses clink', move: 'drift',
    scene: (t, c) => <CloseAtDoor t={t} cam={c} who="friend" face={{smile: 0.5, squint: 0.2, gaze: 0.8, tea: 0.3 + 0.4 * ramp(t, W(107), W(107) + 0.6)}} fahman={{pose: 'thinking'}} />,
    cam: path(CUT(107), [[0, 1.04, 820, 560], [0.95, 1.1, 780, 540]])},
  {at: C16, id: '16b', line: 'الحارس قال جملة بِحُسْن نِيّة…', target: 'over the friend\'s shoulder: the guard talking', move: 'drift, push',
    scene: (t, c) => <CloseAtDoor t={t} cam={c} who="guard" face={{smile: 0.9, mouth: chatter(t, W(111), W(116)), gaze: -0.7, tea: 0.1, squint: 0.3}}
      fahman={{pose: 'thinking'}} />,
    cam: path(C16, [[0, 1.05, 1130, 560], [1.4, 1.12, 1180, 520], [W(116) - C16, 1.2, 1120, 500]])},
  {at: CUT(116), id: '17', line: 'جملة هتغيّر كل حاجة:', target: 'two-shot (speed ramp, heartbeat starts)', move: 'push-in',
    slow: W(116),
    scene: (t, c) => <BankFront t={t} cam={c} guard={{dir: 1, tea: 0.1, smile: 0.9, gaze: 0.8, mouth: chatter(t, W(116), W(120))}} friend={{x: STAGE.fahman + 550, pose: 'sit', squint: 0.3, gaze: -0.5}}
      fahman={{pose: 'thinking'}} />,
    cam: path(CUT(116), [[0, 1.15, 950, 640], [2.25, 1.6, 960, 600]])},
  {at: CUT(120), id: '18', line: '"البنك ده جوّاه فلوس كتير."', target: "the guard's sentence (speech bubble)", move: 'push',
    slow: W(116),
    scene: (t, c) => <BankFront t={t} cam={c} guard={{dir: 1, tea: 0.1, smile: 0.8, gaze: 0.8, mouth: chatter(t, W(120), ECU - 0.4), armF: [30, 100]}}
      friend={{x: STAGE.fahman + 550, pose: 'sit', squint: 0.3, gaze: -0.6}} fahman={{pose: 'thinking'}} />,
    cam: path(CUT(120), [[0, 1.6, 960, 600], [ECU - CUT(120), 1.75, 900, 575]]),
    ui: (t, c) => <Bubble t={t} at={W(120)} cam={c} px={sit + 30} py={STAGE.ground - 330} text="البنك ده جوّاه فلوس كتير." />},
  {at: ECU, id: '19', line: '(pause) صاحبه', target: "the friend's eyes narrow, slide to the door; rack focus to the door", move: 'hard cut, rack focus',
    scene: (t, c) => <EyesECU t={t} cam={c} narrow={ramp(t, ECU + 0.05, ECU + 0.45)} slide={ramp(t, ECU + 0.3, ECU + 0.75)} focus={ramp(t, ECU + 0.65, W(126) - 0.05)} />,
    cam: path(ECU, [[0, 1.0, 960, 520], [W(126) - ECU, 1.07, 1010, 520]])},
  {at: W(126) - 0.02, id: '20', line: 'ماعلّقش.', target: 'cold eyes, the glass goes down; الفهمان turns to camera, worried', move: 'drift to الفهمان',
    scene: (t, c) => <CloseAtDoor t={t} cam={c} who="friend" fg={false} backBlur={3} face={{smile: 0.05, squint: 0.55, gaze: 0.2, tea: -1}} glassDown={ramp(t, W(126), S21 - 0.05)}
      fahman={{pose: 'worried', prev: 'hero', swapAt: W(126) + 0.15}} />,
    cam: path(W(126) - 0.02, [[0, 1.1, 720, 540], [S21 - W(126) + 0.02, 1.05, 600, 540]])},
  {at: S21, id: '21a', line: 'روّح…', target: 'he walks away down the dark street (from behind), the door closes', move: 'follow from behind',
    scene: (t, c) => <WalkHome t={t} cam={c} k={ramp(t, S21, W(128) - 0.05, (x) => x)} doorClose={ramp(t, W(128) - 0.25, W(128))} />,
    cam: path(S21, [[0, 1.0, 960, 660], [W(128) - S21, 1.3, 860, 560]])},
  {at: W(128) - 0.02, id: '21b', line: 'وقعد مع عيلته.', target: 'match cut: the door closes, the dark living room', move: 'pan from the door to the table',
    scene: (t, c) => <LivingRoom t={t} cam={c} door={ramp(t, W(128), W(128) + 0.22)} inAt={[W(128) + 0.15, 1e9, 1e9, 1e9, 1e9, 1e9]} />,
    cam: path(W(128) - 0.02, [[0, 1.25, 120, 600], [W(131) - W(128), 1.1, 760, 620]])},
  {at: CUT(131), id: '22', line: 'مراته. بناته التلاتة. وجوز بنته.', target: 'the family appears around the table, one by one', move: 'dolly around the table',
    scene: (t, c) => <LivingRoom t={t} cam={c} inAt={[-1, W(131), W(132), W(132) + 0.25, W(133), W(134)]} />,
    cam: path(CUT(131), [[0, 1.15, 1120, 640, 1.5], [1.3, 1.1, 920, 640, 0], [W(136) - CUT(131), 1.15, 720, 660, -1.5]]),
    ui: (t) => <>
      <Label text="مراته" t={t} at={W(131)} out={W(132) - 0.1} x={1820} y={120} />
      <Label text="بناته التلاتة" t={t} at={W(132)} out={W(134) - 0.1} x={1820} y={120} />
      <Label text="جوز بنته" t={t} at={W(134)} x={1820} y={120} />
    </>},
  {at: CUT(136), id: '23', line: 'وبدأوا يخطّطوا.', target: 'top-down: the pencil draws the bank and the vault', move: 'rotate above the table',
    scene: (t, c) => <TopDown t={t} cam={c} drawAt={W(136)} />, cam: path(CUT(136), [[0, 1.05, 960, 550, -4], [xc0 - CUT(136), 1.16, 980, 540, 3]])},
  // cross-cut in the pause (heartbeat between the cuts)
  {at: xc0, id: '24a', line: '(cross-cut)', target: 'the guard laughing with his tea', move: 'punch, drift',
    scene: (t, c) => <CloseAtDoor t={t} cam={c} who="guard" fg={false} face={{laugh: 1, tea: 0.4, gaze: -0.3, tilt: 4 * Math.sin(t * 7)}} />,
    cam: path(xc0, [[0, 1.3, 1170, 470], [xcLen, 1.38, 1190, 450]])},
  {at: xc0 + xcLen, id: '24b', line: '(cross-cut)', target: 'the family planning: hands on the plan', move: 'rotate',
    scene: (t, c) => <TopDown t={t} cam={c} drawAt={W(136) - 3} />, cam: path(xc0 + xcLen, [[0, 1.25, 1100, 480, 4], [xcLen, 1.32, 1120, 470, 6]])},
  {at: xc0 + 2 * xcLen, id: '24c', line: '(cross-cut)', target: 'the guard sips, smiling', move: 'drift',
    scene: (t, c) => <CloseAtDoor t={t} cam={c} who="guard" fg={false} face={{smile: 1, squint: 0.45, tea: 1, gaze: 0.2}} />,
    cam: path(xc0 + 2 * xcLen, [[0, 1.2, 1100, 470], [xcLen, 1.26, 1080, 470]])},
  {at: xc0 + 3 * xcLen, id: '24d', line: '(cross-cut)', target: 'the family leans in over the table', move: 'push',
    scene: (t, c) => <LivingRoom t={t} cam={c} inAt={[-1, -1, -1, -1, -1, -1]} lean={ramp(t, xc0 + 3 * xcLen, W(138))} />,
    cam: path(xc0 + 3 * xcLen, [[0, 1.15, 920, 640], [xcLen, 1.32, 940, 660]])},
  {at: CUT(138), id: '25', line: 'مش عصابة. مش محترفين. عيلة… بتخطّط تسرق بنك.', target: 'the six silhouettes', move: 'push, punch, creep',
    scene: (t, c) => <Lineup t={t} cam={c} litAt={[-9, -9, -9, -9, -9, -9]} tags={false} />,
    cam: path(CUT(138), [[0, 1.0, 1030, 560], [W(142) - CUT(138) - 0.02, 1.18, 1030, 580], [W(142) + 0.2 - CUT(138), 1.42, 1030, 590], [W(146) - CUT(138), 1.52, 1000, 590]]),
    ui: (t) => <>
      <Label text="مش عصابة" t={t} at={W(138)} x={1820} y={110} size={54} bar={RED} />
      <Label text="مش محترفين" t={t} at={W(140)} x={1820} y={200} size={54} bar={RED} />
      <BigWord t={t} at={W(142)} text="عيلة" />
    </>},
  {at: CUT(146), id: '26', line: 'واختاروا آخر الأسبوع.', target: 'the calendar pages tear off, stop on آخر الأسبوع', move: 'push, thud',
    scene: (t, c) => <Calendar t={t} cam={c} at={W(146) + 0.05} end={W(148)} />,
    cam: path(CUT(146), [[0, 1.0, 960, 560], [W(148) - CUT(146), 1.12, 960, 545], [W(149) - CUT(146), 1.2, 960, 560]])},
  {at: CUT(149), id: '27', line: 'وفي الليلة دي… أربعة منهم وقفوا قدام البنك.', target: 'the four from behind, their shadows reach the door', move: 'follow low, tilt up',
    scene: (t, c) => <Approach t={t} cam={c} k={ramp(t, W(149), W(154) + 0.1, (x) => x)} stopAt={W(154) + 0.1} />,
    cam: path(CUT(149), [[0, 1.0, 960, 760], [1.8, 1.08, 980, 700], [W(157) - CUT(149), 1.25, 1000, 520]])},
  {at: CUT(157), id: '28', line: 'وفي إيد كل واحد شنطة فاضْيَة.', target: 'four hands, four empty bags', move: 'truck along the hands',
    scene: (t, c) => <HandsBags t={t} cam={c} full={false} bg="bank" stopAt={W(157) - 1} />,
    cam: path(CUT(157), [[0, 1.18, 1360, 700], [W(163) - CUT(157), 1.18, 660, 700]])},
  {at: CUT(163), id: '29', line: 'والحارس جوّه… مستني صاحبه زي كل ليلة.', target: 'inside: the guard pours two glasses, smiles at the door', move: 'push, pan to the glasses',
    scene: (t, c) => <Inside t={t} cam={c} pour={ramp(t, W(163) + 0.2, W(167), (x) => x)} gaze={t > W(167) ? 1 : 0.2} />,
    cam: path(CUT(163), [[0, 1.15, 880, 600], [1.9, 1.3, 960, 590], [W(170) - CUT(163), 1.4, 1060, 560]])},
  {at: CUT(170), id: '30a', line: 'من غير ما يعرف إن دي', target: 'the guard, smiling at the door', move: 'push',
    scene: (t, c) => <Inside t={t} cam={c} pour={1} gaze={1} smile={1} />,
    cam: path(CUT(170), [[0, 1.3, 900, 520], [W(176) - CUT(170), 1.6, 850, 450]])},
  {at: CUT(176), id: '30b', line: 'آخر سهرة. (creak)', target: 'the door handle turns', move: 'push',
    scene: (t, c) => <Handle t={t} cam={c} turn={ramp(t, CREAK, CREAK + 0.45, eout)} />,
    cam: path(CUT(176), [[0, 1.0, 960, 540], [CREAK + 0.45 - CUT(176), 1.15, 900, 560]])},
  {at: CREAK + 0.45, id: '30c', line: '(creak)', target: 'the guard looks up, smiling', move: 'creep',
    scene: (t, c) => <Inside t={t} cam={c} pour={1} gaze={1} smile={1} lookUp={ramp(t, CREAK + 0.45, CREAK + 0.7)} />,
    cam: path(CREAK + 0.45, [[0, 1.6, 850, 450], [BLACK - CREAK - 0.45, 1.72, 850, 430]])},
];

// ---------------------------------------------------------------- characters and UI with their own timing
const FIN = W(49) + 0.45; // الفهمان steps in on the cows (after the counter lands)
const FahmanIn: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, FIN, FIN + 0.55, eout);
  const x = lerp(2250, 1490, k);
  const walking = k < 1;
  return <Fahman x={x} y={905} h={600} t={t} pose="handsHead" armsUp={ramp(t, FIN + 0.35, FIN + 0.6, eout)} walk={walking ? 1 : 0} phase={t * 1.8} seed={1} />;
};
const SIT = W(59) + 0.05;
const FahmanBridge: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, W(51), SIT - 0.1, (x) => eio(x));
  const x = lerp(860, -640, k);
  const sitting = t >= SIT;
  const plop = sitting ? Math.max(0, 1 - (t - SIT) / 0.3) * Math.sin((t - SIT) * 26) * 10 : 0;
  const m = mouthEnv(t);
  const pose: FPose = t < W(55) ? 'explain' : t < SIT ? 'hero' : t < W(62) ? 'explain' : 'point_up';
  const prev: FPose = t < W(55) ? 'hero' : t < SIT ? 'explain' : t < W(62) ? 'hero' : 'explain';
  const swap = t < W(55) ? W(51) : t < SIT ? W(55) : t < W(62) ? SIT : W(62);
  return (
    <g>
      {!sitting && <g transform={`translate(${x + 190} 860) rotate(${-18 + 3 * Math.sin(t * 9)})`}>
        <g stroke={INK} strokeWidth={2.4}>
          <rect x={-8} y={-210} width={14} height={210} fill="#5c3720" />
          <rect x={-8} y={-110} width={100} height={14} fill="#8a5632" />
          <rect x={80} y={-100} width={12} height={100} fill="#6a4026" />
        </g>
      </g>}
      <g transform={`translate(0 ${plop})`}>
        <Fahman x={x} y={860} h={440} t={t} pose={pose} prev={prev} swapAt={swap} sit={sitting} chair={sitting} walk={sitting ? 0 : 1} phase={t * 1.6}
          mouth={m} seed={1} />
      </g>
    </g>
  );
};
function guard14(t: number) {
  const up = W(94);
  if (t < up) return {dir: 1 as const, tea: 0, smile: 0.9, gaze: 0.8};
  const k = ramp(t, up + 0.2, W(97), eio);
  const shake = t > W(97) - 0.2 ? Math.sin(t * 16) * 6 : 0;
  return {dir: 1 as const, pose: (k > 0 && k < 1 ? 'walk' : 'stand') as 'walk' | 'stand', phase: t * 1.5, x: lerp(STAGE.guard, STAGE.guard + 70, k),
    smile: 1, laugh: t > W(96) ? 0.6 : 0, gaze: 1, armF: (t > W(96) ? [70 + shake, 80 + shake] : undefined) as [number, number] | undefined};
}
function friend14(t: number) {
  const k = ramp(t, W(92), W(96) + 0.3, (x) => x);
  const shake = t > W(97) - 0.2 ? Math.sin(t * 16) * 6 : 0;
  return {x: lerp(2300, STAGE.guard + 250, k), pose: (k < 1 ? 'walk' : 'stand') as 'walk' | 'stand', phase: t * 1.4, dir: -1 as const, smile: 0.6, squint: 0.2, gaze: -0.6,
    armF: (t > W(96) ? [70 + shake, 80 + shake] : undefined) as [number, number] | undefined};
}

const Pop: React.FC<{t: number; at: number; cam: Cam; px: number; py: number; text: string}> = ({t, at, cam, px, py, text}) => {
  if (t < at) return null;
  const k = ramp(t, at, at + 0.22, eout);
  const p = toScreen(cam, px, py);
  return (
    <div style={{position: 'absolute', left: p.x + 420, top: p.y - 30, transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * k}) rotate(${-4 + 2 * Math.sin(t * 3)}deg)`,
      opacity: k, direction: 'rtl', fontFamily: FONT, fontWeight: 900, fontSize: 92, color: '#10142a', whiteSpace: 'nowrap',
      background: '#fff', border: `6px solid ${INK}`, borderRadius: 40, padding: '6px 40px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>
      {text}
    </div>
  );
};
const Bubble: React.FC<{t: number; at: number; cam: Cam; px: number; py: number; text: string}> = ({t, at, cam, px, py, text}) => {
  if (t < at) return null;
  const k = ramp(t, at, at + 0.25, eout);
  const p = toScreen(cam, px, py);
  const bx = clamp(p.x - 120, 520, 1400), by = clamp(p.y - 150, 140, 700);
  return (
    <div style={{position: 'absolute', left: bx, top: by, transform: `translate(-50%, -100%) scale(${0.5 + 0.5 * k})`, transformOrigin: '30% 100%', opacity: k}}>
      <div style={{direction: 'rtl', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#10142a', whiteSpace: 'nowrap', background: '#fffdf4',
        border: `5px solid ${INK}`, borderRadius: 36, padding: '8px 42px', boxShadow: '0 10px 0 rgba(0,0,0,0.3)'}}>{text}</div>
      <svg width={80} height={60} style={{position: 'absolute', left: '62%', top: '100%', marginTop: -6}}>
        <path d="M 6 0 L 60 0 L 70 54 Z" fill="#fffdf4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={8} y={-6} width={50} height={9} fill="#fffdf4" />
      </svg>
    </div>
  );
};
const BigWord: React.FC<{t: number; at: number; text: string}> = ({t, at, text}) => {
  if (t < at) return null;
  const k = ramp(t, at, at + 0.2, eout);
  return (
    <div style={{position: 'absolute', left: 960, top: 975, transform: `translate(-50%, -50%) scale(${1.4 - 0.4 * k})`, opacity: k, direction: 'rtl',
      fontFamily: FONT, fontWeight: 900, fontSize: 118, color: GOLD, whiteSpace: 'nowrap', textShadow: '0 0 30px rgba(0,0,0,0.9)',
      WebkitTextStroke: '5px #10142a', paintOrder: 'stroke'}}>{text}</div>
  );
};

export const SHOT_LIST = SHOTS.map((s, i) => ({id: s.id, at: +s.at.toFixed(2), end: +(SHOTS[i + 1]?.at ?? BLACK).toFixed(2), move: s.move, target: s.target, line: s.line}));

export const AlgiersV2: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t >= BLACK) return <AbsoluteFill style={{background: '#000'}}><Audio src={staticFile('algiers-v2/mix.wav')} /></AbsoluteFill>;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].at) i = k;
  const sh = SHOTS[i];
  const ts = sh.slow !== undefined ? sh.slow + (t - sh.slow) * 0.3 : t; // speed ramp: the characters slow down, the camera does not
  const cam = float(sh.cam(t), t);
  const whip = sh.whip && t >= sh.whip[0] && t < sh.whip[1] ? Math.sin(Math.PI * (t - sh.whip[0]) / (sh.whip[1] - sh.whip[0])) : 0;
  const beat = cues.heartbeat_start && t > W(cues.heartbeat_start[0]) ? 0 : 0;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <style>{CAIRO_CSS}</style>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <SceneDefs />
        <defs>
          <filter id="whipH" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="26 0" /></filter>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.5 + beat} /></radialGradient>
        </defs>
        <g filter={whip > 0.2 ? 'url(#whipH)' : undefined}>{sh.scene(ts, cam)}</g>
        <rect width={1920} height={1080} fill="url(#vig)" />
      </svg>
      {sh.ui?.(t, cam)}
      <Audio src={staticFile('algiers-v2/mix.wav')} />
    </AbsoluteFill>
  );
};
