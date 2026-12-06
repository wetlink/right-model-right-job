// 第 5 幕 · WorkBuddy 里怎么选：左边一根挂杆，19 张价签（三个不指定型号的档位 + 7 家的 16 个型号），越贵垂得越低；
// 右边是答案：“做什么，选什么”四行和两条兜底。点右边一行，杆上对应的吊牌往前亮出来，其余退后变淡。
import * as THREE from 'three';
import { PICKER } from '../data.js';
import { h, logo } from '../ui/dom.js';
import { section, runningKicker, headline, foot, vendor } from './common.js';
import { makeTag, tagQuad, makeRail, makeThread, tubeMat } from '../three/things.js';

const Z = -4;
export const POSE5 = { target: [372, 15, Z], dist: 96, elev: 8, azim: 0, fov: 24 };
// 舞台像素：挂杆在左，右边文字区从 1300 开始（宽 560）
const RAIL_Y = 322, TAG_W = 50, TAG_H = 342, GAP = 5, GGAP = 14, X_START = 66, RAIL_X0 = 40;
const FWD = 4.5, BACK = -1.5, DIM = 0.22;
// 往前/往后沿着“相机 ← 吊牌”这条线走：牌子在画面上的位置不变，只是变大或变小，不会撞到邻居
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const fam = (v) => (v === PICKER.autoGroup.id ? PICKER.autoGroup : vendor(v));

export function act5({ world, stage, pins }) {
  // 让台面（y=0）在挂杆那一层落到画面下沿之外
  for (let i = 0; i < 6; i++) { const f = world.onWall(POSE5, 960, 1320, Z); POSE5.target[1] -= f.y; }

  const el = section(5);
  el.append(runningKicker(5), headline(PICKER.headline), foot(PICKER.caption));
  const pinLayer = h('div', { class: 'pins' });
  el.append(pinLayer);
  stage.append(el);

  // —— 挂杆与 19 张吊牌 ——
  let x = X_START, prev = null;
  const slots = PICKER.items.map((it) => {
    if (prev && prev !== it.v) x += GGAP;
    const s = { it, cx: x + TAG_W / 2 };
    x += TAG_W + GAP; prev = it.v;
    return s;
  });
  const railX1 = x - GAP + 22;
  const rodL = world.onWall(POSE5, RAIL_X0, RAIL_Y, Z), rodR = world.onWall(POSE5, railX1, RAIL_Y, Z);
  world.scene.add(makeRail(rodL.x, rodR.x, rodL.y, Z));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), new THREE.ShadowMaterial({ color: 0x3A2E22, opacity: 0.07 }));
  wall.position.set((rodL.x + rodR.x) / 2, 60, Z - 7);
  wall.receiveShadow = true;
  world.scene.add(wall);

  const pxCm = (rodR.x - rodL.x) / (railX1 - RAIL_X0);
  const tw = TAG_W * pxCm, th = TAG_H * pxCm;
  const camPos = world.designFor(POSE5).position.clone();
  const tags = slots.map((s, i) => {
    const f = fam(s.it.v);
    const L = 30 + 160 * s.it.x;
    const top = world.onWall(POSE5, s.cx, RAIL_Y + L, Z);
    const pivot = new THREE.Group();
    pivot.position.set(top.x, rodL.y, Z);
    world.scene.add(pivot);
    const tag = makeTag(tw, th, { clip: tw * 0.24, holeR: 0.2, holeOff: 0.62, depth: 0.03 });
    const drop = rodL.y - top.y;
    tag.position.set(0, -drop - th / 2, -0.015);
    pivot.add(tag);
    const holeY = -drop - th / 2 + (th / 2 - 0.62);
    const hr = 0.2, rr = 0.2;
    const pts = [
      V3(-hr * 0.5, holeY - hr * 0.7, 0.03), V3(-0.3, holeY + 1.2, 0.05), V3(-0.32, -rr * 1.6, 0.12), V3(-0.3, 0, rr + 0.04),
      V3(-0.2, rr + 0.04, 0), V3(0.1, rr + 0.04, -0.02), V3(0.3, 0, -rr - 0.04), V3(0.32, -rr * 1.6, -0.1), V3(0.28, holeY + 1.2, -0.04), V3(hr * 0.5, holeY - hr * 0.7, -0.02),
    ];
    const thread = makeThread(pts, f.color, 0.035, Math.max(40, Math.round(drop * 8)), true);
    pivot.add(thread);
    // 每张牌自己的材质，才能单独变淡
    const own = [];
    tag.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); own.push(m.material); } });
    thread.material = tubeMat(f.color).clone(); own.push(thread.material);
    for (const m of own) { m.transparent = true; m.opacity = 1; }
    const quad = () => tagQuad(tag, -tw / 2, th / 2, tw / 2, -th / 2);
    const sz = world.quadSize(POSE5, quad());
    const txt = h('div', { class: 'ptag hit', 'data-block': 'ptag', 'data-n': s.it.n },
      logo(f.logo, 36),
      h('div', { class: 'vt' }, h('span', { class: 'vn' }, s.it.n), s.it.tag ? h('span', { class: 'vtg' }, s.it.tag) : null),
      h('div', { class: 'mx' }, `${s.it.x.toFixed(2)}x`));
    pinLayer.append(txt);
    pins.quad(txt, quad, sz.w, sz.h, 5);
    const home = pivot.position.clone();
    const toCam = camPos.clone().sub(home.clone().add(V3(0, -drop - th / 2, 0))).normalize();
    const T = { n: s.it.n, pivot, home, toCam, tag, mats: own, txt, phase: i * 1.37, amp: 0, z: 0, zTo: 0, op: 1, opTo: 1, state: 'normal' };
    txt.addEventListener('pointerenter', () => kick(T, 0.05));
    return T;
  });
  // 分组名写在杆子上方；相邻两组上下错开，单张牌的组也放得下
  let gs = 0, gi = 0;
  for (let i = 1; i <= slots.length; i++) {
    if (i === slots.length || slots[i].it.v !== slots[gs].it.v) {
      const f = fam(slots[gs].it.v);
      const mid = (slots[gs].cx + slots[i - 1].cx) / 2;
      const p = world.onWall(POSE5, mid, RAIL_Y - (gi % 2 ? 50 : 22), Z);
      const lab = h('div', { class: 'grp', 'data-block': 'grp' }, f.brand);
      pinLayer.append(lab); pins.point(lab, () => p, 5, '-50%,-100%');
      gs = i; gi++;
    }
  }

  // —— 右边：做什么，选什么 ——
  const byName = new Map(PICKER.items.map((it) => [it.n, it]));
  const pickChip = (n) => {
    const it = byName.get(n);
    const f = fam(it.v);
    return h('span', { class: 'pk', 'data-pick': n }, logo(f.logo, 28), h('span', { class: 'pn' }, n), h('span', { class: 'px' }, `${it.x.toFixed(2)}x`));
  };
  const rows = [];
  const mkRow = (r, cls) => {
    const row = h('div', { class: `grow hit ${cls}`, 'data-row': rows.length },
      h('div', { class: 'gw' }, r.when),
      h('div', { class: 'gr' }, h('div', { class: 'picks' }, r.picks.map(pickChip)), h('div', { class: 'why' }, r.why)));
    const idx = rows.length;
    row.addEventListener('click', () => select(sel === idx ? null : idx));
    rows.push({ row, picks: r.picks });
    return row;
  };
  const side = h('div', { class: 'guide', 'data-block': 'guide' },
    h('div', { class: 'gt' }, PICKER.guideTitle),
    h('div', { class: 'glist' }, PICKER.guide.map((r) => mkRow(r, 'g'))),
    h('div', { class: 'fallbacks' }, PICKER.fallbacks.map((r) => mkRow(r, 'fb'))),
    h('div', { class: 'tip' }, PICKER.nameTip));
  el.append(side);

  // —— 点亮 ——
  let sel = null;
  function select(idx) {
    sel = idx;
    const names = idx == null ? null : new Set(rows[idx].picks);
    rows.forEach((r, i) => { r.row.classList.toggle('on', i === idx); r.row.classList.toggle('dim', idx != null && i !== idx); });
    for (const T of tags) {
      const st = names == null ? 'normal' : names.has(T.n) ? 'lit' : 'dim';
      if (st === T.state) continue;
      T.state = st;
      T.zTo = st === 'lit' ? FWD : st === 'dim' ? BACK : 0;
      T.opTo = st === 'dim' ? DIM : 1;
      T.txt.dataset.state = st;
      if (st === 'lit') kick(T, 0.022);
    }
    runFade();
    world.invalidate();
  }
  let fade = null;
  function runFade() {
    if (fade) return;
    fade = world.animate((k, dt) => {
      let live = false;
      for (const T of tags) {
        const a = Math.min(1, dt * 7);
        T.z += (T.zTo - T.z) * a; T.op += (T.opTo - T.op) * a;
        if (Math.abs(T.zTo - T.z) < 0.01) T.z = T.zTo; else live = true;
        if (Math.abs(T.opTo - T.op) < 0.005) T.op = T.opTo; else live = true;
        T.pivot.position.copy(T.home).addScaledVector(T.toCam, T.z);
        for (const m of T.mats) { m.opacity = T.op; m.depthWrite = T.op > 0.99; }
        T.tag.traverse((m) => { if (m.isMesh) m.castShadow = T.op > 0.5; });
        T.txt.style.opacity = T.op.toFixed(3);
      }
      if (!live) { fade = null; return false; }
      return true;
    });
  }

  // 轻轻晃，慢慢停
  let swing = null;
  function kick(T, a) { T.amp = Math.max(T.amp, a); T.t0 = performance.now(); run(); }
  function run() {
    if (swing) return;
    swing = world.animate(() => {
      const now = performance.now();
      let live = false;
      for (const T of tags) {
        if (!T.amp) continue;
        const t = (now - T.t0) / 1000;
        const a = T.amp * Math.exp(-t / 0.9);
        T.pivot.rotation.z = a * Math.sin(t * 4.2 + T.phase);
        if (a < 0.0006) { T.amp = 0; T.pivot.rotation.z = 0; } else live = true;
      }
      if (!live) { swing = null; return false; }
      return true;
    });
  }
  const railEnd = V3(rodR.x + 1.4, rodR.y, Z);
  return {
    n: 5, el, pose: POSE5,
    railRight: () => world.toStage(railEnd).x,
    enter() { select(null); setTimeout(() => { tags.forEach((T, i) => kick(T, 0.035 + 0.012 * Math.sin(i))); }, 250); },
    leave() { select(null); },
    key(e) {
      if (e.key === 'Escape') { if (sel == null) return false; select(null); return true; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return false;
      const n = rows.length, d = e.key === 'ArrowDown' ? 1 : -1;
      select(sel == null ? (d > 0 ? 0 : n - 1) : (sel + d + n) % n);
      return true;
    },
    state: () => ({ sel, tags: tags.map((T) => ({ n: T.n, state: T.state, op: +T.op.toFixed(2), z: +T.z.toFixed(2) })), rows: rows.length }),
  };
}
