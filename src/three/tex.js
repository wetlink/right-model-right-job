// 程序生成的贴图：线面、木纹、亚麻、牛皮纸、软尺、接触阴影。不下载任何素材。
import * as THREE from 'three';

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function finish(c, { repeat = true, srgb = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = aniso;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
// 平滑的一维噪声（周期 n）
function noise1(r, n) {
  const k = Array.from({ length: n }, r);
  return (x) => {
    const i = Math.floor(x) % n, f = x - Math.floor(x), j = (i + 1) % n;
    const s = f * f * (3 - 2 * f);
    return k[(i + n) % n] * (1 - s) + k[j] * s;
  };
}

// 缠好的线：一道一道的线圈沿 v 方向排开，每道中间亮、两边暗；同一道线沿圆周有极轻的明暗起伏
export function windingTexture() {
  const W = 256, N = 160, P = 4, H = N * P;
  const c = cv(W, H), g = c.getContext('2d');
  const img = g.createImageData(W, H), d = img.data;
  const r = rng(11);
  const rows = Array.from({ length: N }, () => ({ base: 0.86 + 0.1 * (r() - 0.5), n: noise1(r, 12), shift: r() * 0.9 }));
  for (let y = 0; y < H; y++) {
    const row = rows[Math.floor(y / P)], f = (y % P + 0.5) / P;
    const prof = Math.pow(Math.sin(Math.PI * f), 0.55);
    for (let x = 0; x < W; x++) {
      const along = 0.94 + 0.06 * row.n((x / W) * 12);
      const fib = 0.97 + 0.03 * Math.sin((x + row.shift * 40) * 0.9 + y);
      const v = Math.min(1, row.base * (0.5 + 0.5 * prof) * along * fib);
      const i = (y * W + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = Math.round(v * 255); d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return finish(c, { srgb: false });
}

// 搓捻的线（管子用）：斜向的捻纹
export function twistTexture() {
  const W = 64, H = 64, c = cv(W, H), g = c.getContext('2d');
  const img = g.createImageData(W, H), d = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = ((x + y * 1.0) / 16) % 1;
    const v = 0.72 + 0.28 * Math.pow(Math.sin(Math.PI * p), 0.6);
    const i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = Math.round(v * 255); d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return finish(c, { srgb: false, aniso: 4 });
}

// 浅色桦木：顺着轴向的细纹
export function woodTexture(seed = 3, tone = [226, 203, 165]) {
  const W = 512, H = 512, c = cv(W, H), g = c.getContext('2d');
  const r = rng(seed);
  const img = g.createImageData(W, H), d = img.data;
  const n1 = noise1(r, 64), n2 = noise1(r, 23), n3 = noise1(r, 9);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wob = x / W * 64 + 1.6 * n3(y / H * 9);
    const grain = 0.5 + 0.5 * Math.sin(wob * 6.283 * 0.9 + n2(y / H * 23) * 3);
    const v = 0.9 + 0.07 * n1(wob) - 0.07 * Math.pow(grain, 6) + 0.02 * (r() - 0.5);
    const i = (y * W + x) * 4;
    d[i] = tone[0] * v; d[i + 1] = tone[1] * v; d[i + 2] = tone[2] * v; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return finish(c);
}

// 平纹亚麻：经纬一上一下，每根纱有自己的粗细与色差（竹节）
export function linenTexture() {
  const S = 512, C = 8, N = S / C, c = cv(S, S), g = c.getContext('2d');
  const r = rng(5);
  const warp = Array.from({ length: N }, () => ({ t: 0.93 + 0.1 * (r() - 0.5), n: noise1(r, 16) }));
  const weft = Array.from({ length: N }, () => ({ t: 0.93 + 0.1 * (r() - 0.5), n: noise1(r, 16) }));
  const img = g.createImageData(S, S), d = img.data;
  const base = [232, 223, 205];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const cx = Math.floor(x / C), cy = Math.floor(y / C), fx = (x % C + 0.5) / C, fy = (y % C + 0.5) / C;
    let v;
    if ((cx + cy) & 1) { const w = warp[cx]; v = w.t * (0.78 + 0.22 * Math.sin(Math.PI * fx)) * (0.95 + 0.08 * w.n(y / S * 16)); }
    else { const w = weft[cy]; v = w.t * (0.78 + 0.22 * Math.sin(Math.PI * fy)) * (0.95 + 0.08 * w.n(x / S * 16)); }
    v *= 0.985 + 0.03 * (r() - 0.5);
    const i = (y * S + x) * 4;
    d[i] = Math.min(255, base[0] * v); d[i + 1] = Math.min(255, base[1] * v); d[i + 2] = Math.min(255, base[2] * v); d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return finish(c);
}

// 牛皮纸：底色加纤维短纹
export function kraftTexture() {
  const S = 512, c = cv(S, S), g = c.getContext('2d');
  const r = rng(9);
  const img = g.createImageData(S, S), d = img.data;
  const n = noise1(r, 32);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const v = 0.96 + 0.04 * n((x + y * 0.7) / S * 32) + 0.05 * (r() - 0.5);
    const i = (y * S + x) * 4;
    d[i] = 205 * v; d[i + 1] = 172 * v; d[i + 2] = 124 * v; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  for (let k = 0; k < 2600; k++) {
    const x = r() * S, y = r() * S, a = r() * Math.PI, l = 3 + r() * 14;
    g.strokeStyle = r() < 0.5 ? `rgba(120,88,50,${0.08 + r() * 0.12})` : `rgba(240,218,180,${0.1 + r() * 0.15})`;
    g.lineWidth = 0.6 + r() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  return finish(c);
}

// 软尺：奶油色布带，包边，两侧月刻度，年份处长刻度（数字由 HTML 叠印）
export function tapeTexture(months) {
  const pxm = 48, W = months * pxm + 2, H = 96, c = cv(W, H), g = c.getContext('2d');
  const r = rng(13);
  g.fillStyle = '#F1E9D2'; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(150,130,90,${r() * 0.05})`; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1); }
  g.fillStyle = 'rgba(120,100,70,0.22)'; g.fillRect(0, 0, W, 3); g.fillRect(0, H - 3, W, 3);
  g.fillStyle = '#1B1A18';
  for (let m = 0; m <= months; m++) {
    const x = 1 + m * pxm;
    const year = m % 12 === 0, half = m % 6 === 0;
    const L = year ? 40 : half ? 22 : 14;
    const w = year ? 3 : 2;
    g.fillRect(x - w / 2, 3, w, L);
    if (!year) g.fillRect(x - w / 2, H - 3 - L, w, L);
    // 半月细刻度
    if (m < months) { g.fillRect(x + pxm / 2 - 0.75, 3, 1.5, 8); g.fillRect(x + pxm / 2 - 0.75, H - 11, 1.5, 8); }
  }
  // 年份处下沿一枚红色小三角，裁缝软尺的老样子
  g.fillStyle = '#B4342B';
  for (let m = 0; m <= months; m += 12) { const x = 1 + m * pxm; g.beginPath(); g.moveTo(x - 6, H - 3); g.lineTo(x + 6, H - 3); g.lineTo(x, H - 14); g.fill(); }
  const t = finish(c, { repeat: false });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// 接触阴影：径向渐变
export function blobTexture() {
  const S = 128, c = cv(S, S), g = c.getContext('2d');
  const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grd.addColorStop(0, 'rgba(0,0,0,1)');
  grd.addColorStop(0.35, 'rgba(0,0,0,0.55)');
  grd.addColorStop(0.7, 'rgba(0,0,0,0.12)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}
