// 小工具：建元素、logo 小方片、贴在三维物件上的 HTML（投影定位）。
import LOGOS from 'virtual:logos';

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}

// 白色小方片里的 logo：同样大小，图标留边，不变形
export function logo(name, size = 40, cls = '') {
  const src = LOGOS[name];
  const img = h('img', { src, alt: '', draggable: 'false', 'data-logo': name });
  return h('span', { class: `lg ${cls}`, style: { width: `${size}px`, height: `${size}px` } }, img);
}
export const hasLogo = (name) => !!LOGOS[name];

// —— 投影定位 ——
// 每帧把三维点投到舞台坐标上。
// point：元素平移到投影点（anchor 是再追加的一段 translate，用来定锚点）。
// quad：元素是物件表面上一块矩形区域；它的每个直接子元素按自己在矩形里的位置，
//       各自取那一处的局部仿射变换（由整块的射影变换求得），看起来就是印在上面的。
//       不用 matrix3d 的射影分量：部分 WebKit 会把它当仿射处理，字就歪了。
export class Pins {
  constructor(world) {
    this.world = world;
    this.list = [];
    world.frameHooks.add(() => this.update());
  }
  point(el, fn, act, anchor = '') { this.list.push({ el, fn, act, anchor, kind: 'p' }); return el; }
  quad(el, fn, w, hgt, act) {
    el.classList.add('qbox');
    Object.assign(el.style, { width: `${w}px`, height: `${hgt}px`, pointerEvents: 'none' });
    this.list.push({ el, fn, w, h: hgt, act, kind: 'q', parts: null });
    return el;
  }
  // 量出每个子元素在矩形里的位置，然后把它们改成绝对定位（字体到位之后调用）
  measure() {
    for (const p of this.list) {
      if (p.kind !== 'q') continue;
      const kids = [...p.el.children];
      for (const c of kids) {
        if (c.dataset.w0 === undefined) c.dataset.w0 = c.style.width || '';
        Object.assign(c.style, { position: '', left: '', top: '', right: '', bottom: '', width: c.dataset.w0, transform: '' });
      }
      // offsetWidth 会向下取整，多给 1px，免得字在定宽后折行
      p.parts = kids.map((c) => { const pad = c.classList.contains('lg') ? 0 : 1; return { c, x: c.offsetLeft, y: c.offsetTop, w: Math.max(1, c.offsetWidth + pad), h: Math.max(1, c.offsetHeight + pad) }; });
      for (const q of p.parts) Object.assign(q.c.style, { position: 'absolute', left: '0', top: '0', right: 'auto', bottom: 'auto', width: `${q.w}px`, transformOrigin: '0 0', margin: '0', pointerEvents: 'auto', whiteSpace: 'nowrap' });
    }
    this.update();
  }
  setAct(n) { this.act = n; this.update(); }
  update() {
    const W = this.world;
    const o = { x: 0, y: 0, z: 0 };
    for (const p of this.list) {
      if (p.act && p.act !== this.act && p.act !== this.prev) continue;
      if (p.kind === 'p') {
        W.toStage(p.fn(), o);
        p.el.style.transform = `translate(${o.x.toFixed(2)}px,${o.y.toFixed(2)}px)${p.anchor ? ` translate(${p.anchor})` : ''}`;
      } else if (p.parts) {
        const H = homography(p.w, p.h, p.fn().map((v) => { const r = W.toStage(v); return [r.x, r.y]; }));
        for (const q of p.parts) {
          const [x0, y0] = H(q.x, q.y), [x1, y1] = H(q.x + q.w, q.y), [x3, y3] = H(q.x, q.y + q.h);
          q.c.style.transform = `matrix(${[(x1 - x0) / q.w, (y1 - y0) / q.w, (x3 - x0) / q.h, (y3 - y0) / q.h, x0, y0].map((v) => +v.toFixed(5)).join(',')})`;
        }
      }
    }
  }
}

// 矩形 (0..w, 0..h) → 四边形 p[0..3]（左上、右上、右下、左下）的射影变换（Heckbert）
export function homography(w, h, p) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  let g = 0, k = 0;
  if (Math.abs(sx) > 1e-9 || Math.abs(sy) > 1e-9) {
    const den = dx1 * dy2 - dx2 * dy1;
    g = (sx * dy2 - dx2 * sy) / den;
    k = (dx1 * sy - sx * dy1) / den;
  }
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3, f = y0;
  return (x, y) => { const u = x / w, v = y / h, z = g * u + k * v + 1; return [(a * u + b * v + c) / z, (d * u + e * v + f) / z]; };
}
