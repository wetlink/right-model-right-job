// 入口：舞台等比缩放、七幕切换（镜头滑动）、键盘与锚点、验收用的只读接口。
import { World, SW, SH } from './three/world.js';
import { Pins, h } from './ui/dom.js';
import { META } from './data.js';
import { act1 } from './acts/a1.js';
import { act2 } from './acts/a2.js';
import { act3 } from './acts/a3.js';
import { act4 } from './acts/a4.js';
import { act5 } from './acts/a5.js';
import { act6, act7 } from './acts/a67.js';

const params = new URLSearchParams(location.search);
const low = params.get('q') === 'low';
const canvas = document.getElementById('gl');
const stage = document.getElementById('stage');

let world;
try { world = new World(canvas, { low }); }
catch (e) { console.warn('WebGL 不可用', e); }

// 三维画面起不来（显卡被禁用、远程会话、虚拟机）：不留白屏，说明白怎么办
function noWebGL() {
  canvas.remove();
  document.body.classList.add('nogl');
  stage.append(h('section', { class: 'act on' },
    h('div', { class: 'kicker' }, META.title),
    h('h1', { class: 'headline', 'data-role': 'headline' }, META.noWebGL.headline),
    h('p', { class: 'nogl-body' }, META.noWebGL.body)));
  const fitStage = () => {
    const w = window.innerWidth, hh = window.innerHeight, s = Math.min(w / SW, hh / SH);
    stage.style.transform = `translate(${(w - SW * s) / 2}px, ${(hh - SH * s) / 2}px) scale(${s})`;
  };
  fitStage();
  window.addEventListener('resize', fitStage);
  window.__app = { act: 0, ready: false, settled: false, noWebGL: true };
}

function boot() {
const pins = new Pins(world);
const ctx = { world, stage, pins };
const a1 = act1(ctx);
ctx.spools = a1.spools;
const acts = [a1, act2(ctx), act3(ctx), act4(ctx), act5(ctx), act6(ctx), act7(ctx)];
// 右下角：页码 1–7（点着跳转）和全屏角标。很淡，鼠标移上去变清楚。
const NS = 'http://www.w3.org/2000/svg';
function cornerIcon() {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 20 20'); svg.setAttribute('width', '20'); svg.setAttribute('height', '20');
  for (const cls of ['in', 'out']) {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('class', cls);
    // out：四个角向外（进全屏）；in：四个角向内（退出全屏）
    path.setAttribute('d', cls === 'out'
      ? 'M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5'
      : 'M7 2v5H2M18 7h-5V2M13 18v-5h5M2 13h5v5');
    svg.append(path);
  }
  return svg;
}
const pageBtns = [1, 2, 3, 4, 5, 6, 7].map((n) => {
  const b = h('button', { class: 'pg', type: 'button', 'data-go': n }, String(n));
  b.addEventListener('click', (e) => { e.stopPropagation(); go(n); b.blur(); });
  return b;
});
const fsBtn = h('button', { class: 'fs', type: 'button', 'aria-pressed': 'false' }, cornerIcon());
fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFullscreen(); fsBtn.blur(); });
const nav = h('nav', { class: 'nav' }, pageBtns, h('span', { class: 'navsep' }), fsBtn);
stage.append(nav);
const fsState = { requests: 0, last: '' };
const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function syncFs() { const on = isFs(); fsBtn.classList.toggle('on', on); fsBtn.setAttribute('aria-pressed', String(on)); }
function toggleFullscreen() {
  const d = document, de = d.documentElement;
  fsState.requests++;
  try {
    const p = isFs() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (de.requestFullscreen || de.webkitRequestFullscreen).call(de);
    fsState.last = 'requested';
    if (p && p.then) p.then(() => { fsState.last = 'ok'; syncFs(); }, (err) => { fsState.last = 'rejected: ' + (err && err.name); syncFs(); });
  } catch (err) { fsState.last = 'threw: ' + (err && err.name); }
}
document.addEventListener('fullscreenchange', syncFs);
document.addEventListener('webkitfullscreenchange', syncFs);
for (const side of ['l', 'r']) {
  const z = h('div', { class: `edge ${side}` });
  z.addEventListener('click', () => go(cur + (side === 'r' ? 1 : -1)));
  document.body.append(z);
}

function fit() {
  const w = window.innerWidth, hh = window.innerHeight;
  const s = Math.min(w / SW, hh / SH);
  stage.style.transform = `translate(${(w - SW * s) / 2}px, ${(hh - SH * s) / 2}px) scale(${s})`;
  world.resize(w, hh);
  pins.update();
}
// 标题太长时收一点字号，不出舞台
function fitHeadlines() {
  for (const el of stage.querySelectorAll('.headline')) {
    el.style.fontSize = '';
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > 1736 && fs > 60) { fs -= 2; el.style.fontSize = `${fs}px`; }
  }
}

let cur = 0, navAt = 0, prevAct = null;
function go(n, instant = false) {
  n = Math.max(1, Math.min(7, n));
  if (n === cur) return;
  const from = cur;
  const A = acts[n - 1];
  if (from) { acts[from - 1].leave(n); acts[from - 1].el.classList.remove('on'); }
  pins.prev = from; pins.setAct(n);
  cur = n; navAt = performance.now();
  A.el.classList.add('on');
  if (instant || !from) world.setPose(A.pose);
  else world.moveTo(A.pose, A.ms && from === n - 1 ? A.ms : 1200);
  A.enter(from);
  pageBtns.forEach((b, i) => { b.classList.toggle('cur', i + 1 === n); if (i + 1 === n) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  try { history.replaceState(null, '', `#${n}`); } catch { location.hash = `#${n}`; }
  setTimeout(() => { if (cur === n) { pins.prev = null; } }, 1300);
}

window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const A = acts[cur - 1];
  if (A && A.key && A.key(e)) { e.preventDefault(); return; }
  const k = e.key;
  if (k === 'ArrowRight' || k === ' ' || k === 'PageDown') { e.preventDefault(); go(cur + 1); }
  else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); go(cur - 1); }
  else if (/^[1-7]$/.test(k)) go(+k);
  else if (k === 'f' || k === 'F') toggleFullscreen();
});
window.addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1), 10); if (n >= 1 && n <= 7) go(n); });
window.addEventListener('resize', fit);

const hashN = parseInt(location.hash.slice(1), 10);
const startAct = hashN >= 1 && hashN <= 7 ? hashN : 1;
fit();
go(startAct, true);
const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
fontsReady.then(() => { fitHeadlines(); pins.measure(); });
world.start(() => { pins.update(); });
setTimeout(() => pins.measure(), 1500); // 字体事件不可靠时的兜底

// 验收用（只读为主）
window.__app = {
  get act() { return cur; },
  get ready() { return world.ready; },
  get settled() { return world.ready && !world.busy && performance.now() - navAt > 1500; },
  probe: () => world.probe(),
  stats: () => ({ ...world.stats, low, shadows: world.renderer.shadowMap.enabled, pixelRatio: world.renderer.getPixelRatio() }),
  origins: () => acts[2].selected,
  hexagon: () => acts[3].state(),
  picker: () => ({ ...acts[4].state(), railRight: acts[4].railRight() }),
  fullscreen: () => ({ ...fsState, active: isFs(), pressed: fsBtn.getAttribute('aria-pressed') }),
};
}

if (world) boot(); else noWebGL();
