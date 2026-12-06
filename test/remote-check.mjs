// 别的机器上的冒烟检查。不依赖任何包，只要 Node 22 以上和一个 Chromium 内核的浏览器（Edge、Chrome）。
//
//   node remote-check.mjs --browser <浏览器可执行文件> --page <页面地址> --out <输出目录> [--port 9338] [--gpu low|high]
//
// 它自己起一个无界面的浏览器（用输出目录里的临时用户目录，不碰机器上已经开着的浏览器），
// 用真实按键把七幕翻一遍，每幕截一张图，并报告：显卡、帧间隔、WebGL 上下文丢失次数、
// 控制台报错、外部请求、画布是否空白、内嵌字体是否生效。跑完自己关掉浏览器、删掉临时用户目录。
// 报告同时写进 <输出目录>/report.txt（UTF-8），方便经 SSH 取回时不乱码。
// 它不替代 verify.mjs，只回答“这台机器上能不能正常放”。
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import http from 'node:http';

const opt = (name, def = null) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : def; };
const BROWSER = opt('--browser'), PAGE = opt('--page');
const OUT = resolve(opt('--out', 'remote-check-out'));
const PORT = Number(opt('--port', '9338'));
const GPU = opt('--gpu');
if (!BROWSER || !PAGE) { console.error('usage: node remote-check.mjs --browser <exe> --page <url> --out <dir>'); process.exit(2); }
mkdirSync(OUT, { recursive: true });
const RUN_START = Date.now();
const PROFILE = join(OUT, 'profile');

const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };
let pass = 0, fail = 0;
const failures = [];
function check(name, ok, detail = '') {
  if (ok) pass++;
  else { fail++; failures.push(`${name}${detail ? ' — ' + detail : ''}`); }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const getJSON = (url) => new Promise((res, rej) => {
  http.get(url, (r) => { let b = ''; r.on('data', (c) => (b += c)); r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } }); }).on('error', rej);
});

const flags = ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--disable-extensions', '--window-size=1920,1080'];
if (GPU === 'low') flags.push('--force_low_power_gpu');
if (GPU === 'high') flags.push('--force_high_performance_gpu');
// --extra 透传别的启动参数，逗号分隔。例：--extra --use-angle=swiftshader,--enable-unsafe-swiftshader（软件渲染）
if (opt('--extra')) flags.push(...opt('--extra').split(',').filter(Boolean));
const child = spawn(BROWSER, [...flags, 'about:blank'], { stdio: 'ignore' });
let childExited = false;
child.on('exit', () => { childExited = true; });

async function shutdown(code) {
  for (let i = 0; i < 25 && !childExited; i++) await wait(200);
  if (!childExited) { try { child.kill(); } catch {} await wait(500); }
  try { rmSync(PROFILE, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }); } catch {}
  writeFileSync(join(OUT, 'report.txt'), lines.join('\n') + '\n', 'utf8');
  process.exit(code);
}

let info = null;
for (let i = 0; i < 100 && !info; i++) { try { info = await getJSON(`http://127.0.0.1:${PORT}/json/version`); } catch { await wait(200); } }
if (!info) { say('浏览器的调试端口没有起来'); await shutdown(1); }
say(`浏览器：${info.Browser}`);

const ws = new WebSocket(info.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('连不上调试端口')); });
let seq = 0;
const pending = new Map();
const listeners = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id) { const p = pending.get(m.id); pending.delete(m.id); if (p) (m.error ? p.rej(new Error(m.error.message)) : p.res(m.result)); }
  else for (const fn of listeners) fn(m);
};
const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
  const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, sessionId }));
});

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
const errors = [], external = [];
listeners.push((m) => {
  if (m.sessionId !== sessionId) return;
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || '异常');
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text);
  if (m.method === 'Network.requestWillBeSent') { const u = m.params.request.url; if (!/^(file|data|blob|about):/.test(u)) external.push(u); }
});
await S('Page.enable'); await S('Runtime.enable'); await S('Network.enable'); await S('Log.enable');
await S('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await S('Page.bringToFront');

async function ev(expression) {
  const r = await S('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
async function waitFor(expression, timeout = 30000) {
  const t = Date.now();
  while (Date.now() - t < timeout) { try { if (await ev(expression)) return true; } catch {} await wait(200); }
  return false;
}
async function settle() { await wait(300); const ok = await waitFor('window.__app && window.__app.settled'); await wait(250); return ok; }
async function key(k, vk) {
  await S('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code: k, windowsVirtualKeyCode: vk });
  await S('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: vk });
}

// 显卡：在空白页里另开一个上下文问，不碰演示页自己的那个
const gpu = await ev(`(() => {
  const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
  if (!gl) return { ok: false, ua: navigator.userAgent };
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return { ok: true, renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), ua: navigator.userAgent };
})()`);
say(`显卡：${gpu.ok ? gpu.renderer : '拿不到 WebGL'}`);
say(`UA：${gpu.ua}`);
check('能创建 WebGL 上下文', gpu.ok);
check('用的是真显卡（不是软件渲染）', gpu.ok && !/SwiftShader|llvmpipe|Basic Render/i.test(gpu.renderer), gpu.renderer);

const t0 = Date.now();
await S('Page.navigate', { url: PAGE });
const ready = await waitFor('window.__app && window.__app.ready');
check('三维场景就绪', ready);
if (!ready) {
  say('30 秒内三维场景没有就绪');
  const png = await S('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, 'not-ready.png'), Buffer.from(png.data, 'base64'));
  for (const e of errors.slice(0, 5)) say(`  报错：${e}`);
  try { await send('Browser.close'); } catch {}
  await shutdown(1);
}
say(`从打开到三维场景就绪：${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
await settle();

const shots = [];
for (let n = 1; n <= 7; n++) {
  let fr = null;
  if (n > 1) {
    // 翻页的 1.3 秒里数帧
    await ev(`(() => { const ts = []; window.__rc = ts; const tick = (t) => { ts.push(t); if (ts.length < 600 && window.__rc === ts) requestAnimationFrame(tick); }; requestAnimationFrame(tick); return true; })()`);
    await key('ArrowRight', 39);
    await wait(1300);
    fr = await ev(`(() => { const ts = window.__rc || []; window.__rc = null; const d = ts.slice(1).map((t, i) => t - ts[i]); return { n: d.length, avg: d.reduce((a, b) => a + b, 0) / Math.max(1, d.length), max: d.length ? Math.max(...d) : 0 }; })()`);
    await settle();
  }
  const at = await ev(`({ act: __app.act, hash: location.hash, head: (document.querySelector('section.act.on .headline') || {}).textContent || '' })`);
  check(`第${n}幕 按键到位`, at.act === n && at.hash === `#${n}`, JSON.stringify(at));
  const pr = await ev('__app.probe()');
  check(`第${n}幕 三维画布非空白且底色是纸色`, pr.ratio > 0.01 && pr.paper > 0.3, `非纸色 ${((pr.ratio || 0) * 100).toFixed(1)}%，纸色 ${((pr.paper || 0) * 100).toFixed(1)}%`);
  const fontOk = await ev(`[...document.fonts].some((f) => /RM Sans/.test(f.family) && f.status === 'loaded')`);
  check(`第${n}幕 内嵌字体已生效`, fontOk);
  const png = await S('Page.captureScreenshot', { format: 'png' });
  const path = join(OUT, `act-${n}.png`);
  writeFileSync(path, Buffer.from(png.data, 'base64'));
  shots.push(path);
  say(`第 ${n} 幕：${at.head.trim() || '(标题未取到)'}${fr ? `　翻页 ${fr.n} 帧，平均 ${fr.avg.toFixed(1)} 毫秒，最慢 ${fr.max.toFixed(0)} 毫秒` : ''}`);
  if (fr) check(`翻到第${n}幕 不低于约 30 帧`, fr.n > 0 && fr.avg <= 34, `平均 ${fr.avg.toFixed(1)} 毫秒`);
}

const st = await ev('__app.stats()');
say(`上下文丢失 ${st.lost} 次，恢复 ${st.restored} 次；阴影 ${st.shadows ? '开' : '关'}；像素比 ${st.pixelRatio}`);
check('上下文丢了都恢复了', st.lost === st.restored, JSON.stringify(st));
check('没有控制台报错', errors.length === 0, errors.slice(0, 3).join(' | '));
check('没有外部请求', external.length === 0, external.slice(0, 3).join(' | '));

try { await send('Browser.close'); } catch {}
say('');
say(`通过 ${pass} 项，未通过 ${fail} 项`);
for (const f of failures) say(`  未通过：${f}`);
say(`截图 ${shots.length} 张（本趟开始于 ${new Date(RUN_START).toISOString()}）：`);
for (const p of shots) { const s = statSync(p); say(`  ${p}  ${new Date(s.mtimeMs).toISOString()}  ${s.mtimeMs >= RUN_START ? '本趟' : '旧的！'}`); }
await shutdown(fail ? 1 : 0);
