// 第 6 幕 · 个人智能体：几卷线穿过同一根针。第 7 幕 · 收尾：镜头从这里慢慢拉开。
import * as THREE from 'three';
import { AGENTS, CLOSING } from '../data.js';
import { h, logo } from '../ui/dom.js';
import { section, runningKicker, headline, vendor } from './common.js';
import { makeSpool, makeNeedle, makeThread, blobAt } from '../three/things.js';

export const POSE6 = { target: [470, 0, 0], dist: 58, elev: 52, azim: 16, fov: 27 };
export const POSE7 = { target: [470, 0, 0], dist: 84, elev: 58, azim: 10, fov: 27 };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// 调整注视点，让世界里的某一点落到画面的 (sx, sy)
function aim(world, pose, W, sx, sy) {
  for (let i = 0; i < 6; i++) {
    const D = world.onTable(pose, sx, sy, W.y);
    pose.target[0] += W.x - D.x; pose.target[2] += W.z - D.z;
  }
}

export function act6({ world, stage }) {
  const el = section(6);
  el.append(runningKicker(6), headline(AGENTS.headline), h('div', { class: 'lead', 'data-block': 'lead' }, AGENTS.lead));
  const groups = h('div', { class: 'groups', 'data-block': 'groups' });
  AGENTS.groups.forEach((g, gi) => {
    groups.append(h('div', { class: 'grp' },
      h('div', { class: 'gname' }, h('span', { class: `region ${gi ? 'china' : 'overseas'}` }, g.name)),
      g.items.map((it) => h('div', { class: 'ag' }, logo(it.logo, 44), h('span', { class: 'nm' }, it.n), h('span', { class: 'by' }, `${it.by} · ${it.when}`), h('span', { class: 'ln' }, it.line)))));
  });
  el.append(groups);
  stage.append(el);

  // 针：针鼻在右上，针尖朝左下
  const eyeS = { x: 1655, y: 735 }, tipS = { x: 1345, y: 985 };
  const eyeW = world.onTable(POSE6, eyeS.x, eyeS.y, 0.12), tipW = world.onTable(POSE6, tipS.x, tipS.y, 0.12);
  const needle = makeNeedle(eyeW.distanceTo(tipW) + 0.9);
  const dir = eyeW.clone().sub(tipW).normalize();
  needle.quaternion.setFromUnitVectors(V3(0, 1, 0), dir);
  needle.position.copy(tipW);
  world.scene.add(needle);
  const eye = needle.userData.eyeLocal.clone().applyMatrix4((needle.updateMatrixWorld(true), needle.matrixWorld));
  const side = V3(-dir.z, 0, dir.x);

  const spoolDefs = [['claude', 1478, 478, 0.3], ['deepseek', 1680, 448, 1.9], ['hunyuan', 1800, 600, 4.1]];
  spoolDefs.forEach(([id, sx, sy, rot], i) => {
    const v = vendor(id);
    const P = world.onTable(POSE6, sx, sy);
    const s = makeSpool(v.color); s.position.copy(P); s.rotation.y = rot;
    world.scene.add(s, blobAt(world.blobTex, 4.6, 0.5, P.x, P.z));
    const d = eye.clone().sub(P).setY(0).normalize();
    const a = P.clone().addScaledVector(d, 1.22); a.y = 2.4 - i * 0.3;
    const b = P.clone().addScaledVector(d, 1.6); b.y = 0.5;
    const c = P.clone().addScaledVector(d, 2.0); c.y = 0.05;
        // 从线轴垂下，落到台面，划一道缓弧到针鼻，穿过去，线尾顺着针身往回搭
    const bend = P.clone().lerp(eye, 0.35).addScaledVector(side, 1.4 - i * 0.9); bend.y = 0.05;
    const m2 = P.clone().lerp(eye, 0.72).addScaledVector(side, 0.5 - i * 0.35); m2.y = 0.05;
    const n = eye.clone().addScaledVector(dir, 1.1).addScaledVector(side, (i - 1) * 0.1); n.y = 0.16;
    const thru = eye.clone().addScaledVector(side, (i - 1) * 0.06); thru.y = 0.17;
    const o = eye.clone().addScaledVector(dir, -0.9).addScaledVector(side, 0.25 + (i - 1) * 0.12); o.y = 0.1;
    const t1 = eye.clone().addScaledVector(dir, -2.2).addScaledVector(side, 0.5 + (i - 1) * 0.22); t1.y = 0.05;
    const t2 = eye.clone().addScaledVector(dir, -3.4).addScaledVector(side, 0.9 + (i - 1) * 0.42 + Math.sin(i * 2) * 0.2); t2.y = 0.04;
    world.scene.add(makeThread([a, c, bend, m2, n, thru, o, t1, t2], v.color, 0.05));
  });

  aim(world, POSE7, eye, 1690, 545);
  return { n: 6, el, pose: POSE6, enter() {}, leave() {} };
}

export function act7({ world, stage }) {
  const el = section(7);
  el.append(runningKicker(7), headline(CLOSING.headline));
  el.append(h('div', { class: 'triad', 'data-block': 'triad' }, CLOSING.triad.map((t) => h('div', { class: 'tr' }, h('span', { class: 'who' }, t.who), h('span', { class: 'does' }, t.does)))));
  el.append(h('div', { class: 'rules', 'data-block': 'rules7' }, CLOSING.rules.map((r, i) => h('p', null, h('i', null, String(i + 1)), h('span', null, r)))));
  el.append(h('h2', { class: 'final', 'data-block': 'final' }, CLOSING.final));
  el.append(h('div', { class: 'sign', 'data-block': 'sign' }, CLOSING.sign));
  stage.append(el);
  return { n: 7, el, pose: POSE7, ms: 2600, enter() {}, leave() {} };
}
