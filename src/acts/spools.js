// 13 卷线：住在线架上（第 1 幕），第 2 幕里三卷被拿到台前。抬起、转一下、飞过去、放回来。
import * as THREE from 'three';
import { VENDORS } from '../data.js';
import { makeSpool, makeRack, makePeg, makeBlob, SPOOL_H } from '../three/things.js';
import { ease } from './common.js';

const RACK_TOP = 1.6;
export class SpoolSet {
  constructor(world, pose, sx, sy) {
    this.world = world;
    this.map = new Map();
    const c = world.onTable(pose, sx, sy);
    this.center = c;
    const rack = makeRack(18.4, 11.6);
    rack.position.copy(c);
    world.scene.add(rack);
    const over = VENDORS.filter((v) => v.group === 'overseas');
    const cn = VENDORS.filter((v) => v.group !== 'overseas');
    const rows = [over, cn.slice(0, 5), cn.slice(5)];
    const zs = [-3.7, 0, 3.7];
    const blobTex = world.blobTex;
    rows.forEach((row, ri) => row.forEach((v, i) => {
      const x = (i - (row.length - 1) / 2) * 3.6;
      const home = new THREE.Vector3(c.x + x, RACK_TOP, c.z + zs[ri]);
      const peg = makePeg(); peg.position.copy(home); world.scene.add(peg);
      const s = makeSpool(v.color);
      s.position.copy(home);
      s.rotation.y = (i * 1.7 + ri) % 6.28;
      world.scene.add(s);
      const blob = makeBlob(blobTex, 4.6, 0.5);
      world.scene.add(blob);
      const st = { id: v.id, s, blob, home, homeQ: s.quaternion.clone(), lift: 0, liftTo: 0, ground: RACK_TOP, moving: null, spin: null };
      this.map.set(v.id, st);
      this.place(st);
    }));
  }
  get(id) { return this.map.get(id); }
  place(st) {
    const p = st.s.position;
    st.blob.position.set(p.x, st.ground + 0.015, p.z);
    const above = Math.max(0, p.y - st.ground);
    const k = Math.max(0, 1 - above / 6);
    st.blob.material.opacity = st.blob.userData.baseOpacity * k * k;
    const sc = 1 + above * 0.12;
    st.blob.scale.set(sc, sc, sc);
    if (st.lying) { st.blob.scale.set(sc * 1.6, sc * 1.1, 1); }
  }
  // 悬停：抬起 1.3 cm，顺手转一圈
  hover(id, on) {
    const st = this.map.get(id);
    if (!st || st.moving || st.away) return;
    st.liftTo = on ? 1.3 : 0;
    if (on && !st.spin) {
      const r0 = st.s.userData.body.rotation.y;
      st.spin = this.world.animate((k) => { st.s.userData.body.rotation.y = r0 + ease.out(k) * Math.PI * 2; if (k >= 1) st.spin = null; }, 1000);
    }
    if (!st.liftAnim) {
      st.liftAnim = this.world.animate((k, dt) => {
        st.lift += (st.liftTo - st.lift) * Math.min(1, dt * 9);
        if (Math.abs(st.liftTo - st.lift) < 0.002) st.lift = st.liftTo;
        st.s.position.y = st.home.y + st.lift;
        this.place(st);
        if (st.lift === st.liftTo) { st.liftAnim = null; return false; }
        return true;
      });
    }
  }
  // 沿一条拱形路线飞到 to（位置 + 朝向），ground 是落地处的台面高度
  fly(id, to, toQ, ground, ms = 1200, { lying = false, delay = 0, arc = 4.5 } = {}) {
    const st = this.map.get(id);
    if (st.moving) st.moving();
    const from = st.s.position.clone(), fromQ = st.s.quaternion.clone();
    const peak = Math.max(from.y, to.y) + arc + (st.away ? 0 : SPOOL_H * 0.4);
    const g0 = st.ground;
    st.lift = 0; st.liftTo = 0;
    st.moving = this.world.animate((k) => {
      const t = ease.inOut(Math.max(0, Math.min(1, (k * (ms + delay) - delay) / ms)));
      const a = 1 - t;
      st.s.position.set(from.x * a + to.x * t, a * a * from.y + 2 * a * t * peak + t * t * to.y, from.z * a + to.z * t);
      st.s.quaternion.slerpQuaternions(fromQ, toQ, Math.min(1, t * 1.4));
      st.ground = t < 0.5 ? g0 : ground;
      st.lying = lying && t > 0.5;
      this.place(st);
      if (k >= 1) { st.moving = null; }
    }, ms + delay);
  }
  away(id, to, toQ, ground, opts) { const st = this.map.get(id); st.away = true; this.fly(id, to, toQ, ground, 1200, opts); }
  home(id, opts) { const st = this.map.get(id); if (!st.away) return; st.away = false; this.fly(id, st.home, st.homeQ, RACK_TOP, 1200, opts); }
}
