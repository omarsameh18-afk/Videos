// All the pictures of #28 in one scene, tested positions. show(name) hides everything else. Every value must be set on every frame.
import * as T from 'three';
import {FOV, D0, card, loadPic, section, shadow, tunnel, wall} from '../../../../../src/elfahman/lib3d/pic3d';
import {makeCotton} from '../../../../../src/elfahman/lib3d/ear3d';
export const build28 = async () => {
  const f = (n: string) => loadPic(`elfahman/28/${n}.png`);
  const [ear, canal, clean, plug, push, sec, towel, pain, fall, head, doc] = await Promise.all(['ear', 'canal', 'canal_clean', 'canal_plug', 'swab_push', 'section', 'towel', 'man_pain', 'man_fall', 'man_head', 'doctor'].map(f));
  const s = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 0.002, 60), G: Record<string, T.Group> = {}, grp = (n: string, ...o: T.Object3D[]) => { const g = new T.Group(); g.add(...o); s.add(g); G[n] = g; return g; };
  s.background = new T.Color('#120604'); s.add(new T.HemisphereLight(0xffffff, 0xd8a080, 1.5)); const l = new T.DirectionalLight(0xfff4e4, 2.4); l.position.set(-1, 2, 2.5); s.add(l);
  // ear + swab. hole = the ear's opening, dir = the way the swab points out
  const E = card(ear, 1.1); E.mesh.position.y = 0.046; const hole = new T.Vector3((524 / 1024 - 0.5) * 1.1, (0.5 - 438 / 1024) * 1.1 + 0.046, 0), dir = new T.Vector3(0.62, -0.1, 0.62).normalize();
  const sw = new T.Group(), tip = makeCotton(0.029, 1.75, 8, 0, 0.42), used = makeCotton(0.029, 1.75, 8, 1.7, 0.42); for (const x of [tip, used]) x.position.z = 0.044;
  const st = new T.Mesh(new T.CylinderGeometry(0.0085, 0.0085, 1.4, 24), new T.MeshStandardMaterial({color: '#fbfaf6', roughness: 0.5, emissive: '#6b675e', emissiveIntensity: 0.5})); st.rotation.x = Math.PI / 2; st.position.z = 0.76; sw.add(tip, used, st); sw.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir);
  grp('ear', E.mesh, sw);
  const setSwab = (out: number, twist: number, dirty = false) => { sw.position.copy(hole).addScaledVector(dir, 0.012 + out); tip.rotation.z = used.rotation.z = twist; tip.visible = !dirty; used.visible = dirty; };
  const T1 = tunnel(canal, {c: [372, 520], r: [330, 560], far: 0.47, obj: {c: [356, 626], r: [205, 180], d: 2.05}}), T2 = tunnel(clean, {c: [378, 590], r: [330, 540], far: 0.4}), T3 = tunnel(plug, {c: [365, 612], r: [330, 540], far: 0.55, obj: {c: [365, 612], r: [205, 218], d: 2.35, bulge: -0.12, soft: [0.85, 1.1]}}), T4 = tunnel(push, {c: [461, 270], r: [430, 620], far: 0.42, obj: {c: [370, 640], r: [330, 420], d: 1.5, bulge: 0.35, soft: [0.45, 1.25]}});
  grp('canal', T1.mesh); grp('clean', T2.mesh); grp('plug', T3.mesh); grp('push', T4.mesh);
  const S = section(sec); grp('section', S.mesh);
  const TW = card(towel, 1.62); TW.mesh.position.set(0, -0.18, 0); grp('towel', TW.mesh);
  const man = (n: string, m: T.Texture, h: number, x: number, y: number, c1: string, c2: string) => { const w = wall(c1, c2); w.position.z = -0.35; const sh = shadow(1.0, 1.1, 0.4); sh.position.set(x + 0.05, y + 0.28, -0.12); const c = card(m, h); c.mesh.position.set(x, y, 0); grp(n, w, sh, c.mesh); return c; };
  const P = man('pain', pain, 1.55, 0, -0.33, '#f4e2c8', '#c79a72'), H = man('head', head, 1.55, 0, -0.33, '#cfd6e6', '#6f7b9c'), D = man('doctor', doc, 1.6, 0, -0.26, '#e6f3f4', '#8fbcc4');
  const fw = wall('#f1dfc4', '#b98d66', '#8a5f42'); fw.position.z = -0.35; const F = card(fall, 0.74), fp = new T.Group(), fs = shadow(0.62, 0.07, 0.55); F.mesh.position.y = 0.355; fp.add(F.mesh); fp.position.set(0.2, -0.33, 0); fs.position.set(0.18, -0.33, -0.02); grp('fall', fw, fs, fp);
  return {scene: s, camera: cam, hole, setSwab, E, T1, T2, T3, T4, S, P, H, D, fp, fs,
    // the fall: u 0 = standing, 1 = on the floor (serious, he lies above الفهمان's head); shake = tiny tremble in radians
    setFall: (u: number, shake = 0) => { fp.rotation.z = -0.04 + 1.5 * u + shake; fp.position.set(0.2 + 0.19 * u, -0.33 + 0.13 * u, 0); fs.position.set(fp.position.x - 0.02 - 0.32 * u, -0.33 + 0.06 * u, -0.02); fs.scale.set(1 + 0.5 * u, 1 + 0.6 * u, 1); },
    show: (n: string) => { for (const k in G) G[k].visible = k === n; },
    home: (x = 0, y = 0, zoom = 1) => { cam.position.set(x, y, D0 / zoom); cam.rotation.set(0, 0, 0); }};
};
export type Kit28 = Awaited<ReturnType<typeof build28>>;
