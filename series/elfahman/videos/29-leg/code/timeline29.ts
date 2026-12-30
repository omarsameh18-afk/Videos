// #29: every time and camera value as pure functions of t, from the REAL word times of the voice take ({w, s, e, line}, leg.words.json).
import {clamp, lerp, seg} from '../../../../../src/elfahman/lib/anim';
import {Cam, CamKey, camAt} from '../../../../../src/elfahman/lib/camera';
import WORDS from './leg.words.json';
export const LINES = [
  'رجلك اللي بتهزها دي… بتشغل قلبك التاني!',
  'ولو ما حركتهاش بالساعات… القلب ده بينام، ورجلك ممكن تورم!',
  'أصل قلبك اللي في صدرك بينزل الدم لرجلك بسهولة.',
  'بس عشان يطلع تاني… محتاج حاجة تزقه من تحت.',
  'والحاجة دي… سمّانة رجلك! هو ده قلبك التاني.',
  'كل ما ترفع كعبك، السمّانة بتعصر عروقك، فالدم بيطلع لفوق.',
  'وبوابة صغيرة بتقفل وراه… فما يعرفش ينزل تاني!',
  'بس لو ما اتحركتش، الدم بيتجمع تحت… وممكن تلاقي الجزمة ضاقت عليك!',
  'وفي علماء جربوها. قعدوا ناس تلات ساعات، يهزوا رجل كل شوية، والتانية ممنوع تتحرك.',
  'نفس البني آدم… ونفس الكرسي.',
  'الرجل اللي ما اتحركتش ورمت شوية.',
  'واللي كانوا بيهزوها… فضلت زي ما هي تقريبا!',
  'فلما اللي جنبك يقولك: بطّل تهز رجلك، إنت وترتيني… إوعى تبطّل! عشان…'];
export type Word = {w: string; s: number; e: number; line: number};
export const words: Word[] = WORDS as Word[]; // the aligned words of the voice take (leg.words.json)
export const END = Math.round((words[words.length - 1].e + 0.15) * 60) / 60;
// start of the n-th word of a line (1-based line, 0-based word)
export const at = (line: number, n = 0) => words.filter((x) => x.line === line - 1)[n].s;
export const lineEnd = (line: number) => words.filter((x) => x.line === line - 1).slice(-1)[0].e;
export const SS = (u: number) => u * u * u * (u * (6 * u - 15) + 10), E = (t: number, a: number, b: number) => SS(seg(t, a, b));
const cut = (l: number, n = 0) => at(l, n) - 0.03;
export const T = {hookOut: lineEnd(1) + 0.15, in0: lineEnd(1) + 0.1, in1: lineEnd(1) + 1.5, sleep: at(2, 4), puff: at(2, 7), c3: cut(3), c4: cut(4), calf: at(5, 2), heart: at(5, 4), c5b: cut(5, 2), c6: cut(6), c6b: cut(6, 4), lift: at(6, 2), sq: at(6, 5), jump: at(6, 8), c7: cut(7), shut: at(7, 2), c8: cut(8), pool: at(8, 4), tight: at(8, 10), c9: cut(9), hrs: at(9, 5), legs: at(9, 7), c10: cut(10), c11: cut(11), c12: cut(12), c13: cut(13), out0: at(13, 0) + 0.05, out1: at(13, 0) + 1.5};
export const CAM0: Cam = {x: 520, y: 860, z: 180}, INSIDE: Cam = {x: 520, y: 561, z: 556};
const KEYS: CamKey[] = [[T.in0, T.in1, INSIDE], [T.out0, T.out1, CAM0]];
// the restless leg: heel up at 0 and at END, so the loop closes
export const F = 6 * Math.round(END * 3.1 / 6) / END; // a multiple of 6 bounces, so the leg, the rings and the cells all close the loop
 export const down = (t: number) => 0.5 - 0.5 * Math.cos(2 * Math.PI * F * t);
export const camera = (t: number): Cam => { const c = camAt(t, CAM0, KEYS, SS), k = 1 - seg(c.z, 250, 500), hit = Math.pow(down(t), 6); return {x: c.x, y: c.y - 3.2 * hit * k * seg(t, 0, 0.2) , z: c.z}; };
export const duck = (t: number) => 460 * (E(t, T.in0, T.in0 + 0.85) - E(t, T.out0 + 0.1, T.out1));
export type Scene = 'leg' | 'body' | 'cutaway' | 'shoe' | 'chair' | 'ankles';
export const SCENES: [number, Scene][] = [[-1, 'leg'], [T.c3, 'body'], [T.c5b, 'leg'], [T.c6b, 'cutaway'], [T.c8, 'shoe'], [T.c9, 'chair'], [T.c11, 'ankles'], [T.c13, 'leg']];
export const scene = (t: number): Scene => { let s: Scene = 'leg'; for (const [a, n] of SCENES) if (t >= a) s = n; return s; };
export {clamp, lerp, seg};
// frame 0: the WHOLE leg sits above the hook text, its trousers touch the board's right edge and its knee the top edge
export const V0 = {x: -0.22, y: -0.293, zoom: 0.585};
