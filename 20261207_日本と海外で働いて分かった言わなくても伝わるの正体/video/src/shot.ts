// 構図の道具。声の語で構図を切り替えるためのカメラのキーと、着地の押し（ズームの一拍）を作る。すべて時刻の純関数。
import type {CamKey, CamS, V3} from './cam';
import {cubicBezier, prog} from './lib/anim';

const TAN = Math.tan((34 / 2) * (Math.PI / 180));
export const E_CUT = cubicBezier(0.22, 1, 0.36, 1); // 素早く寄って、ゆっくり収まる

// 世界の点 (bx, by)（z=0 の面）を、距離 z から見て画面 (sx, sy) に置くカメラ
export function aim(at: number, bx: number, by: number, z: number, sx: number, sy: number, o: {roll?: number; fov?: number; e?: (k: number) => number; ry?: number} = {}): CamKey {
  const fov = o.fov ?? 34;
  const k = 1080 / (2 * z * Math.tan((fov / 2) * (Math.PI / 180)));
  const cx = bx - (sx - 960) / k;
  const cy = by + (sy - 540) / k;
  // ry: 横から少し回り込む（カメラを横へずらし、注視点は保つ）
  const side = o.ry ? Math.tan((o.ry * Math.PI) / 180) * z : 0;
  return {at, p: [cx + side, cy, z] as V3, t: [cx, cy, 0] as V3, fov, roll: o.roll ?? 0, e: o.e ?? E_CUT};
}

// 着地の押し: 語が着地した瞬間に画角が締まり、ゆっくり戻る（s16 の「強い語の着地で背景を拡大して戻す」）
export function punch(t: number, hits: number[], amp = 1) {
  let p = 0;
  for (const h of hits) {
    if (t < h) continue;
    const u = t - h;
    p += amp * Math.exp(-u * 4.2) * (1 - Math.exp(-u * 40));
  }
  return p;
}

export function withPunch(c: CamS, p: number): CamS {
  return {...c, fov: c.fov * (1 - 0.07 * p), roll: c.roll + 0.8 * p};
}

// s23 弾んで出る吹き出し: 拡大 0・-6 度 → 1 へ 0.55 秒（弾性）
export function pop(t: number, t0: number, dur = 0.6) {
  const k = prog(t, t0, t0 + dur);
  if (k <= 0) return {s: 0.001, rz: -6, o: 0};
  const e = k === 1 ? 1 : Math.pow(2, -9 * k) * Math.sin((k * 9 - 0.75) * ((2 * Math.PI) / 3)) + 1;
  return {s: Math.max(0.001, e), rz: -6 * (1 - Math.min(1, k * 1.6)), o: 1};
}

export {TAN};
