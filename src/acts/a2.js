// 第 2 幕 · 三家的体感：三卷线被拿到台前，各自的线牵到一张吊牌上。
// 主力那卷站得最正；上升那卷垫高一块；回落那卷倒在台面上，线松着。
import * as THREE from 'three';
import { FEEL, PANORAMA } from '../data.js';
import { h, logo } from '../ui/dom.js';
import { section, runningKicker, headline, foot, vendor, ease } from './common.js';
import { makeTag, tagQuad, makeThread, makeBlob, blobAt, mats } from '../three/things.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const POSE2 = { target: [76, 0, 12], dist: 47, elev: 41, azim: -6, fov: 27 };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function act2({ world, stage, pins, spools }) {
  const el = section(2);
  el.append(runningKicker(2), headline(FEEL.headline), foot(FEEL.caption));
  const pinLayer = h('div', { class: 'pins' });
  el.append(pinLayer);
  stage.append(el);

  const marks = new Map();
  for (const r of PANORAMA.rows) for (const it of r.items) if (it.v && it.mark) marks.set(it.v, it.mark);

  const cols = [{ x: 470, sy: 490, ty: 800, rot: -0.04 }, { x: 960, sy: 455, ty: 806, rot: 0.025 }, { x: 1450, sy: 530, ty: 796, rot: 0.05 }];
  const TW = 8.1, TH = 5.0;
  const setups = FEEL.order.map((id, i) => {
    const v = vendor(id), c = cols[i];
    const P = world.onTable(POSE2, c.x, c.sy);
    const T = world.onTable(POSE2, c.x + 20, c.ty);
    const tag = makeTag(TW, TH, { left: true, holeOff: 0.85, clip: 0.85 });
    tag.position.copy(T);
    tag.rotation.set(-Math.PI / 2, 0, c.rot);
    world.scene.add(tag);
    const hole = tag.userData.hole.clone().applyMatrix4((tag.updateMatrixWorld(true), tag.matrixWorld));
    let to, q = new THREE.Quaternion(), ground = 0, lying = false;
    if (v.feel === 'up') {
      const riser = new THREE.Mesh(new RoundedBoxGeometry(4.4, 1.5, 4.4, 2, 0.12), mats().maple);
      riser.position.set(P.x, 0.75, P.z); riser.rotation.y = 0.25;
      riser.castShadow = riser.receiveShadow = true;
      world.scene.add(riser, blobAt(world.blobTex, 7.5, 0.35, P.x, P.z));
      to = V3(P.x, 1.5, P.z); ground = 1.5;
      q.setFromEuler(new THREE.Euler(0, 0.6, 0));
    } else if (v.feel === 'down') {
      // 倒下：轴线横着，离台面一个法兰半径
      const qy = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.35, 0));
      const qz = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2));
      q.multiplyQuaternions(qy, qz);
      to = P.clone().add(V3(2, 0, 0).applyQuaternion(qy)); to.y = 1.46;
      lying = true;
    } else {
      to = V3(P.x, 0, P.z);
      q.setFromEuler(new THREE.Euler(0, 2.4, 0));
    }
    // 线：从线面出来，落到台面，走到吊牌的孔，穿过去打个小圈
    const dir = hole.clone().sub(P).setY(0).normalize();
    const side = V3(-dir.z, 0, dir.x);
    const pts = [];
    if (v.feel === 'down') {
      const c0 = P.clone().addScaledVector(dir, 1.1); c0.y = 0.6;
      pts.push(V3(P.x, 0.9, P.z).addScaledVector(dir, 1.0), c0.clone().setY(0.05));
      // 松：一个绕圈，再曲曲折折地过去
      const mid = P.clone().lerp(hole, 0.45);
      for (let k = 0; k <= 10; k++) { const a = (k / 10) * Math.PI * 2; pts.push(mid.clone().addScaledVector(side, Math.cos(a) * 1.1 + 0.9).addScaledVector(dir, Math.sin(a) * 1.0 - 0.6).setY(0.05 + 0.03 * Math.sin(a))); }
      const m2 = P.clone().lerp(hole, 0.75).addScaledVector(side, -1.1); m2.y = 0.05; pts.push(m2);
    } else {
      const top = v.feel === 'up' ? 1.5 : 0;
      const a = P.clone().addScaledVector(dir, 1.2); a.y = top + 2.3;
      const b = P.clone().addScaledVector(dir, 1.5); b.y = top + 0.6;
      pts.push(a, b);
      if (top) { const r0 = P.clone().addScaledVector(dir, 1.9); r0.y = 1.56; const e = P.clone().addScaledVector(dir, 2.62); e.y = 1.6; const e2 = P.clone().addScaledVector(dir, 2.82); e2.y = 1.1; const e3 = P.clone().addScaledVector(dir, 2.9); e3.y = 0.35; pts.push(r0, e, e2, e3); }
      const f = P.clone().addScaledVector(dir, top ? 3.1 : 2.1); f.y = 0.05; pts.push(f);
      const m = P.clone().lerp(hole, 0.6).addScaledVector(side, 0.5 * (i - 1)); m.y = 0.05; pts.push(m);
    }
    const near = hole.clone().addScaledVector(dir, -0.9); near.y = 0.06; pts.push(near);
    const hr = tag.userData.holeR;
    for (let k = 0; k <= 8; k++) { const a = Math.PI + (k / 8) * Math.PI * 2; pts.push(hole.clone().add(V3(Math.cos(a) * hr * 0.9, 0.07 + 0.03 * Math.sin(a * 2), Math.sin(a) * hr * 0.9))); }
    pts.push(hole.clone().addScaledVector(dir, -0.6).addScaledVector(side, 0.7).setY(0.06), hole.clone().addScaledVector(dir, -1.3).addScaledVector(side, 1.4).setY(0.05));
    const thread = makeThread(pts, v.color, 0.05);
    thread.geometry.setDrawRange(0, 0);
    world.scene.add(thread);

    // 吊牌上的字
    const q4 = tagQuad(tag, -TW / 2 + 1.55, TH / 2 - 0.1, TW / 2 - 0.15, -TH / 2 + 0.1);
    const sz = world.quadSize(POSE2, q4);
    const txt = h('div', { class: 'tagtext', 'data-block': 'tag' },
      h('div', { class: 'top' }, logo(v.logo, 54), h('span', { class: 'brand' }, v.brand)),
      h('div', { class: 'line' }, v.feelLine),
      marks.has(id) ? h('div', { class: 'stampw' }, h('span', { class: `stamp ${v.feel}` }, marks.get(id))) : null);
    pinLayer.append(txt);
    pins.quad(txt, () => q4, sz.w, sz.h, 2);
    return { id, to, q, ground, lying, thread };
  });

  let drawAnim = null;
  return {
    n: 2, el, pose: POSE2,
    enter() {
      setups.forEach((s, i) => spools.away(s.id, s.to, s.q, s.ground, { lying: s.lying, delay: i * 90 }));
      if (drawAnim) drawAnim();
      drawAnim = world.animate((k) => {
        const t = ease.inOut(Math.max(0, (k * 2100 - 1350) / 750));
        for (const s of setups) { const g = s.thread.geometry; g.setDrawRange(0, Math.floor(g.index.count * t / 6) * 6); }
      }, 2100);
    },
    leave() {
      if (drawAnim) { drawAnim(); drawAnim = null; }
      for (const s of setups) s.thread.geometry.setDrawRange(0, 0);
      setups.forEach((s, i) => spools.home(s.id, { delay: i * 60 }));
    },
  };
}
