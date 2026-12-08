// 共通の部品: 紙の地（点の格子の視差）、色の面、斜めの帯。すべてフレーム時刻から決まる純関数。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, lerp} from './kit';
import type {CamS} from './cam';

// 色の面。poly は 0..1 の正規化座標の多角形。
export const Field: React.FC<{color: string; poly: [number, number][]; o?: number; children?: React.ReactNode}> = ({color, poly, o = 1, children}) => {
  if (o <= 0.003) return null;
  const cp = `polygon(${poly.map(([x, y]) => `${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`).join(',')})`;
  return <AbsoluteFill style={{background: color, clipPath: cp, opacity: o}}>{children}</AbsoluteFill>;
};

// 斜めの帯が右から左へ通り抜けて画面を塗る（k: 0→1 で覆う）。dir=-1 で左から右。
export function sweepPoly(k: number, slant = 0.18, dir: 1 | -1 = 1): [number, number][] {
  const e = lerp(1 + slant, -slant, k);
  if (dir === 1) return [[e + slant, 0], [1.02, 0], [1.02, 1], [e, 1]];
  const r = lerp(-slant, 1 + slant, k);
  return [[-0.02, 0], [r, 0], [r - slant, 1], [-0.02, 1]];
}

// 紙の地。点の格子は壁と同じ奥行きにあるものとして、カメラの位置で視差をつけて流す。
export const Paper: React.FC<{c: CamS; t: number; o?: number}> = ({c, t, o = 0.55}) => {
  const k = 1765 / Math.max(4, c.p[2] + 1.4);
  const dx = -c.t[0] * k - t * 6;
  const dy = c.t[1] * k;
  const size = 46 * (k / 120);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <AbsoluteFill
        style={{
          opacity: o,
          backgroundImage: `radial-gradient(#DDD6C8 ${(size * 0.05).toFixed(2)}px, transparent ${(size * 0.06).toFixed(2)}px)`,
          backgroundSize: `${size.toFixed(2)}px ${size.toFixed(2)}px`,
          backgroundPosition: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`,
          transform: `rotate(${(-c.roll).toFixed(3)}deg) scale(1.08)`,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(120% 95% at 50% 45%, rgba(255,255,255,0.0) 55%, rgba(120,104,80,0.10) 100%)'}} />
    </AbsoluteFill>
  );
};
