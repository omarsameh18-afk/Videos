// الفهمان long video #1, DEMO (hook + chapter 1): "عيلة سرقت 14 مليار من بنك… واتمسكت بسبب 32 بقرة".
// 1920x1080, 30 fps. One camera action per spoken clause (elfahman-camera-motion); every cut sits on a real word onset.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {CAIRO_CSS} from '../../remotion/cairoFont';
import {Cam, camLerp, camTransform, eio, eout, ramp} from '../../remotion/lib/core';
import {Fahman, Pose} from '../../remotion/lib/Fahman';
import {Counter, EndCard, Label, RED} from '../../remotion/lib/ui';
import timing from './words.json';
import env from './env.json';
import {
  AerialScene, ApproachScene, BAGS, BagsScene, BankFrontScene, CalendarScene, COW, CowScene, FRIEND_POS, GUARD_POS, LINEUP, LineupScene,
  PIN, PoliceScene, ROOM_FAMILY, RoomScene, SIGN, StreetScene, TableScene, VAULT, VaultScene, WalkScene,
} from './scenes';

export const FPS = 30;
export const DURATION = timing.duration;
const words = timing.words as {i: number; text: string; start: number; end: number}[];
const W = (i: number) => words[i].start;
const E = (i: number) => words[i].end;
const CUT = (i: number) => W(i) - 0.04; // cut a hair before the onset so the move starts on the first word

type Move = 'hold' | 'push' | 'punch' | 'pull' | 'pan' | 'tilt' | 'crash';
type Shot = {
  at: number; line: string; target: string; move: Move;
  scene: (t: number, lt: number) => React.ReactNode;
  cam: (t: number, lt: number, len: number) => Cam;
  ui?: (t: number, lt: number) => React.ReactNode;
  fahman?: {pose: Pose; x?: number; h?: number; talk?: boolean};
};

// move between two framings across the clause (lands before the clause's last word)
const mv = (a: Cam, b: Cam, t0: number, t1: number, ease = eio) => (t: number) => camLerp(a, b, ramp(t, t0, t1, ease));
const still = (c: Cam) => () => c;

const C0: Cam = {s: 1, x: 960, y: 540};
const famLit = [W(9), W(10), W(11), W(11) + 0.25, W(12), W(13)];
const roomIn = [-1, W(101), W(102), W(102) + 0.2, W(103), W(104)];
const endFreeze = E(143) - 0.15;

// friend walking in (shot 16): from off-screen right to his chair, then he sits
const friendWalk = (t: number) => {
  const a = W(64), b = W(69) + 0.2;
  const k = ramp(t, a, b, (x) => x);
  if (t < b) return {x: 2150 + (FRIEND_POS.x - 2150) * k, pose: 'walk' as const, phase: (t - a) * 1.6, dir: -1 as const};
  return {x: FRIEND_POS.x, pose: 'sit' as const, dir: -1 as const};
};

const SHOTS: Shot[] = [
  // ---------------- HOOK
  {at: 0, line: 'أبريل سنةْ ألفين.', target: 'central Algiers at night', move: 'hold',
    scene: (t) => <AerialScene t={t} pinAt={W(3)} />, cam: still({s: 1.02, x: 980, y: 470}),
    ui: (t) => <Label text="الجزائر العاصمة • 2000" t={t} at={0.15} x={1800} y={120} size={54} />},
  {at: CUT(3), line: 'في قلبِ الجزايِر العاصمة.', target: 'red pin on the bank', move: 'push',
    scene: (t) => <AerialScene t={t} pinAt={W(3)} />, cam: mv({s: 1.02, x: 980, y: 470}, {s: 1.75, x: PIN.x, y: PIN.y - 60}, W(3) + 0.3, E(6) - 0.2),
    ui: (t) => <Label text="الجزائر العاصمة • 2000" t={t} at={-1} x={1800} y={120} size={54} />},
  {at: CUT(7), line: 'عيلة كاملة:', target: 'the six family silhouettes', move: 'pull',
    scene: (t) => <LineupScene t={t} litAt={famLit} />, cam: mv({s: 1.3, x: 1000, y: 560}, {s: 1.0, x: 980, y: 540}, W(7), E(8) - 0.1),
    fahman: {pose: 'explain', x: 20, h: 520}},
  {at: CUT(9), line: 'أب، وأم، وتلات بنات، وجوزْ بنت.', target: 'each member as named (right to left)', move: 'pan',
    scene: (t) => <LineupScene t={t} litAt={famLit} />, cam: mv({s: 1.25, x: 1320, y: 600}, {s: 1.25, x: 760, y: 600}, W(9), E(14) - 0.2),
    fahman: {pose: 'explain', x: 20, h: 520}},
  {at: CUT(15), line: 'سَرَقوا بَنْك…', target: 'the vault door', move: 'punch',
    scene: (t) => <VaultScene t={t} />, cam: still({s: 1.9, x: VAULT.x, y: VAULT.y})},
  {at: CUT(17), line: 'أربعة منهم دخلوا ومعاهم أربع شُنَط فاضية،', target: 'four empty bags', move: 'push',
    scene: (t) => <BagsScene t={t} fullAt={W(24)} />, cam: mv({s: 1.0, x: 1000, y: 620}, {s: 1.35, x: 1000, y: 800}, W(17), E(23) - 0.2),
    ui: (t) => <Label text="4 شنط فاضية" t={t} at={W(21)} x={1800} y={130} />},
  {at: CUT(24), line: 'وخرجوا بأربعتاشر مليار سنتيم.', target: 'the bags full + the counter', move: 'pull',
    scene: (t) => <BagsScene t={t} fullAt={W(24)} />, cam: mv({s: 1.35, x: 1000, y: 800}, {s: 1.0, x: 1000, y: 620}, W(24), E(27) - 0.3),
    ui: (t) => <Counter t={t} a={W(25)} b={E(26)} to={14000000000} unit="سنتيم" x={1060} y={250} size={130} />,
    fahman: {pose: 'shocked', x: 10, h: 540, talk: false}},
  {at: CUT(28), line: 'والبوليس كان متأكد', target: 'the police officer', move: 'pan',
    scene: (t) => <PoliceScene t={t} />, cam: mv({s: 1.3, x: 1330, y: 560}, {s: 1.3, x: 1080, y: 560}, W(28), E(31))},
  {at: CUT(32), line: 'إن الحرامي حدّ تاني خالص.', target: 'the blurred "?" suspect', move: 'punch',
    scene: (t) => <PoliceScene t={t} />, cam: still({s: 1.6, x: 660, y: 500}),
    ui: (t) => <Label text="مشتبه فيه غلط" t={t} at={W(34)} x={1800} y={130} bar={RED} />},
  {at: CUT(36), line: 'بس العيلة دي غِلْطِت غلطة واحدة…', target: 'the family (reversal)', move: 'crash',
    scene: (t) => <LineupScene t={t} litAt={famLit.map(() => W(36) - 5)} tags={false} />,
    cam: mv({s: 1.0, x: 980, y: 560}, {s: 1.4, x: 990, y: 560}, W(36), W(36) + 0.23, eout),
    ui: (t) => <Label text="غلطة واحدة" t={t} at={W(40)} x={1800} y={130} size={60} color="#fff" bar={RED} />},
  {at: CUT(42), line: 'اسمها:', target: 'one cow', move: 'hold',
    scene: (t) => <CowScene t={t} />, cam: still({s: 1.7, x: COW.x + 40, y: COW.y - 40})},
  {at: CUT(43), line: 'اتنين وتلاتين بقرة.', target: 'the herd + 32', move: 'pull',
    scene: (t) => <CowScene t={t} herdAt={W(43) + 0.1} />, cam: mv({s: 1.7, x: COW.x + 40, y: COW.y - 40}, {s: 1.0, x: 960, y: 560}, W(43), E(45) - 0.3),
    ui: (t) => <Counter t={t} a={W(43)} b={W(44) + 0.3} to={32} unit="بقرة" x={960} y={200} size={190} />,
    fahman: {pose: 'shocked', x: 10, h: 500, talk: false}},
  // ---------------- CHAPTER 1
  {at: CUT(46), line: 'في شارع علي بومِنْجِل،', target: 'the street sign', move: 'push',
    scene: (t) => <StreetScene t={t} />, cam: mv({s: 1.25, x: 560, y: 520}, {s: 1.7, x: SIGN.x, y: SIGN.y + 20}, W(46), E(49) - 0.1)},
  {at: CUT(50), line: 'فيه فرع لبنك التنمية المحلية.', target: 'the bank front', move: 'pan',
    scene: (t) => <StreetScene t={t} />, cam: mv({s: 1.25, x: 560, y: 520}, {s: 1.25, x: 1950, y: 560}, W(50), E(54) - 0.2)},
  {at: CUT(55), line: 'الفرع ده عليه حارس بالليل.', target: 'the night guard', move: 'push',
    scene: (t) => <BankFrontScene t={t} guard={{pose: 'sit', tea: 0.1}} />,
    cam: mv({s: 1.0, x: 960, y: 540}, {s: 1.45, x: GUARD_POS.x + 120, y: 700}, W(55), E(59) - 0.2)},
  {at: CUT(60), line: 'راجل طيّب… وبيحب الدَّرْدَشة.', target: "the guard's friendly face + tea", move: 'punch',
    scene: (t) => <BankFrontScene t={t} guard={{pose: 'sit', tea: 0.5 + 0.5 * Math.sin((t - W(60)) * 2.2), smile: 1, look: 0.4}} />,
    cam: still({s: 2.4, x: GUARD_POS.x + 30, y: 680})},
  {at: CUT(64), line: 'وكان ليه صاحب بيِيجي يسهر معاه:', target: 'the friend arriving', move: 'pull',
    scene: (t) => <BankFrontScene t={t} guard={{pose: 'sit', tea: 0, look: 1}} friend={friendWalk(t)} />,
    cam: mv({s: 1.7, x: GUARD_POS.x + 60, y: 700}, {s: 1.0, x: 960, y: 540}, W(64), E(69) - 0.3)},
  {at: CUT(70), line: 'دَرَكي سابِق، وشغّال أمن في نفس البنك.', target: 'the friend + his label', move: 'punch',
    scene: (t) => <BankFrontScene t={t} guard={{pose: 'sit', tea: 0, look: 1}} friend={{x: FRIEND_POS.x, pose: 'sit', look: -0.3}} />,
    cam: still({s: 1.9, x: FRIEND_POS.x + 20, y: 690}),
    ui: (t) => <Label text="دركي سابق • أمن البنك" t={t} at={W(70) + 0.1} x={1800} y={130} size={54} />},
  {at: CUT(77), line: 'وفي سهرة من السهرات، الحارس قال جملة بِحُسْن نيّة…', target: 'from the night sky down to the two men', move: 'tilt',
    scene: (t) => <BankFrontScene t={t} guard={{pose: 'sit', tea: 0.3, mouth: talkMouth(t, W(81), E(85)), look: 1}} friend={{x: FRIEND_POS.x, pose: 'sit', look: -1}} />,
    cam: mv({s: 1.15, x: 900, y: -260}, {s: 1.15, x: 820, y: 620}, W(77), W(81) + 0.2)},
  {at: CUT(86), line: 'جملة هتغيّر كل حاجة:', target: 'the guard', move: 'push',
    scene: (t) => <BankFrontScene t={t} guard={{pose: 'sit', tea: 0, look: 1}} friend={{x: FRIEND_POS.x, pose: 'sit', look: -1}} />,
    cam: mv({s: 1.15, x: 820, y: 620}, {s: 1.7, x: GUARD_POS.x + 40, y: 640}, W(86), E(89) - 0.2)},
  {at: CUT(90), line: '"البنك ده جوّاه فلوس كتير."', target: "the guard's sentence (speech bubble)", move: 'hold',
    scene: (t) => <BankFrontScene t={t} guard={{pose: 'sit', tea: 0, look: 1, mouth: talkMouth(t, W(90), E(94))}} friend={{x: FRIEND_POS.x, pose: 'sit', look: -1}}
      bubble={ramp(t, W(90), W(90) + 0.25, eout)} />,
    cam: still({s: 1.35, x: 760, y: 560})},
  {at: CUT(95), line: 'الدركي ماعلّقش.', target: "the friend's eyes", move: 'punch',
    scene: (t) => <BankFrontScene t={t} guard={{pose: 'sit', tea: 0, look: 1}} friend={{x: FRIEND_POS.x, pose: 'sit', look: -1 + 2 * ramp(t, W(96), W(96) + 0.3)}} />,
    cam: still({s: 4.6, x: FRIEND_POS.x - 8, y: 940 - 285 - 8})},
  {at: CUT(97), line: 'روّح… وقعد مع عيلته.', target: 'the friend walking home', move: 'pan',
    scene: (t) => {
      const k = ramp(t, W(97), E(100), (x) => x);
      return <WalkScene t={t} fx={1500 - 2300 * k} phase={(t - W(97)) * 1.6} />;
    },
    cam: mv({s: 1.0, x: 1300, y: 540}, {s: 1.0, x: -440, y: 540}, W(97), E(100))},
  {at: CUT(101), line: 'مراته. بناته التلاتة. وجوز بنته.', target: 'wife, 3 daughters, son-in-law appearing', move: 'hold',
    scene: (t) => <RoomScene t={t} inAt={roomIn} />, cam: still({s: 1.3, x: 1040, y: 650}),
    ui: (t) => <>
      <Label text="مراته" t={t} at={W(101)} out={W(102) - 0.1} x={1800} y={130} />
      <Label text="بناته التلاتة" t={t} at={W(102)} out={W(104) - 0.1} x={1800} y={130} />
      <Label text="جوز بنته" t={t} at={W(104)} x={1800} y={130} />
    </>},
  {at: CUT(106), line: 'وبدأوا يخطّطوا.', target: 'the pencil sketch of the bank wall', move: 'punch',
    scene: (t) => <TableScene t={t} drawAt={W(106)} />, cam: still({s: 1.15, x: 960, y: 540})},
  {at: CUT(108), line: 'مش عصابة. مش محترفين.', target: 'the family around the table', move: 'pull',
    scene: (t) => <RoomScene t={t} inAt={[-1, -1, -1, -1, -1, -1]} lean={1} />,
    cam: mv({s: 1.8, x: 1080, y: 720}, {s: 1.25, x: 1000, y: 640}, W(108), E(111) - 0.2),
    ui: (t) => <>
      <Label text="مش عصابة" t={t} at={W(108)} x={1800} y={130} bar={RED} />
      <Label text="مش محترفين" t={t} at={W(110)} x={1800} y={230} bar={RED} />
    </>,
    fahman: {pose: 'thinking', x: 10, h: 500}},
  {at: CUT(112), line: 'عيلة… بتخطّط تسرق بنك.', target: 'the family', move: 'push',
    scene: (t) => <RoomScene t={t} inAt={[-1, -1, -1, -1, -1, -1]} lean={1} />,
    cam: mv({s: 1.25, x: 1000, y: 640}, {s: 1.6, x: 1080, y: 690}, W(112), E(115) - 0.2),
    ui: (t) => <Label text="عيلة" t={t} at={W(112)} x={1800} y={130} size={64} />,
    fahman: {pose: 'worried', x: 10, h: 500}},
  {at: CUT(116), line: 'واختاروا آخر الأسبوع.', target: 'the calendar flipping to the weekend', move: 'punch',
    scene: (t) => <CalendarScene t={t} at={W(116)} end={W(118) + 0.1} />, cam: still({s: 1.2, x: 960, y: 560})},
  {at: CUT(119), line: 'وفي الليلة دي… أربعة منهم جُم، ومعاهم أربع شنط فاضية.', target: 'four figures from behind with empty bags', move: 'pan',
    scene: (t) => <ApproachScene t={t} walk={ramp(t, W(119), W(129), (x) => x)} />,
    cam: mv({s: 1.15, x: 860, y: 700}, {s: 1.15, x: 1060, y: 660}, W(119), E(128) - 0.1)},
  {at: CUT(129), line: 'والحارس كان مستني صاحبه زي كل ليلة… من غير ما يعرف إن الليلة دي مختلفة.', target: 'the guard waiting by the door', move: 'push',
    scene: (t) => <BankFrontScene t={Math.min(t, endFreeze)} chairs guard={{pose: 'stand', x: 940, smile: 1, look: 1}} />,
    cam: (t) => mv({s: 1.0, x: 960, y: 560}, {s: 1.5, x: 1000, y: 640}, W(129), endFreeze)(Math.min(t, endFreeze))},
];

function talkMouth(t: number, a: number, b: number) {
  if (t < a || t > b) return 0;
  const f = Math.floor(t * FPS);
  const v = (env as number[])[f] ?? 0;
  return v > 0.55 ? 0.9 : v > 0.25 ? 0.5 : 0;
}

export const SHOT_LIST = SHOTS.map((s, i) => ({n: i + 1, at: +s.at.toFixed(2), end: +(SHOTS[i + 1]?.at ?? DURATION).toFixed(2), move: s.move, target: s.target, line: s.line}));

export const AlgiersDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].at) i = k;
  const sh = SHOTS[i];
  const end = SHOTS[i + 1]?.at ?? DURATION;
  const tf = i === SHOTS.length - 1 ? Math.min(t, endFreeze) : t; // the last shot freezes on the final word
  const lt = tf - sh.at;
  const cam = sh.cam(tf, lt, end - sh.at);
  const fz = i === SHOTS.length - 1 && t > endFreeze;
  return (
    <AbsoluteFill style={{background: '#05070f'}}>
      <style>{CAIRO_CSS}</style>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <g transform={camTransform(cam)}>{sh.scene(tf, lt)}</g>
        {/* soft vignette */}
        <defs><radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.5} /></radialGradient></defs>
        <rect width={1920} height={1080} fill="url(#vig)" />
      </svg>
      {sh.fahman && <Fahman pose={sh.fahman.pose} t={tf} env={env as number[]} frame={frame} x={sh.fahman.x ?? 20} height={sh.fahman.h ?? 520}
        enter={ramp(t, sh.at, sh.at + 0.25, eout) + (i > 0 && SHOTS[i - 1].fahman?.pose ? 1 : 0)} talk={sh.fahman.talk ?? true} />}
      {sh.ui?.(tf, lt)}
      {fz && <AbsoluteFill style={{background: `rgba(255,255,255,${0.35 * Math.max(0, 1 - (t - endFreeze) / 0.2)})`}} />}
      <EndCard t={t} at={endFreeze + 0.25} text="يتبع…" />
      <Audio src={staticFile('algiers/mix.wav')} />
    </AbsoluteFill>
  );
};
