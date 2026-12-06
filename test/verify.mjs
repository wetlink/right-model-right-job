// 验收：node test/verify.mjs
// 用 Playwright 在 Chromium（本机 Google Chrome，channel: 'chrome'）和 WebKit 上，
// 分别以 1920×1080 和 1440×900 打开 dist/对的模型做对的事.html（file://，和双击打开同一种方式），
// 用真实按键从第 1 幕翻到第 7 幕，每幕等镜头停稳后截图到 shots/（绝对路径）。
// 检查：控制台报错、外部请求、标题与 data.js 一致且可见、三维画布非空白、文字不出舞台、
//       主要文字块不重叠、logo 正常（不裂图、不变形、全景 40 项都有）、第 3/4 幕的交互、
//       锚点刷新后留在原处、WebGL 上下文丢失后能恢复、?q=low 关掉阴影。
// 最后打印通过项数、截图张数与每张的生成时间。
import { chromium, webkit } from 'playwright';
import { mkdirSync, readdirSync, statSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = resolve(ROOT, 'shots');
const PAGE = pathToFileURL(resolve(ROOT, 'dist/对的模型做对的事.html')).href;
const D = await import(pathToFileURL(resolve(ROOT, 'src/data.js')).href);
const RUN_START = Date.now();
mkdirSync(SHOTS, { recursive: true });
for (const f of readdirSync(SHOTS)) if (f.endsWith('.png')) rmSync(resolve(SHOTS, f));

const HEADLINES = [D.PANORAMA.headline, D.FEEL.headline, D.ORIGINS.headline, D.HEXAGON.headline, D.PICKER.headline, D.AGENTS.headline, D.CLOSING.headline];
const KEYS = { 2: 'ArrowRight', 3: 'Space', 4: 'PageDown', 5: 'ArrowRight', 6: 'ArrowRight', 7: 'ArrowRight' };
const SMALL = ['grok', 'libtv', 'jimeng'];

let pass = 0, fail = 0;
const failures = [];
const fsNotes = [];
function check(tag, name, ok, detail = '') {
  if (ok) pass++;
  else { fail++; failures.push(`${tag} · ${name}${detail ? ' — ' + detail : ''}`); }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function settle(page) {
  await page.waitForTimeout(300);
  await page.waitForFunction(() => window.__app && window.__app.settled, null, { timeout: 25000 });
  await page.waitForTimeout(250);
}
async function shot(page, name) {
  const path = resolve(SHOTS, `${name}.png`);
  await page.screenshot({ path });
  return path;
}

// 在页面里做的版面检查：当前幕的文字是否都在舞台里、主要文字块是否互相重叠、logo 是否正常
async function layoutReport(page, n) {
  return page.evaluate(({ n, SMALL }) => {
    const sec = document.querySelector(`section.act[data-act="${n}"]`);
    const st = document.getElementById('stage').getBoundingClientRect();
    const s = st.width / 1920;
    const rectOf = (el) => {
      if (el.classList.contains('qbox')) {
        const rs = [...el.children].map((c) => c.getBoundingClientRect());
        return { left: Math.min(...rs.map((r) => r.left)), top: Math.min(...rs.map((r) => r.top)), right: Math.max(...rs.map((r) => r.right)), bottom: Math.max(...rs.map((r) => r.bottom)) };
      }
      return el.getBoundingClientRect();
    };
    // 1) 文字出舞台：所有带字的叶子元素
    const out = [];
    const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
    let t;
    while ((t = walker.nextNode())) {
      if (!t.textContent.trim()) continue;
      const el = t.parentElement;
      if (getComputedStyle(el).visibility === 'hidden') continue;
      const range = document.createRange(); range.selectNodeContents(t);
      for (const r of range.getClientRects()) {
        if (r.width < 1) continue;
        if (r.left < st.left - 1 || r.right > st.right + 1 || r.top < st.top - 1 || r.bottom > st.bottom + 1) out.push(`${t.textContent.trim().slice(0, 16)} @${Math.round(r.left)},${Math.round(r.top)}`);
      }
    }
    // 2) 主要文字块两两不重叠
    const blocks = [...sec.querySelectorAll('[data-block]')].filter((el) => el.textContent.trim()).map((el) => ({ el, r: rectOf(el), name: el.dataset.block + ':' + el.textContent.trim().slice(0, 10) }));
    const overlaps = [];
    for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
      const a = blocks[i].r, b = blocks[j].r;
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 1.5 * s && h > 1.5 * s) overlaps.push(`${blocks[i].name} × ${blocks[j].name} (${Math.round(w)}×${Math.round(h)})`);
    }
    // 3) logo：加载成功、方片是正方形、图标不变形
    const logos = [...sec.querySelectorAll('img[data-logo]')].map((img) => {
      const tile = img.parentElement;
      const r = img.getBoundingClientRect();
      return { name: img.dataset.logo, ok: img.complete && img.naturalWidth > 0, natural: img.naturalWidth + 'x' + img.naturalHeight, square: tile.offsetWidth === tile.offsetHeight && Math.abs(img.offsetWidth - img.offsetHeight) <= 0.5, disp: Math.round(Math.max(img.offsetWidth, img.offsetHeight) * 10) / 10, dispScreen: Math.round(r.width / s) };
    });
    // 全景：40 项都有 logo，图标边长 ≥ 44，小图不超过 56
    let pano = null;
    if (n === 1) {
      const items = [...sec.querySelectorAll('[data-item]')];
      pano = { items: items.length, withLogo: items.filter((it) => it.querySelector('img[data-logo]')).length, minIcon: Math.min(...logos.map((l) => l.disp)), smallMax: Math.max(...logos.filter((l) => SMALL.includes(l.name)).map((l) => l.disp)) };
    }
    // 右下角页码与全屏角标：不压住任何文字块，且点得到（不被翻页点击区挡住）
    const nav = document.querySelector('.nav').getBoundingClientRect();
    const navHits = blocks.filter((b) => { const a = b.r; return Math.min(a.right, nav.right) - Math.max(a.left, nav.left) > 0 && Math.min(a.bottom, nav.bottom) - Math.max(a.top, nav.top) > 0; }).map((b) => b.name);
    const navTop = [...document.querySelectorAll('.nav button')].every((btn) => { const r = btn.getBoundingClientRect(); return btn.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); });
    const navInStage = nav.left >= st.left && nav.right <= st.right + 1 && nav.bottom <= st.bottom + 1;
    // 盖章不能被挤成竖排（定宽后折行）
    const badStamps = [...sec.querySelectorAll('.stamp')].filter((el) => el.offsetHeight > el.offsetWidth).map((el) => el.textContent);
    const head = sec.querySelector('[data-role="headline"]');
    const hr = head.getBoundingClientRect();
    const visible = getComputedStyle(sec).opacity === '1' && getComputedStyle(sec).visibility === 'visible' && hr.width > 10 && hr.height > 10 && hr.top >= st.top - 1 && hr.bottom <= st.bottom + 1;
    return { head: head.textContent, visible, out, overlaps, logos, pano, badStamps, navHits, navTop, navInStage, blocks: blocks.length };
  }, { n, SMALL });
}

async function runConfig(bname, launcher, W, H) {
  const tag = `${bname}-${W}x${H}`;
  const browser = await launcher();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [], external = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('request', (r) => { const u = r.url(); if (!/^(file|data|blob|about):/.test(u)) external.push(u); });
  const shots = [];
  await page.goto(PAGE);
  await page.waitForFunction(() => window.__app && window.__app.ready, null, { timeout: 25000 });
  await settle(page);
  for (let n = 1; n <= 7; n++) {
    if (n > 1) { await page.keyboard.press(KEYS[n]); await settle(page); }
    const at = await page.evaluate(() => ({ act: __app.act, hash: location.hash }));
    check(tag, `第${n}幕 按键到位`, at.act === n && at.hash === `#${n}`, JSON.stringify(at));
    const L = await layoutReport(page, n);
    check(tag, `第${n}幕 标题与 data.js 一致`, L.head === HEADLINES[n - 1], L.head);
    check(tag, `第${n}幕 标题可见`, L.visible);
    const pr = await page.evaluate(() => __app.probe());
    check(tag, `第${n}幕 三维画布非空白且底色是纸色`, pr.ratio > 0.01 && pr.paper > 0.3, `非纸色 ${(pr.ratio * 100).toFixed(1)}%，纸色 ${(pr.paper * 100).toFixed(1)}%`);
    check(tag, `第${n}幕 文字不出舞台`, L.out.length === 0, L.out.slice(0, 4).join('; '));
    check(tag, `第${n}幕 主要文字块不重叠（${L.blocks} 块）`, L.overlaps.length === 0, L.overlaps.slice(0, 4).join('; '));
    const badLogo = L.logos.filter((l) => !l.ok || !l.square || l.natural !== '192x192');
    check(tag, `第${n}幕 盖章横排未折行`, L.badStamps.length === 0, L.badStamps.join());
    check(tag, `第${n}幕 页码与全屏角标不压文字、点得到、在舞台内`, L.navHits.length === 0 && L.navTop && L.navInStage, JSON.stringify({ hits: L.navHits, top: L.navTop, inStage: L.navInStage }));
    const curPg = await page.evaluate(() => document.querySelector('.nav .pg.cur')?.dataset.go);
    check(tag, `第${n}幕 当前页码加重`, curPg === String(n), String(curPg));
    if (L.logos.length) check(tag, `第${n}幕 logo 正常（${L.logos.length} 个，无裂图、无变形）`, badLogo.length === 0, JSON.stringify(badLogo.slice(0, 3)));
    if (n === 1) {
      const P = L.pano;
      check(tag, '全景 40 项每项都有 logo', P.items === 40 && P.withLogo === 40, JSON.stringify(P));
      check(tag, '全景图标边长 ≥ 44px（1920 设计尺寸）', P.minIcon >= 44, `最小 ${P.minIcon}`);
      check(tag, 'Grok / LibTV / 即梦 图标 ≤ 56px', P.smallMax <= 56, `最大 ${P.smallMax}`);
    }
    shots.push(await shot(page, `${tag}-${String(n).padStart(2, '0')}`));

    if (n === 3) {
      const s0 = await page.evaluate(() => __app.origins());
      check(tag, '第3幕 默认选中 defaultVendor', s0 === D.ORIGINS.defaultVendor, s0);
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(200);
      const s1 = await page.evaluate(() => __app.origins());
      check(tag, '第3幕 下方向键换选', s1 && s1 !== s0, `${s0} → ${s1}`);
      await page.click('.a3 .vlab[data-vendor="kimi"]');
      await page.waitForTimeout(300);
      const s2 = await page.evaluate(() => ({ sel: __app.origins(), brand: document.querySelector('.a3 [data-role="brand"]').textContent }));
      check(tag, '第3幕 点击换选一家（Kimi）且说明跟着换', s2.sel === 'kimi' && s2.brand === D.VENDORS.find((v) => v.id === 'kimi').brand, JSON.stringify(s2));
      const L2 = await layoutReport(page, 3);
      check(tag, '第3幕 换选后文字块不重叠', L2.overlaps.length === 0 && L2.out.length === 0, [...L2.overlaps, ...L2.out].slice(0, 3).join('; '));
      shots.push(await shot(page, `${tag}-03b-kimi`));
    }
    if (n === 5) {
      const g = await page.evaluate(() => {
        const st = document.getElementById('stage').getBoundingClientRect(), s = st.width / 1920;
        const guide = document.querySelector('.a5 .guide').getBoundingClientRect();
        const names = [...document.querySelectorAll('.a5 .ptag .vn')].map((el) => {
          const fs = parseFloat(getComputedStyle(el).fontSize);
          const m = new DOMMatrix(getComputedStyle(el.closest('.qbox > *') || el).transform);
          return fs * Math.hypot(m.a, m.b);
        });
        const P = __app.picker();
        return { guideLeft: (guide.left - st.left) / s, guideW: guide.width / s, railRight: P.railRight, minName: Math.min(...names), count: names.length, P };
      });
      check(tag, '第5幕 19 张吊牌', g.count === D.PICKER.items.length, String(g.count));
      check(tag, '第5幕 吊牌型号名 ≥ 20px（1920 设计尺寸）', g.minName >= 19.5, `最小 ${g.minName.toFixed(1)}px`);
      check(tag, '第5幕 挂杆不碰右边文字区，文字区宽 ≥ 520', g.railRight < g.guideLeft - 8 && g.guideW >= 520, `杆右端 ${g.railRight.toFixed(0)}，文字区左 ${g.guideLeft.toFixed(0)}，宽 ${g.guideW.toFixed(0)}`);
      check(tag, '第5幕 刚进来不选任何一行、19 张都正常', g.P.sel === null && g.P.tags.every((t) => t.state === 'normal' && t.op === 1), JSON.stringify(g.P.tags.filter((t) => t.state !== 'normal')));
      const row = 3, picks = D.PICKER.guide[row].picks;
      await page.click(`.a5 .grow[data-row="${row}"]`);
      await settle(page);
      const P1 = await page.evaluate(() => __app.picker());
      const lit = P1.tags.filter((t) => t.state === 'lit');
      check(tag, `第5幕 点“${D.PICKER.guide[row].when}”：对应吊牌点亮在前`, P1.sel === row && lit.map((t) => t.n).sort().join() === [...picks].sort().join() && lit.every((t) => t.op === 1 && t.z > 3), JSON.stringify(lit));
      check(tag, '第5幕 其余吊牌退后变淡', P1.tags.filter((t) => t.state !== 'lit').every((t) => t.state === 'dim' && t.op <= 0.3 && t.z < 0), '');
      const litTxt = await page.evaluate((names) => names.map((n) => getComputedStyle(document.querySelector(`.a5 .ptag[data-n="${n}"]`)).opacity), picks);
      check(tag, '第5幕 点亮吊牌上的字不变淡', litTxt.every((o) => +o > 0.99), litTxt.join());
      const L5 = await layoutReport(page, 5);
      check(tag, '第5幕 点亮后文字不出舞台', L5.out.length === 0, L5.out.slice(0, 3).join('; '));
      shots.push(await shot(page, `${tag}-05b-lit-code`));
      await page.click(`.a5 .grow[data-row="${row}"]`);
      await settle(page);
      const P2 = await page.evaluate(() => __app.picker());
      check(tag, '第5幕 再点一次恢复', P2.sel === null && P2.tags.every((t) => t.state === 'normal' && t.op === 1 && t.z === 0), '');
      await page.click('.a5 .grow[data-row="4"]');
      await settle(page);
      const P3 = await page.evaluate(() => __app.picker());
      check(tag, '第5幕 点兜底“实在拿不准”点亮“均衡”', P3.tags.filter((t) => t.state === 'lit').map((t) => t.n).join() === D.PICKER.fallbacks[0].picks.join(), '');
      shots.push(await shot(page, `${tag}-05c-lit-fallback`));
      await page.keyboard.press('ArrowDown'); await page.waitForTimeout(150);
      const k1 = await page.evaluate(() => __app.picker().sel);
      await page.keyboard.press('Escape'); await settle(page);
      const k2 = await page.evaluate(() => __app.picker());
      check(tag, '第5幕 下方向键移到下一行、Esc 恢复', k1 === 5 && k2.sel === null && k2.tags.every((t) => t.state === 'normal'), `${k1} → ${k2.sel}`);
    }
    if (n === 4) {
      const st0 = await page.evaluate(() => __app.hexagon());
      check(tag, '第4幕 默认三家', [...st0.selected].sort().join() === [...D.HEXAGON.defaultVendors].sort().join(), st0.selected.join());
      await page.click('.a4 .vi[data-vendor="deepseek"]');
      await settle(page);
      const st1 = await page.evaluate(() => __app.hexagon());
      check(tag, '第4幕 减一家（DeepSeek）', st1.selected.length === 2 && !st1.selected.includes('deepseek'), st1.selected.join());
      await page.click('.a4 .vi[data-vendor="kimi"]');
      await settle(page);
      const st2 = await page.evaluate(() => __app.hexagon());
      check(tag, '第4幕 加一家（Kimi）', st2.selected.length === 3 && st2.selected.includes('kimi'), st2.selected.join());
      const nullClick = await page.$('.a4 .vi[data-vendor="step"].off');
      check(tag, '第4幕 没有分数的两家置灰', !!nullClick && !!(await page.$('.a4 .vi[data-vendor="mimo"].off')));
      await page.click('.a4 .ax[data-axis="code"]');
      await settle(page);
      const st3 = await page.evaluate(() => __app.hexagon());
      const k = D.AXES.findIndex((a) => a.id === 'code');
      const rank = (pool) => pool.filter((v) => v.scores).map((v, i) => ({ id: v.id, s: v.scores[k], i })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 3).map((r) => r.id);
      const expO = rank(D.VENDORS.filter((v) => v.group === 'overseas')), expW = rank(D.VENDORS.filter((v) => v.inWorkBuddy));
      const got = Object.fromEntries(st3.pick.map((g) => [g.group, g.ids]));
      check(tag, '第4幕 点场景“编程”出现对应名单', st3.axis === 'code' && got.overseas?.join() === expO.join() && got.workbuddy?.join() === expW.join(), JSON.stringify(got) + ' 期望 ' + expO + ' / ' + expW);
      const L2 = await layoutReport(page, 4);
      check(tag, '第4幕 交互后文字不出舞台、不重叠', L2.overlaps.length === 0 && L2.out.length === 0, [...L2.overlaps, ...L2.out].slice(0, 3).join('; '));
      check(tag, '第4幕 名单里 logo 正常', L2.logos.every((l) => l.ok && l.square), '');
      shots.push(await shot(page, `${tag}-04b-code`));
    }
  }
  // 页码点着跳转
  await page.click('.nav .pg[data-go="4"]'); await settle(page);
  check(tag, '点页码 4 到第 4 幕', (await page.evaluate(() => __app.act)) === 4);
  await page.click('.nav .pg[data-go="1"]'); await settle(page);
  check(tag, '点页码 1 回到第 1 幕', (await page.evaluate(() => __app.act)) === 1);
  await page.click('.nav .pg[data-go="7"]'); await settle(page);
  check(tag, '点页码 7 到第 7 幕', (await page.evaluate(() => __app.act)) === 7);
  // 全屏角标：点击确实发出了全屏请求；能进全屏的环境里再验证按钮状态和退出
  await page.click('.nav .fs'); await page.waitForTimeout(700);
  const fs1 = await page.evaluate(() => __app.fullscreen());
  let fsNote = `请求 ${fs1.requests} 次，结果 ${fs1.last}，全屏中 ${fs1.active}，按钮 aria-pressed=${fs1.pressed}`;
  let fsOk = fs1.requests >= 1 && (fs1.active ? fs1.pressed === 'true' : fs1.pressed === 'false');
  if (fs1.active) {
    await page.click('.nav .fs'); await page.waitForTimeout(700);
    const fs2 = await page.evaluate(() => __app.fullscreen());
    fsOk = fsOk && !fs2.active && fs2.pressed === 'false';
    fsNote += `；再点后全屏中 ${fs2.active}，按钮 ${fs2.pressed}`;
  }
  check(tag, '全屏角标可点、按钮状态与实际一致', fsOk, fsNote);
  fsNotes.push(`${tag}: ${fsNote}`);
  check(tag, '点控件后仍在第 7 幕（没被边缘翻页区抢走）', (await page.evaluate(() => __app.act)) === 7);
  // 反向键、数字直达、锚点刷新后留在原处
  await page.keyboard.press('ArrowLeft'); await settle(page);
  check(tag, '左方向键回上一幕', (await page.evaluate(() => __app.act)) === 6);
  await page.keyboard.press('PageUp'); await settle(page);
  check(tag, '上翻页回上一幕', (await page.evaluate(() => __app.act)) === 5);
  await page.keyboard.press('3'); await settle(page);
  check(tag, '数字键直达第3幕', (await page.evaluate(() => __app.act)) === 3);
  await page.reload();
  await page.waitForFunction(() => window.__app && window.__app.ready, null, { timeout: 25000 });
  await settle(page);
  check(tag, '刷新后留在 #3', (await page.evaluate(() => [__app.act, location.hash].join())) === '3,#3');
  // 右边缘点击区翻页
  await page.mouse.click(W - 8, Math.round(H * 0.5));
  await settle(page);
  check(tag, '右边缘点击翻到下一幕', (await page.evaluate(() => __app.act)) === 4);
  // WebGL 上下文丢失 → 恢复
  const lost = await page.evaluate(async () => {
    const gl = document.getElementById('gl').getContext('webgl2') || document.getElementById('gl').getContext('webgl');
    const ext = gl && gl.getExtension('WEBGL_lose_context');
    if (!ext) return { skipped: true };
    ext.loseContext();
    await new Promise((r) => setTimeout(r, 400));
    const during = __app.probe();
    ext.restoreContext();
    await new Promise((r) => setTimeout(r, 1200));
    const a = __app.probe();
    return { during: during.ratio, after: a.ratio, paper: a.paper, stats: __app.stats() };
  });
  check(tag, 'WebGL 上下文丢失后恢复并重画', !lost.skipped && lost.after > 0.01 && lost.paper > 0.3 && lost.stats.restored >= 1, JSON.stringify(lost));
  shots.push(await shot(page, `${tag}-04c-after-context-restore`));
  check(tag, '全程无控制台报错', errors.length === 0, errors.slice(0, 3).join(' | '));
  check(tag, '全程无外部请求', external.length === 0, external.slice(0, 3).join(' | '));
  await ctx.close();

  // ?q=low：关掉阴影，像素比 1
  const ctx2 = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  const p2 = await ctx2.newPage();
  const err2 = [];
  p2.on('console', (m) => { if (m.type() === 'error') err2.push(m.text()); });
  p2.on('pageerror', (e) => err2.push(e.message));
  await p2.goto(PAGE + '?q=low#2');
  await p2.waitForFunction(() => window.__app && window.__app.ready, null, { timeout: 25000 });
  await settle(p2);
  const st = await p2.evaluate(() => { const pr = __app.probe(); return { ...__app.stats(), probe: pr.ratio, paper: pr.paper, act: __app.act }; });
  check(tag, '?q=low 关阴影、像素比 1、画面正常', st.low && !st.shadows && st.pixelRatio === 1 && st.probe > 0.01 && st.paper > 0.3 && st.act === 2 && err2.length === 0, JSON.stringify(st));
  const lowStamps = await p2.evaluate(() => [...document.querySelectorAll('section.act.on .stamp')].filter((el) => el.offsetHeight > el.offsetWidth).length);
  check(tag, '?q=low（像素比 2 的屏）盖章横排未折行', lowStamps === 0, String(lowStamps));
  shots.push(await shot(p2, `${tag}-low-02`));
  await ctx2.close();
  await browser.close();
  return shots;
}

const CONFIGS = [
  ['chromium', () => chromium.launch({ channel: 'chrome' })],
  ['webkit', () => webkit.launch()],
];
const all = [];
for (const [bname, launcher] of CONFIGS) {
  for (const [W, H] of [[1920, 1080], [1440, 900]]) {
    const t0 = Date.now();
    try { all.push(...(await runConfig(bname, launcher, W, H))); }
    catch (e) { fail++; failures.push(`${bname}-${W}x${H} · 运行中断 — ${e.message.split('\n')[0]}`); }
    console.log(`${bname} ${W}x${H} 跑完，用时 ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
}

// 三维画面起不来的电脑（这里用关掉 WebGL 的 Chrome 模拟）：要看到一句说明，而不是白屏
{
  const tag = 'chromium-无WebGL';
  const t0 = Date.now();
  try {
    const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-3d-apis'] });
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    const uncaught = [], external = [];
    page.on('pageerror', (e) => uncaught.push(String(e)));
    page.on('request', (r) => { const u = r.url(); if (!/^(file|data|blob|about):/.test(u)) external.push(u); });
    await page.goto(PAGE);
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => {
      const vis = (el) => { if (!el) return false; const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.left >= 0 && b.right <= innerWidth + 1 && getComputedStyle(el).visibility === 'visible'; };
      const head = document.querySelector('body.nogl .headline'), body = document.querySelector('body.nogl .nogl-body');
      const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
      return { head: head && head.textContent, body: body && body.textContent, headVisible: vis(head), bodyVisible: vis(body), flag: !!(window.__app && window.__app.noWebGL), glOff: !gl };
    });
    check(tag, '这一趟 WebGL 确实是关着的', r.glOff);
    check(tag, '说明的标题与 data.js 一致并且可见', r.head === D.META.noWebGL.headline && r.headVisible, JSON.stringify(r));
    check(tag, '说明的正文与 data.js 一致并且可见', r.body === D.META.noWebGL.body && r.bodyVisible);
    check(tag, '没有未捕获的脚本错误', uncaught.length === 0, uncaught.slice(0, 2).join(' | '));
    check(tag, '没有外部请求', external.length === 0, external.slice(0, 2).join(' | '));
    all.push(await shot(page, 'chromium-1920x1080-no-webgl'));
    await browser.close();
  } catch (e) { fail++; failures.push(`${tag} · 运行中断 — ${e.message.split('\n')[0]}`); }
  console.log(`${tag} 跑完，用时 ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

console.log('\n—— 结果 ——');
console.log(`通过 ${pass} 项，未通过 ${fail} 项`);
for (const f of failures) console.log('  未通过：' + f);
const files = readdirSync(SHOTS).filter((f) => f.endsWith('.png')).sort();
const fresh = files.filter((f) => statSync(resolve(SHOTS, f)).mtimeMs >= RUN_START);
console.log('\n全屏验证：'); for (const f of fsNotes) console.log('  ' + f);
console.log(`\n截图 ${files.length} 张（本趟生成 ${fresh.length} 张），目录 ${SHOTS}`);
console.log(`本趟开始于 ${new Date(RUN_START).toLocaleString('zh-CN', { hour12: false })}`);
for (const f of files) console.log(`  ${new Date(statSync(resolve(SHOTS, f)).mtimeMs).toLocaleString('zh-CN', { hour12: false })}  ${resolve(SHOTS, f)}`);
process.exit(fail || fresh.length !== files.length ? 1 : 0);
