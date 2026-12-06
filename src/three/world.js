// 三维舞台：渲染器、相机、灯、按需渲染、镜头滑动、投影到舞台坐标、WebGL 上下文丢失后重建。
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { blobTexture } from './tex.js';

export const SW = 1920, SH = 1080;
const PAPER = 0xF6F4EF;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// 镜头姿态：看向 target，距离 dist，仰角 elev，方位角 azim（度），视场 fov
export function poseCamera(cam, p) {
  const e = THREE.MathUtils.degToRad(p.elev), a = THREE.MathUtils.degToRad(p.azim);
  const t = new THREE.Vector3(...p.target);
  cam.position.set(t.x + p.dist * Math.cos(e) * Math.sin(a), t.y + p.dist * Math.sin(e), t.z + p.dist * Math.cos(e) * Math.cos(a));
  cam.fov = p.fov;
  cam.up.set(0, 1, 0);
  cam.lookAt(t);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
}
function lerpPose(a, b, t) {
  const L = (x, y) => x + (y - x) * t;
  return { target: a.target.map((v, i) => L(v, b.target[i])), dist: L(a.dist, b.dist), elev: L(a.elev, b.elev), azim: L(a.azim, b.azim), fov: L(a.fov, b.fov) };
}

export class World {
  constructor(canvas, { low = false } = {}) {
    this.canvas = canvas;
    this.low = low;
    this.anims = new Set();
    this.frameHooks = new Set();
    this.lost = false;
    this.ready = false;
    this.stats = { lost: 0, restored: 0, frames: 0 };
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'default' });
    const r = this.renderer;
    r.setClearColor(PAPER, 1);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = !low;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.shadowMap.autoUpdate = true;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, SW / SH, 2, 2000);
    this.design = new THREE.PerspectiveCamera(30, SW / SH, 2, 2000); // 只用来按画面排版，不带窗口偏移

    // 主光：左上前方的窗光，柔和阴影；跟着镜头的注视点平移
    this.sun = new THREE.DirectionalLight(0xFFF4E6, 2.1);
    this.sunDir = new THREE.Vector3(-0.55, 1.0, 0.62).normalize();
    this.sun.castShadow = !low;
    const sc = this.sun.shadow.camera;
    Object.assign(sc, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 400 });
    sc.updateProjectionMatrix();
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.radius = 9;
    this.sun.shadow.blurSamples = 16;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun, this.sun.target);
    this.fill = new THREE.HemisphereLight(0xFFFFFF, 0xE9E2D4, 0.35);
    this.scene.add(this.fill);
    this.scene.environmentIntensity = 0.55;

    // 台面：就是纸色背景本身，只接阴影
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShadowMaterial({ color: 0x3A2E22, opacity: 0.2 }));
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.receiveShadow = true;
    this.floor.renderOrder = -2;
    this.scene.add(this.floor);
    this.blobTex = blobTexture();

    this.onLost = (e) => { e.preventDefault(); this.lost = true; this.stats.lost++; };
    this.onRestored = () => {
      this.stats.restored++;
      // 等上下文稳定两帧再重建环境贴图并重画（render target 的内容随上下文一起丢了）
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (this.renderer.getContext().isContextLost()) return;
        this.lost = false;
        // three 重建上下文时清屏色回到默认的黑色，要重新设回纸色
        this.renderer.setClearColor(PAPER, 1);
        this.buildEnvironment(true);
        this.invalidate();
      }));
    };
    canvas.addEventListener('webglcontextlost', this.onLost, false);
    canvas.addEventListener('webglcontextrestored', this.onRestored, false);

    this.pose = null;
    this.tween = null;
    this.layout = { s: 1, ox: 0, oy: 0, w: SW, h: SH };
    this.raf = 0;
    this.tick = this.tick.bind(this);
    this.last = performance.now();
  }

  // 首次 GPU 工作推迟到上下文稳定之后
  start(done) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const gl = this.renderer.getContext();
      if (gl.isContextLost()) { this.lost = true; return; }
      this.buildEnvironment();
      try { this.renderer.compile(this.scene, this.camera); } catch (e) { if (!gl.isContextLost()) throw e; }
      this.ready = true;
      this.invalidate();
      done && done();
    }));
  }

  buildEnvironment(afterLoss = false) {
    // 上下文丢过之后，旧的 render target 属于旧上下文，不能再 dispose（WebKit 会报 INVALID_OPERATION）
    if (this.envRT && !afterLoss) this.envRT.dispose();
    this.envRT = null;
    const pm = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.envRT = pm.fromScene(room, 0.04);
    this.scene.environment = this.envRT.texture;
    room.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    pm.dispose();
  }

  resize(winW, winH) {
    const s = Math.min(winW / SW, winH / SH);
    const ox = (winW - SW * s) / 2, oy = (winH - SH * s) / 2;
    this.layout = { s, ox, oy, w: winW, h: winH };
    this.renderer.setPixelRatio(this.low ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(winW, winH, false);
    this.camera.aspect = SW / SH;
    this.camera.setViewOffset(SW * s, SH * s, -ox, -oy, winW, winH);
    this.camera.updateProjectionMatrix();
    this.invalidate();
  }

  // —— 镜头 ——
  setPose(p) { this.pose = p; this.tween = null; this.applyPose(p); this.invalidate(); }
  moveTo(p, ms = 1200) {
    if (!this.pose) return this.setPose(p);
    this.tween = { from: this.pose, to: p, t0: performance.now(), ms };
    this.invalidate();
  }
  applyPose(p) {
    poseCamera(this.camera, p);
    this.camera.updateProjectionMatrix();
    const t = new THREE.Vector3(...p.target);
    this.sun.target.position.copy(t);
    this.sun.position.copy(t).addScaledVector(this.sunDir, 160);
    this.sun.target.updateMatrixWorld();
  }
  get moving() { return !!this.tween; }

  // 按画面排版：舞台坐标 (sx, sy) 落到某个平面上的世界坐标
  designFor(p) { poseCamera(this.design, p); return this.design; }
  unproject(p, sx, sy, plane) {
    const cam = this.designFor(p);
    const ndc = new THREE.Vector3((sx / SW) * 2 - 1, 1 - (sy / SH) * 2, 0.5);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, cam);
    const hit = new THREE.Vector3();
    ray.ray.intersectPlane(plane, hit);
    return hit;
  }
  onTable(p, sx, sy, h = 0) { return this.unproject(p, sx, sy, new THREE.Plane(new THREE.Vector3(0, 1, 0), -h)); }
  onWall(p, sx, sy, z) { return this.unproject(p, sx, sy, new THREE.Plane(new THREE.Vector3(0, 0, 1), -z)); }
  // 在某个姿态下（不是当前镜头），世界坐标落在舞台的哪里
  designStage(p, v) {
    const q = v.clone().project(this.designFor(p));
    return { x: ((q.x + 1) / 2) * SW, y: ((1 - q.y) / 2) * SH };
  }
  // 一块四边形在某姿态下投影出来的近似像素宽高（给贴字的元素定尺寸，让文字基本 1:1 栅格化）
  quadSize(p, quad) {
    const s = quad.map((v) => this.designStage(p, v));
    const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    return { w: Math.round((d(s[0], s[1]) + d(s[3], s[2])) / 2), h: Math.round((d(s[0], s[3]) + d(s[1], s[2])) / 2) };
  }
  // 世界坐标 → 当前镜头下的舞台坐标
  toStage(v, out = { x: 0, y: 0, z: 0 }) {
    const q = v.clone().project(this.camera);
    const L = this.layout;
    out.x = (((q.x + 1) / 2) * L.w - L.ox) / L.s;
    out.y = (((1 - q.y) / 2) * L.h - L.oy) / L.s;
    out.z = q.z;
    return out;
  }

  // —— 动画与按需渲染 ——
  // fn(t01, dt) 返回 false 表示提前结束；ms 为空表示一直跑到 fn 返回 false
  animate(fn, ms) {
    const a = { fn, ms, t0: performance.now() };
    this.anims.add(a);
    this.invalidate();
    return () => this.anims.delete(a);
  }
  invalidate() { if (!this.raf) this.raf = requestAnimationFrame(this.tick); }
  get busy() { return !!this.tween || this.anims.size > 0; }

  tick(now) {
    this.raf = 0;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (this.tween) {
      const tw = this.tween, k = Math.min(1, (now - tw.t0) / tw.ms);
      this.pose = lerpPose(tw.from, tw.to, easeInOut(k));
      this.applyPose(this.pose);
      if (k >= 1) { this.pose = tw.to; this.tween = null; }
    }
    for (const a of [...this.anims]) {
      const k = a.ms ? Math.min(1, (now - a.t0) / a.ms) : (now - a.t0) / 1000;
      const keep = a.fn(k, dt);
      if (keep === false || (a.ms && k >= 1)) this.anims.delete(a);
    }
    if (!this.lost && this.ready) {
      this.renderer.render(this.scene, this.camera);
      this.stats.frames++;
    }
    for (const h of this.frameHooks) h();
    if (this.busy) this.invalidate();
  }

  // 验收用：画一帧并数出与纸色明显不同的像素占比
  probe() {
    if (this.lost || !this.ready) return { ratio: 0, lost: this.lost };
    this.renderer.render(this.scene, this.camera);
    const gl = this.renderer.getContext();
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let n = 0, tot = 0, paper = 0;
    for (let i = 0; i < px.length; i += 4 * 7) {
      tot++;
      const d = Math.abs(px[i] - 246) + Math.abs(px[i + 1] - 244) + Math.abs(px[i + 2] - 239);
      if (d > 24) n++; else if (d < 8) paper++;
    }
    return { ratio: n / tot, paper: paper / tot, w, h };
  }
}
