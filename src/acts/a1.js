// 第 1 幕 · 全景：版式照讲者原图；右侧线架上 13 卷线，名字与线轴联动。
import * as THREE from 'three';
import { PANORAMA } from '../data.js';
import { h, logo } from '../ui/dom.js';
import { section, kicker, foot, vendor } from './common.js';
import { SpoolSet } from './spools.js';

export const POSE1 = { target: [0, 0, 0], dist: 80, elev: 40, azim: -14, fov: 27 };
const SMALL = new Set(['grok', 'libtv', 'jimeng']);

export function act1({ world, stage }) {
  const el = section(1);
  el.append(kicker(PANORAMA.kicker), h('h1', { class: 'headline', 'data-block': 'headline', 'data-role': 'headline' }, PANORAMA.headline));
  const rows = h('div', { class: 'rows', 'data-block': 'rows' });
  const items = new Map();
  PANORAMA.rows.forEach((r, i) => {
    const row = h('div', { class: `row ${!r.name && i > 0 ? 'cont' : ''} ${i >= 2 ? 'narrow' : ''}` },
      h('div', { class: 'rname' }, r.name || ''),
      h('div', { class: 'rsub' }, r.sub ? h('span', { class: `region ${i === 0 ? 'overseas' : 'china'}` }, r.sub) : ''),
      h('div', { class: 'items' }, r.items.map((it) => {
        const v = it.v ? vendor(it.v) : null;
        const tile = logo(it.logo, 56, SMALL.has(it.logo) ? 'big lim' : 'big');
        const node = h('span', { class: 'it', 'data-v': it.v || null, 'data-item': '' },
          h('span', { class: 'lgw', style: { position: 'relative', display: 'inline-flex' } }, tile,
            v ? h('span', { class: 'thr', style: { background: v.color, position: 'absolute', left: '4px', right: '4px', bottom: '-6px', height: '2px', borderRadius: '1px' } }) : null),
          h('span', { class: 'nm' }, it.n),
          it.mark ? h('span', { class: `stamp ${v?.feel || ''}` }, it.mark) : null);
        if (it.v) {
          node.classList.add('hit');
          node.addEventListener('pointerenter', () => { spools.hover(it.v, true); node.classList.add('hot'); });
          node.addEventListener('pointerleave', () => { spools.hover(it.v, false); node.classList.remove('hot'); });
          items.set(it.v, node);
        }
        return node;
      })));
    rows.append(row);
  });
  el.append(rows, foot(PANORAMA.footer));
  stage.append(el);

  const spools = new SpoolSet(world, POSE1, 1782, 712);

  // 鼠标直接指到线轴上，也把对应的名字点亮
  const ray = new THREE.Raycaster();
  let hot = null;
  function pick(ev) {
    if (current !== 1) return;
    const r = world.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, world.camera);
    let id = null;
    for (const [vid, st] of spools.map) {
      if (ray.intersectObject(st.s, true).length) { id = vid; break; }
    }
    if (id === hot) return;
    if (hot) { spools.hover(hot, false); items.get(hot)?.classList.remove('hot'); }
    hot = id;
    if (hot) { spools.hover(hot, true); items.get(hot)?.classList.add('hot'); }
  }
  let current = 0;
  window.addEventListener('pointermove', (e) => { if (e.target === world.canvas || e.target.classList?.contains('edge')) pick(e); });

  return {
    n: 1, el, pose: POSE1, spools,
    enter() { current = 1; },
    leave() { current = 0; if (hot) { spools.hover(hot, false); items.get(hot)?.classList.remove('hot'); hot = null; } },
  };
}
