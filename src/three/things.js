// 台面上的物件：线轴、线架、钉线板、软尺、吊牌、挂杆、针、线。单位：厘米。
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { windingTexture, twistTexture, woodTexture, linenTexture, kraftTexture } from './tex.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
let M = null;
export function mats() {
  if (M) return M;
  const wind = windingTexture(); wind.repeat.set(1, 0.55);
  const twist = twistTexture();
  const maple = woodTexture(3, [228, 206, 168]);
  const walnut = woodTexture(8, [118, 84, 58]);
  const linen = linenTexture(); linen.repeat.set(5, 5);
  const kraft = kraftTexture(); kraft.repeat.set(0.16, 0.16);
  M = {
    wind, twist,
    maple: new THREE.MeshStandardMaterial({ map: maple, roughness: 0.58, bumpMap: maple, bumpScale: 0.4 }),
    walnut: new THREE.MeshStandardMaterial({ map: walnut, roughness: 0.5, bumpMap: walnut, bumpScale: 0.5 }),
    hole: new THREE.MeshStandardMaterial({ color: 0x2A2119, roughness: 1, side: THREE.BackSide }),
    brass: new THREE.MeshStandardMaterial({ color: 0xC9A45E, metalness: 1, roughness: 0.3 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xDADDE0, metalness: 1, roughness: 0.16 }),
    linen: new THREE.MeshStandardMaterial({ map: linen, roughness: 0.96, bumpMap: linen, bumpScale: 0.8 }),
    cork: new THREE.MeshStandardMaterial({ color: 0xB89270, roughness: 0.95 }),
    kraft: new THREE.MeshStandardMaterial({ map: kraft, roughness: 0.93, bumpMap: kraft, bumpScale: 0.3 }),
    threadCache: new Map(),
    tubeCache: new Map(),
  };
  return M;
}
function enableShadow(o, cast = true, recv = true) { o.traverse((m) => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = recv; } }); return o; }

// 缠线的材质：线色 × 线圈纹理，带一点绒面的光泽
export function windMat(hex) {
  const m = mats();
  if (!m.threadCache.has(hex)) {
    const c = new THREE.Color(hex);
    const sheen = c.clone().lerp(new THREE.Color(0xffffff), 0.45);
    m.threadCache.set(hex, new THREE.MeshPhysicalMaterial({ color: c, map: m.wind, bumpMap: m.wind, bumpScale: 1.6, roughness: 0.58, sheen: 0.9, sheenRoughness: 0.32, sheenColor: sheen }));
  }
  return m.threadCache.get(hex);
}
export function tubeMat(hex) {
  const m = mats();
  if (!m.tubeCache.has(hex)) m.tubeCache.set(hex, new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.66, bumpMap: m.twist, bumpScale: 0.6 }));
  return m.tubeCache.get(hex);
}

// —— 线轴 ——
const SPOOL_H = 4.0, FLANGE_R = 1.46;
let spoolGeo = null;
function spoolGeometries() {
  if (spoolGeo) return spoolGeo;
  const w = [[0.34, 0], [1.3, 0], [1.41, 0.04], [1.46, 0.13], [1.46, 0.34], [1.42, 0.42], [1.32, 0.46], [0.82, 0.48], [0.77, 0.53],
    [0.77, 3.47], [0.82, 3.52], [1.32, 3.54], [1.42, 3.58], [1.46, 3.66], [1.46, 3.87], [1.41, 3.96], [1.3, 4.0], [0.34, 4.0]].map(([x, y]) => new THREE.Vector2(x, y));
  const wood = new THREE.LatheGeometry(w, 72);
  const tp = [new THREE.Vector2(0.78, 0.5), new THREE.Vector2(1.16, 0.5)];
  for (let i = 0; i <= 24; i++) { const k = i / 24; tp.push(new THREE.Vector2(1.2 + 0.035 * Math.sin(Math.PI * k), 0.53 + 2.94 * k)); }
  tp.push(new THREE.Vector2(1.16, 3.5), new THREE.Vector2(0.78, 3.5));
  const thread = new THREE.LatheGeometry(tp, 72);
  const hole = new THREE.CylinderGeometry(0.34, 0.34, 4.0, 20, 1, true); hole.translate(0, 2, 0);
  spoolGeo = { wood, thread, hole };
  return spoolGeo;
}
export function makeSpool(hex) {
  const m = mats(), g = spoolGeometries();
  const grp = new THREE.Group();
  const body = new THREE.Group(); // 转动用
  body.add(new THREE.Mesh(g.wood, m.maple), new THREE.Mesh(g.thread, windMat(hex)), new THREE.Mesh(g.hole, m.hole));
  // 线头：从线面上沿垂下来，搭过下法兰
  const a = 0.6;
  const tail = new THREE.CatmullRomCurve3([V(1.21 * Math.cos(a), 3.1, 1.21 * Math.sin(a)), V(1.26 * Math.cos(a + 0.12), 2.2, 1.26 * Math.sin(a + 0.12)), V(1.49 * Math.cos(a + 0.2), 0.3, 1.49 * Math.sin(a + 0.2)), V(1.62 * Math.cos(a + 0.24), 0.04, 1.62 * Math.sin(a + 0.24)), V(2.1 * Math.cos(a + 0.4), 0.04, 2.1 * Math.sin(a + 0.4))]);
  body.add(new THREE.Mesh(new THREE.TubeGeometry(tail, 40, 0.028, 5), tubeMat(hex)));
  grp.add(body);
  grp.userData.body = body;
  return enableShadow(grp);
}
export { SPOOL_H, FLANGE_R };

// 接触阴影：一张贴地的径向渐变
export function makeBlob(tex, size, opacity = 0.42) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, color: 0x2E241B, transparent: true, opacity, depthWrite: false, toneMapped: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.015;
  mesh.renderOrder = -1;
  mesh.userData.baseOpacity = opacity;
  // 贴图里存的是黑色 alpha：用 alphaMap 的思路，把亮度当透明度
  mesh.material.alphaMap = tex; mesh.material.map = null;
  return mesh;
}

// —— 线架：胡桃木底板加立钉 ——
export function makeRack(w, d) {
  const m = mats();
  const g = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(w, 1.6, d, 3, 0.35), m.walnut);
  base.position.y = 0.8;
  g.add(base);
  return enableShadow(g);
}
export function makePeg() {
  const m = mats();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 5.2, 16), m.walnut);
  p.position.y = 2.6;
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), m.walnut);
  top.position.y = 5.2;
  const g = new THREE.Group(); g.add(p, top);
  return enableShadow(g);
}

// —— 线：沿点列的细管 ——
export function makeThread(points, hex, radius = 0.06, segs, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  const n = segs || Math.max(16, Math.round(curve.getLength() * 6));
  const geo = new THREE.TubeGeometry(curve, n, radius, 6, closed);
  const mesh = new THREE.Mesh(geo, tubeMat(hex));
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.userData.curve = curve;
  return mesh;
}
export function setThreadPoints(mesh, points, radius, segs, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  const n = segs || Math.max(16, Math.round(curve.getLength() * 6));
  mesh.geometry.dispose();
  mesh.geometry = new THREE.TubeGeometry(curve, n, radius, 6, closed);
  mesh.userData.curve = curve;
}

// —— 线结 ——
let knotGeo = null;
export function makeKnot(hex) {
  knotGeo = knotGeo || new THREE.TorusKnotGeometry(0.15, 0.065, 48, 8, 2, 3);
  const k = new THREE.Mesh(knotGeo, tubeMat(hex));
  k.castShadow = true;
  return k;
}

// —— 吊牌：牛皮纸，一头切角，打孔，黄铜鸡眼 ——
export function makeTag(w, h, { clip = 0.9, holeR = 0.32, holeOff = 1.0, depth = 0.04, left = false } = {}) {
  const m = mats();
  const s = new THREE.Shape();
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
  let hx = 0, hy = y1 - holeOff;
  if (left) {
    s.moveTo(x0 + clip, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0 + clip, y1); s.lineTo(x0, y1 - clip); s.lineTo(x0, y0 + clip); s.lineTo(x0 + clip, y0);
    hx = x0 + holeOff; hy = 0;
  } else {
    s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1 - clip); s.lineTo(x1 - clip, y1); s.lineTo(x0 + clip, y1); s.lineTo(x0, y1 - clip); s.lineTo(x0, y0);
  }
  const hole = new THREE.Path(); hole.absarc(hx, hy, holeR, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 });
  const tag = new THREE.Mesh(geo, m.kraft);
  const eye = new THREE.Mesh(new THREE.TorusGeometry(holeR + 0.07, 0.07, 10, 28), m.brass);
  eye.position.set(hx, hy, depth);
  eye.scale.z = 0.5;
  const g = new THREE.Group(); g.add(tag, eye);
  g.userData = { w, h, depth, hole: V(hx, hy, depth / 2), holeR };
  return enableShadow(g);
}
// 吊牌正面上一块矩形区域的四个角（局部坐标 → 世界坐标）
export function tagQuad(tag, x0, y0, x1, y1) {
  const z = tag.userData.depth + 0.002;
  tag.updateMatrixWorld(true);
  return [V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z)].map((p) => p.applyMatrix4(tag.matrixWorld));
}

// —— 钉线板：软木圆板蒙亚麻，外加一道木绷圈 ——
export function makeBoard(R) {
  const m = mats();
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1.3, 128), [m.cork, m.linen, m.cork]);
  disc.position.y = 0.65;
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(R + 0.05, 0.42, 16, 160), m.maple);
  hoop.rotation.x = Math.PI / 2; hoop.position.y = 1.15;
  hoop.scale.z = 1.4;
  const clasp = new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.1, 0.9, 2, 0.18), m.brass);
  clasp.position.set(Math.cos(-2.2) * (R + 0.6), 1.1, Math.sin(-2.2) * (R + 0.6));
  clasp.rotation.y = 2.2 + Math.PI / 2;
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.6, 16), m.brass);
  screw.position.copy(clasp.position); screw.rotation.copy(clasp.rotation); screw.rotateZ(Math.PI / 2);
  g.add(disc, hoop, clasp, screw);
  return enableShadow(g);
}

// 大头针（实例化）：针杆 + 黄铜针头
export function makePins(list) {
  const m = mats();
  const shaft = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.032, 0.032, 1.5, 8), m.steel, list.length);
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.21, 18, 12), m.brass, list.length);
  const o = new THREE.Object3D();
  list.forEach((p, i) => {
    o.position.set(p.x, p.y + 0.6, p.z); o.rotation.set(p.tx || 0, 0, p.tz || 0); o.updateMatrix();
    shaft.setMatrixAt(i, o.matrix);
    o.position.set(p.x + Math.sin(p.tz || 0) * -1.35, p.y + 1.35, p.z + Math.sin(p.tx || 0) * 1.35); o.updateMatrix();
    head.setMatrixAt(i, o.matrix);
  });
  for (const x of [shaft, head]) { x.castShadow = true; x.receiveShadow = true; }
  const g = new THREE.Group(); g.add(shaft, head);
  return g;
}

// 平针缝的辐条（实例化胶囊），可以逐针换色
export function makeStitches(list, radius = 0.065) {
  const geo = new THREE.CapsuleGeometry(radius, 0.34, 3, 6);
  geo.rotateZ(Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  const inst = new THREE.InstancedMesh(geo, mat, list.length);
  const o = new THREE.Object3D();
  list.forEach((s, i) => {
    o.position.copy(s.p); o.rotation.set(0, -s.a, 0); o.scale.setScalar(1); o.updateMatrix();
    inst.setMatrixAt(i, o.matrix);
    inst.setColorAt(i, new THREE.Color(0x8F887D));
  });
  inst.castShadow = true; inst.receiveShadow = true;
  return inst;
}

// —— 挂杆：两根木立柱、圆底座、黄铜横杆 ——
export function makeRail(x0, x1, y, z) {
  const m = mats();
  const g = new THREE.Group();
  for (const x of [x0, x1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, y + 0.6, 24), m.maple);
    post.position.set(x, (y + 0.6) / 2, z);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.8, 48), m.walnut);
    foot.position.set(x, 0.4, z);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), m.maple);
    cap.position.set(x, y + 0.75, z);
    g.add(post, foot, cap);
  }
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, x1 - x0 + 1.4, 24), m.brass);
  rod.rotation.z = Math.PI / 2; rod.position.set((x0 + x1) / 2, y, z);
  g.add(rod);
  return enableShadow(g);
}

// —— 缝衣针（粗的那种，针鼻是一道长环） ——
export function makeNeedle(len = 11) {
  const m = mats();
  const pts = [];
  for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push(new THREE.Vector2(0.15 * Math.pow(k, 0.55), k * 2.6)); }
  pts.push(new THREE.Vector2(0.15, len - 1.9), new THREE.Vector2(0.12, len - 1.75));
  const shaft = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), m.steel);
  const eye = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.1, 14, 56), m.steel);
  eye.scale.set(0.46, 1.75, 0.8);
  eye.position.y = len - 1.02;
  const g = new THREE.Group(); g.add(shaft, eye);
  g.userData.eyeLocal = V(0, len - 1.02, 0);
  return enableShadow(g);
}

export function blobAt(tex, size, opacity, x, z) { const b = makeBlob(tex, size, opacity); b.position.set(x, 0.015, z); return b; }
