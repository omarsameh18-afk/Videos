// #29: every time and camera value as pure functions of t. The preview uses ESTIMATED word times (LINES at 2.45 words/s).
// For the real video replace `words` with the aligned words of the voice take ({w, s, e, line}); everything below follows them.
import {clamp, lerp, seg} from '../../../../../src/elfahman/lib/anim';
import {Cam, CamKey, camAt} from '../../../../../src/elfahman/lib/camera';
export const LINES = [
  'رجلك اللي بتتهز دي… بتشغل قلبك التاني!',
  'ولو فضلت ساكتة بالساعات… القلب ده بينام، ورجلك ممكن تورم!',
  'أصل قلبك اللي في صدرك بينزل الدم لرجلك بسهولة.',
  'بس وهو طالع… محتاج حد يزقه من تحت.',
  'واللي بيزقه… سمانة رجلك! هو ده قلبك التاني.',
  'كل ما كعبك يترفع، السمانة بتعصر عروقك، فالدم ينط لفوق.',
  'ووراه بوابة بتقفل… فما يعرفش يرجع!',
  'بس وهي ساكتة، الدم بيركن تحت… وجزمتك ممكن تضيق عليك!',
  'وفي علماء جربوها. قعدوا ناس تلات ساعات، رجل بتتهز كل شوية، والتانية ممنوع تتحرك.',
  'نفس البني آدم… ونفس الكرسي.',
  'الرجل الساكتة ورمت شوية.',
  'أما اللي كانت بتتهز… زي ما هي تقريبا!',
  'فلما اللي جنبك يقولك: بطّل هز، وترتني… إوعى توقفها! عشان…'];
export type Word = {w: string; s: number; e: number; line: number};
export const words: Word[] = (() => { let t = 0; const o: Word[] = []; LINES.forEach((l, line) => { l.split(' ').forEach((w) => { const d = 0.24 + 0.034 * w.length; o.push({w, s: t, e: t + d, line}); t += d + (/[…]$/.test(w) ? 0.28 : /[،:]$/.test(w) ? 0.18 : 0); }); t += line === LINES.length - 1 ? 0.15 : 0.38; }); return o; })();
export const END = Math.round((words[words.length - 1].e + 0.15) * 60) / 60;
// start of the n-th word of a line (1-based line, 0-based word)
export const at = (line: number, n = 0) => words.filter((x) => x.line === line - 1)[n].s;
export const lineEnd = (line: number) => words.filter((x) => x.line === line - 1).slice(-1)[0].e;
export const SS = (u: number) => u * u * u * (u * (6 * u - 15) + 10), E = (t: number, a: number, b: number) => SS(seg(t, a, b));
const cut = (l: number, n = 0) => at(l, n) - 0.03;
export const T = {hookOut: lineEnd(1) + 0.15, in0: lineEnd(1) + 0.1, in1: lineEnd(1) + 1.15, sleep: at(2, 4), puff: at(2, 7), c3: cut(3), c4: cut(4), calf: at(5, 2), heart: at(5, 4), c5b: cut(5, 2), c6: cut(6), lift: at(6, 3), sq: at(6, 5), jump: at(6, 8), c7: cut(7), shut: at(7, 2), c8: cut(8), pool: at(8, 3), tight: at(8, 8), c9: cut(9), hrs: at(9, 5), legs: at(9, 7), c10: cut(10), c11: cut(11), c12: cut(12), c13: cut(13), out0: at(13, 0) + 0.05, out1: at(13, 0) + 1.05};
export const CAM0: Cam = {x: 520, y: 860, z: 180}, INSIDE: Cam = {x: 520, y: 561, z: 556};
const KEYS: CamKey[] = [[T.in0, T.in1, INSIDE], [T.out0, T.out1, CAM0]];
// the restless leg: heel up at 0 and at END, so the loop closes
export const F = 6 * Math.round(END * 3.1 / 6) / END; // a multiple of 6 bounces, so the leg, the rings and the cells all close the loop
 export const down = (t: number) => 0.5 - 0.5 * Math.cos(2 * Math.PI * F * t);
export const camera = (t: number): Cam => { const c = camAt(t, CAM0, KEYS, SS), k = 1 - seg(c.z, 250, 500), hit = Math.pow(down(t), 6); return {x: c.x, y: c.y - 3.2 * hit * k * seg(t, 0, 0.2) , z: c.z}; };
export const duck = (t: number) => 460 * (E(t, T.in0, T.in0 + 0.55) - E(t, T.out0 + 0.1, T.out1));
export type Scene = 'leg' | 'body' | 'cutaway' | 'shoe' | 'chair' | 'ankles';
export const SCENES: [number, Scene][] = [[-1, 'leg'], [T.c3, 'body'], [T.c4, 'cutaway'], [T.c5b, 'leg'], [T.c6, 'cutaway'], [T.c8, 'shoe'], [T.c9, 'chair'], [T.c11, 'ankles'], [T.c13, 'leg']];
export const scene = (t: number): Scene => { let s: Scene = 'leg'; for (const [a, n] of SCENES) if (t >= a) s = n; return s; };
export {clamp, lerp, seg};
// frame 0: the WHOLE leg sits above the hook text, its trousers touch the board's right edge and its knee the top edge
export const V0 = {x: -0.22, y: -0.293, zoom: 0.585};
