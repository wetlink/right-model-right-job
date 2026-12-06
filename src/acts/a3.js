// 第 3 幕 · 来龙去脉：一条软尺当时间轴，13 根线顺着它走，在发布的年月打结。
import * as THREE from 'three';
import { ORIGINS, VENDORS, PANORAMA } from '../data.js';
import { h, logo } from '../ui/dom.js';
import { section, runningKicker, headline, vendor } from './common.js';
import { makeThread, setThreadPoints, makeKnot, tubeMat, mats } from '../three/things.js';
import { tapeTexture } from '../three/tex.js';

export const POSE3 = { target: [165, 0, 0], dist: 84, elev: 66, azim: 0, fov: 24 };
const X0 = 330, X1 = 1300, TAPE_Y = 500;
const R_N = 0.075, R_S = 0.13;

export function act3({ world, stage, pins }) {
  const el = section(3);
  el.append(runningKicker(3), headline(ORIGINS.headline));
  const pinLayer = h('div', { class: 'pins' });
  const panel = h('div', { class: 'panel', 'data-block': 'panel' });
  el.append(pinLayer, panel);
  stage.append(el);

  const months = (ORIGINS.to - ORIGINS.from + 1) * 12;
  const mx = (m) => X0 + (m / months) * (X1 - X0);
  const ymToM = (ym) => { const [y, m] = ym.split('-').map(Number); return (y - ORIGINS.from) * 12 + (m - 1) + 0.5; };

  // 软尺
  const a = world.onTable(POSE3, X0, TAPE_Y, 0.03), b = world.onTable(POSE3, X1, TAPE_Y, 0.03);
  const top = world.onTable(POSE3, (X0 + X1) / 2, TAPE_Y - 34, 0.03), bot = world.onTable(POSE3, (X0 + X1) / 2, TAPE_Y + 34, 0.03);
  const tw = bot.z - top.z, tl = b.x - a.x;
  const tape = new THREE.Mesh(new THREE.PlaneGeometry(tl, tw, 60, 1), new THREE.MeshStandardMaterial({ map: tapeTexture(months), roughness: 0.72 }));
  tape.rotation.x = -Math.PI / 2;
  tape.position.set((a.x + b.x) / 2, 0.03, (top.z + bot.z) / 2);
  tape.receiveShadow = true;
  world.scene.add(tape);
  const capGeo = new THREE.BoxGeometry(0.42, 0.09, tw + 0.06);
  for (const [x] of [[a.x - 0.21], [b.x + 0.21]]) {
    const cap = new THREE.Mesh(capGeo, mats().brass);
    cap.position.set(x, 0.07, tape.position.z); cap.castShadow = cap.receiveShadow = true;
    world.scene.add(cap);
  }
  // 年份（叠印在软尺上）
  for (let y = ORIGINS.from; y <= ORIGINS.to; y++) {
    const m = (y - ORIGINS.from) * 12;
    const p = world.onTable(POSE3, mx(m) + 9, TAPE_Y + 6, 0.03);
    const lab = h('div', { class: 'year', 'data-block': 'year' }, String(y));
    pinLayer.append(lab);
    pins.point(lab, () => p, 3);
  }

  // 13 根线：海外 4 根在上，中国 9 根在下
  const over = VENDORS.filter((v) => v.group === 'overseas'), cn = VENDORS.filter((v) => v.group !== 'overseas');
  const rowY = new Map();
  over.forEach((v, i) => rowY.set(v.id, 300 + i * 44));
  cn.forEach((v, i) => rowY.set(v.id, 576 + i * 43.5));
  const paper = new THREE.Color(0xF6F4EF);
  const faded = (hex) => { const c = new THREE.Color(hex).lerp(paper, 0.3); return '#' + c.getHexString(); };
  const lines = new Map();
  const regions = [PANORAMA.rows[0].sub, PANORAMA.rows[1].sub];
  [[over, 'overseas', regions[0]], [cn, 'china', regions[1]]].forEach(([g, cls, name]) => {
    const ys = g.map((v) => rowY.get(v.id));
    const p = world.onTable(POSE3, 96, (Math.min(...ys) + Math.max(...ys)) / 2);
    const lab = h('div', { class: `glab region ${cls}` }, name);
    pinLayer.append(lab); pins.point(lab, () => p, 3, '0,-50%');
  });
  for (const v of VENDORS) {
    const y = rowY.get(v.id);
    const seed = v.id.length * 7 + v.color.charCodeAt(2);
    const pts = [];
    for (let sx = X0 - 22; sx <= X1 + 26; sx += 24) {
      const wob = Math.sin(sx * 0.011 + seed) * 1.1 + Math.sin(sx * 0.031 + seed * 2) * 0.6;
      pts.push(world.onTable(POSE3, sx, y + wob, 0.07));
    }
    // 线尾：轻轻弯下去
    const e = pts[pts.length - 1];
    pts.push(e.clone().add(new THREE.Vector3(0.9, 0, 0.25)), e.clone().add(new THREE.Vector3(1.5, 0, 0.9)));
    const mesh = makeThread(pts, faded(v.color), R_N, 260);
    world.scene.add(mesh);
    const knots = v.knots.map((k) => {
      const p = world.onTable(POSE3, mx(ymToM(k.ym)), y + Math.sin(mx(ymToM(k.ym)) * 0.011 + seed) * 1.1, 0.12);
      const kn = makeKnot(faded(v.color));
      kn.position.copy(p); kn.rotation.set(Math.PI / 2, 0, seed); kn.scale.setScalar(1.35);
      world.scene.add(kn);
      return { k, p, kn };
    });
    const start = world.onTable(POSE3, X0 - 26, y);
    const lab = h('div', { class: 'vlab hit', 'data-vendor': v.id, 'data-block': 'vlab' }, logo(v.logo, 34), v.brand);
    lab.addEventListener('click', () => select(v.id));
    pinLayer.append(lab); pins.point(lab, () => start, 3, '-100%,-50%');
    // 整条线上方一块透明的点击区
    const hit = h('div', { class: 'hitrow hit', 'data-vendor': v.id, style: { width: `${X1 - X0}px` } });
    hit.addEventListener('click', () => select(v.id));
    const hp = world.onTable(POSE3, X0, y);
    pinLayer.append(hit); pins.point(hit, () => hp, 3, '0,-50%');
    lines.set(v.id, { v, mesh, pts, knots, lab, y });
  }

  // 选中那一家的结上的标注：上下交替，撞了就往外挪一层
  const knotLayer = h('div', { class: 'pins' });
  el.append(knotLayer);
  let sel = null;
  function select(id) {
    if (sel === id) return;
    if (sel) {
      const L = lines.get(sel);
      L.lab.classList.remove('sel');
      setThreadPoints(L.mesh, L.pts, R_N, 260); L.mesh.material = tubeMat(faded(L.v.color));
      for (const k of L.knots) { k.kn.material = tubeMat(faded(L.v.color)); k.kn.scale.setScalar(1.35); }
    }
    sel = id;
    const L = lines.get(id);
    L.lab.classList.add('sel');
    setThreadPoints(L.mesh, L.pts, R_S, 260); L.mesh.material = tubeMat(L.v.color);
    for (const k of L.knots) { k.kn.material = tubeMat(L.v.color); k.kn.scale.setScalar(2.1); }
    knotLayer.replaceChildren();
    const placed = [];
    const levels = [-1, 1, -2, 2];
    for (const k of L.knots) {
      const x = mx(ymToM(k.k.ym));
      const w = measure(k.k.t);
      let lv = levels[0];
      for (const c of levels) {
        const box = [x - w / 2, x + w / 2];
        if (!placed.some((p) => p.lv === c && p.box[0] < box[1] + 10 && box[0] < p.box[1] + 10)) { lv = c; placed.push({ lv: c, box }); break; }
      }
      const dy = lv < 0 ? -20 - (Math.abs(lv) - 1) * 26 : 20 + (lv - 1) * 26;
      const p = world.onTable(POSE3, x, L.y + dy, 0.1);
      const lab = h('div', { class: 'knot', 'data-block': 'knot' }, h('div', { class: 'in', style: { transform: 'translate(-50%,-50%)' } }, h('span', null, k.k.t)));
      knotLayer.append(lab);
      pins.point(lab, () => p, 3);
    }
    renderPanel(L.v);
    pins.update();
    world.invalidate();
  }
  const meas = h('span', { class: 'knot', style: { position: 'absolute', visibility: 'hidden', left: '-9999px' } });
  el.append(meas);
  function measure(t) { meas.textContent = t; return meas.getBoundingClientRect().width / (world.layout.s || 1) + 8; }

  function renderPanel(v) {
    panel.replaceChildren(
      h('div', { class: 'phead' }, logo(v.logo, 64), h('span', { class: 'pbrand', 'data-role': 'brand' }, v.brand)),
      h('div', { class: 'pmeta' }, `${v.company} · ${v.latest}`),
      h('div', { class: 'pthr', style: { background: v.color } }),
      h('div', { class: 'porigin' }, v.origin),
      h('div', { class: 'pk' }, h('b', null, ORIGINS.labels.good), h('span', null, v.good)),
      h('div', { class: 'pk' }, h('b', null, ORIGINS.labels.weak), h('span', null, v.weak)),
    );
  }
  const order = VENDORS.map((v) => v.id);
  let first = true;
  return {
    n: 3, el, pose: POSE3,
    get selected() { return sel; },
    select,
    enter() { if (first) { first = false; select(ORIGINS.defaultVendor); } },
    leave() {},
    key(e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return false;
      const i = order.indexOf(sel), d = e.key === 'ArrowDown' ? 1 : -1;
      select(order[(i + d + order.length) % order.length]);
      return true;
    },
    init() { select(ORIGINS.defaultVendor); first = false; },
  };
}
