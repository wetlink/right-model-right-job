// 第 4 幕 · 六边形：亚麻钉线板，六根平针缝的辐条，每根 5 枚黄铜钉；线绕钉成形。
import * as THREE from 'three';
import { HEXAGON, AXES, VENDORS, LEVELS, META, PANORAMA } from '../data.js';
import { h, logo } from '../ui/dom.js';
import { section, runningKicker, headline, foot, vendor, ease } from './common.js';
import { makeBoard, makePins, makeStitches, makeThread, setThreadPoints, blobAt } from '../three/things.js';

export const POSE4 = { target: [262, 0, 0], dist: 84, elev: 76, azim: 8, fov: 26 };
const BOARD_R = 11.2, R5 = 9.0, TOP = 1.3;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function act4({ world, stage, pins }) {
  const el = section(4);
  el.append(runningKicker(4), headline(HEXAGON.headline), foot(META.scoreCaption));
  const pinLayer = h('div', { class: 'pins' });
  const side = h('div', { class: 'side' });
  el.append(pinLayer, side);
  stage.append(el);

  const C = world.onTable(POSE4, 690, 602);
  const board = makeBoard(BOARD_R);
  board.position.copy(C);
  world.scene.add(board, blobAt(world.blobTex, BOARD_R * 2.9, 0.3, C.x, C.z));
  const c = C.clone().setY(TOP);
  // 角度：从右上开始顺时针（屏幕上），六个场景依次排开
  const ang = AXES.map((_, k) => THREE.MathUtils.degToRad(60 - 60 * k));
  const dirOf = (k) => V3(Math.cos(ang[k]), 0, -Math.sin(ang[k]));
  const pinList = [];
  AXES.forEach((_, k) => { for (let l = 1; l <= 5; l++) { const p = c.clone().addScaledVector(dirOf(k), (R5 * l) / 5); pinList.push({ x: p.x, y: TOP, z: p.z, tx: (Math.sin(k * 7 + l * 3) * 0.04), tz: Math.cos(k * 5 + l) * 0.04 }); } });
  world.scene.add(makePins(pinList));
  const stitchList = [], stitchAxis = [];
  AXES.forEach((_, k) => {
    for (let r = 0.75; r < R5 + 0.9; r += 0.62) { stitchList.push({ p: c.clone().addScaledVector(dirOf(k), r + 0.21).setY(TOP + 0.02), a: ang[k] }); stitchAxis.push(k); }
  });
  const stitches = makeStitches(stitchList);
  world.scene.add(stitches);

  // 六个角的场景名，落在板外的纸面上
  const Cs = world.designStage(POSE4, c);
  const edge = world.designStage(POSE4, c.clone().add(V3(BOARD_R, 0, 0)));
  const Rpx = Math.hypot(edge.x - Cs.x, edge.y - Cs.y);
  const axLabs = AXES.map((ax, k) => {
    const lab = h('div', { class: 'axl', 'data-block': 'axl' }, h('div', { class: 'in' }, ax.name));
    const w = ax.name.length * 27;
    const dx = Math.cos(ang[k]), dy = -Math.sin(ang[k]);
    const off = Rpx + 26 + Math.abs(dx) * w / 2 + Math.abs(dy) * 18;
    const p = world.onTable(POSE4, Cs.x + dx * off, Cs.y + dy * off);
    pinLayer.append(lab); pins.point(lab, () => p, 4);
    return lab;
  });

  // —— 线 ——
  const threads = new Map(); // id → { mesh, slot, anim }
  const ptsFor = (v, slot, loose) => {
    const y = TOP + 0.32 + slot * 0.2;
    const corners = v.scores.map((s, k) => c.clone().addScaledVector(dirOf(k), (R5 * s) / 5 + 0.1).setY(y));
    const out = [];
    for (let k = 0; k < 6; k++) {
      const a = corners[k], b = corners[(k + 1) % 6];
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const nrm = mid.clone().sub(c).setY(0).normalize();
      for (let i = 0; i < 12; i++) {
        const t = i / 12;
        const p = a.clone().lerp(b, t);
        p.addScaledVector(nrm, Math.sin(Math.PI * t) * loose * 1.6);
        p.y = y + Math.sin(Math.PI * t) * loose * 0.25;
        out.push(p);
      }
    }
    // 起点从第一枚钉往外甩一小截线头
    return out;
  };
  const selected = [];
  function wind(id) {
    const v = vendor(id);
    const slot = [0, 1, 2].find((s) => ![...threads.values()].some((t) => t.slot === s && !t.leaving)) ?? 0;
    const mesh = makeThread(ptsFor(v, slot, 1), v.color, 0.085, 216, true);
    mesh.geometry.setDrawRange(0, 0);
    world.scene.add(mesh);
    const T = { mesh, slot, v };
    threads.set(id, T);
    T.anim = world.animate((k) => {
      const draw = Math.min(1, k / 0.5);
      const tight = k < 0.5 ? 0 : ease.outBack((k - 0.5) / 0.5);
      if (k >= 0.5) setThreadPoints(mesh, ptsFor(v, slot, 1 - tight), 0.085, 216, true);
      mesh.geometry.setDrawRange(0, Math.floor(mesh.geometry.index.count * ease.out(draw) / 6) * 6);
    }, 1100);
  }
  function unwind(id) {
    const T = threads.get(id);
    if (!T) return;
    T.leaving = true;
    threads.delete(id);
    if (T.anim) T.anim();
    world.animate((k) => {
      setThreadPoints(T.mesh, ptsFor(T.v, T.slot, ease.out(Math.min(1, k * 2))), 0.085, 216, true);
      T.mesh.geometry.setDrawRange(0, Math.floor(T.mesh.geometry.index.count * (1 - ease.inOut(k)) / 6) * 6);
      if (k >= 1) { world.scene.remove(T.mesh); T.mesh.geometry.dispose(); }
    }, 650);
  }

  // —— 右侧：名单、场景、先找谁 ——
  const items = new Map();
  const groups = [VENDORS.filter((v) => v.group === 'overseas' && v.scores), VENDORS.filter((v) => v.group !== 'overseas' && v.scores), VENDORS.filter((v) => !v.scores)];
  const labels = [PANORAMA.rows[0].sub, PANORAMA.rows[1].sub];
  const list = h('div', { class: 'vlist', 'data-block': 'vlist' });
  groups.forEach((g, gi) => {
    const box = h('div', { class: 'vgroup' });
    if (gi < 2) box.append(h('div', { class: 'vg-l' }, h('span', { class: `region ${gi ? 'china' : 'overseas'}` }, labels[gi])));
    for (const v of g) {
      const it = h('span', { class: `vi ${v.scores ? 'hit' : 'off'}`, 'data-vendor': v.id }, logo(v.logo, 32), v.brand, v.scores ? h('span', { class: 'sw', style: { background: v.color } }) : null);
      if (v.scores) it.addEventListener('click', () => toggle(v.id));
      items.set(v.id, it);
      box.append(it);
    }
    if (gi === 2) box.append(h('span', { class: 'note' }, HEXAGON.emptyNote));
    list.append(box);
  });
  const axesBox = h('div', { class: 'axes', 'data-block': 'axes' });
  const axBtns = AXES.map((ax) => { const b = h('span', { class: 'ax hit', 'data-axis': ax.id }, ax.name); b.addEventListener('click', () => pickAxis(ax.id)); axesBox.append(b); return b; });
  const pick = h('div', { class: 'pick', 'data-block': 'pick' });
  side.append(list, axesBox, pick);

  function toggle(id) {
    const i = selected.indexOf(id);
    if (i >= 0) { selected.splice(i, 1); unwind(id); }
    else {
      selected.push(id); wind(id);
      if (selected.length > 3) { const old = selected.shift(); unwind(old); }
    }
    for (const [vid, it] of items) it.classList.toggle('on', selected.includes(vid));
  }
  let axis = null;
  const stCol = new THREE.Color(0x8F887D), stOn = new THREE.Color(0x24201C);
  function pickAxis(id) {
    axis = id;
    const k = AXES.findIndex((a) => a.id === id);
    const o = new THREE.Object3D();
    stitchList.forEach((s, i) => {
      const on = stitchAxis[i] === k;
      stitches.setColorAt(i, on ? stOn : stCol);
      o.position.copy(s.p); o.rotation.set(0, -s.a, 0); o.scale.set(1, on ? 1.7 : 1, on ? 1.7 : 1); o.updateMatrix();
      stitches.setMatrixAt(i, o.matrix);
    });
    stitches.instanceColor.needsUpdate = true; stitches.instanceMatrix.needsUpdate = true;
    axLabs.forEach((l, i) => l.classList.toggle('on', i === k));
    axBtns.forEach((b, i) => b.classList.toggle('on', i === k));
    const ax = AXES[k];
    const rank = (pool) => pool.filter((v) => v.scores).map((v, i) => ({ v, s: v.scores[k], i })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3);
    const over = rank(VENDORS.filter((v) => v.group === 'overseas'));
    const wb = rank(VENDORS.filter((v) => v.inWorkBuddy));
    const col = (label, cls, arr, key) => h('div', { 'data-group': key },
      h('div', { class: `gl ${cls}` }, label),
      arr.map((r) => h('div', { class: 'pr', 'data-vendor': r.v.id }, logo(r.v.logo, 30), r.v.brand, h('i', null, LEVELS[r.s]))));
    pick.replaceChildren(
      h('div', { class: 'pt' }, HEXAGON.pickTitle),
      h('div', { class: 'ph' }, ax.hint),
      h('div', { class: 'cols' }, col(HEXAGON.groupLabels.overseas, 'region overseas', over, 'overseas'), col(HEXAGON.groupLabels.workbuddy, 'region wb', wb, 'workbuddy')),
    );
    world.invalidate();
  }

  let first = true;
  return {
    n: 4, el, pose: POSE4,
    state: () => ({ selected: [...selected], axis, pick: [...pick.querySelectorAll('[data-group]')].map((g) => ({ group: g.dataset.group, ids: [...g.querySelectorAll('[data-vendor]')].map((x) => x.dataset.vendor) })) }),
    enter() {
      if (!first) return;
      first = false;
      const fired = HEXAGON.defaultVendors.map(() => false);
      world.animate((k) => {
        HEXAGON.defaultVendors.forEach((id, i) => { if (!fired[i] && k * 1400 >= 800 + i * 260) { fired[i] = true; toggle(id); } });
      }, 1400);
    },
    leave() {},
  };
}
