// 04 森や林。03 の寄りから引く（ドリーアウト 3 秒）→「90%」と、高さの違う四つのコードの塊が伸びる →
// 「99%」で数字が繰り上がり、塊が一気に増える →「動かして直して」で下の三つの印が高速で巡る →
// 「森や林」で塊が三つの丸い塊へ寄って重なる → 印は真ん中だけ青で止まる →「一字一句、ではない。」
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, hash, inOut, kv, lerp, out3, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {Dots, FigProxies, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('04', p, n);

const BLOCKS = Array.from({length: 14}, (_, i) => ({
  x: 3.3 + (i % 7) * 0.6 + (Math.floor(i / 7) ? 0.3 : 0),
  z: Math.floor(i / 7) ? -0.9 : 0,
  h: 0.6 + hash(i * 7.1) * 1.5,
  cl: [0, 0, 1, 1, 1, 2, 2, 0, 0, 1, 1, 2, 2, 2][i],
}));
const FIRST = [1, 2, 4, 5]; // 最初の四つ
const BLOB = [
  {x: 3.9, w: 1.9, h: 1.35, z: -0.2},
  {x: 5.3, w: 2.5, h: 1.8, z: -0.5},
  {x: 6.7, w: 1.8, h: 1.25, z: -0.1},
];

export const C04: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['04'];
  const tNen = v('にねんほど前');
  const tCode = v('ソースコード');
  const t90 = v('きゅうじゅっパーセント');
  const t99 = v('きゅうじゅうきゅう');
  const tUgo = v('動かして');
  const tMori = v('もりやはやし');
  const tIchi = v('いちじいっく');
  const keys: CamKey[] = [
    {at: 0, p: [5.6, 2.2, 6.0], t: [5.3, 1.0, 0], fov: 32},
    {at: 3.0, p: [5.0, 3.0, 9.6], t: [5.3, 1.0, 0], fov: 34},
    {at: t99, p: [5.4, 3.3, 9.0], t: [5.3, 1.0, 0], fov: 34},
    {at: tMori, p: [4.6, 3.8, 10.4], t: [5.3, 1.0, 0], fov: 34},
    {at: tMori + 3, p: [7.4, 3.2, 9.4], t: [5.3, 0.9, 0], fov: 34},
    {at: END, p: [8.4, 2.8, 8.4], t: [5.3, 0.9, 0], fov: 34},
  ];
  const c = cam(t, keys, 0.7);
  const merge = inOut(prog(t, tMori - 0.1, tMori + 0.9));
  const boxes: Box[] = [];
  BLOCKS.forEach((b, i) => {
    const fi = FIRST.indexOf(i);
    const tin = fi >= 0 ? 0.25 + fi * 0.2 : t99 + 0.15 + hash(i * 3.3) * 0.7;
    const k = outBack(prog(t, tin, tin + 0.5));
    if (k <= 0.001) return;
    const tgt = BLOB[b.cl];
    const grow = (1 + 0.12 * Math.sin(t * 1.4 + i)) * (1 + 0.09 * Math.max(0, Math.min(t, t99) - tin));
    const x = lerp(b.x, tgt.x, merge);
    const z = lerp(b.z, tgt.z, merge);
    const s = 1 - merge;
    if (s <= 0.02) return;
    boxes.push({x, z, w: 0.46 * s, h: b.h * k * grow * s, d: 0.46 * s, round: 0.06, color: fi >= 0 ? '#EDE8E0' : '#E2DCD1', emissive: '#34312d'});
  });
  BLOB.forEach((bl, i) => {
    const k = outBack(prog(t, tMori + 0.2 + i * 0.12, tMori + 0.9 + i * 0.12));
    if (k <= 0.01) return;
    const br = 1 + 0.04 * Math.sin(t * 1.6 + i * 2);
    boxes.push({x: bl.x, y: 0.06 * Math.sin(t * 1.3 + i * 1.7), z: bl.z, w: bl.w * k * br, h: bl.h * k * br, d: bl.w * 0.8 * k, sphere: true, color: C.sage});
  });
  // 三つの印（動かして → 直して → 動かして…）
  const mk = outBack(prog(t, tUgo - 0.2, tUgo + 0.3));
  const cycling = t > tUgo && t < tMori + 0.6;
  const idx = cycling ? Math.floor((t - tUgo) * 5) % 3 : 1;
  if (mk > 0.01) {
    [4.4, 5.3, 6.2].forEach((x, i) => {
      const on = (cycling && idx === i) || (!cycling && i === 1 && t > tMori);
      boxes.push({x, z: 1.9, w: 0.62 * mk, h: on ? 0.16 : 0.09, d: 0.3 * mk, round: 0.04, color: on ? C.blue : '#ECE7DF'});
    });
  }
  // 数字: 90 → 99 へ繰り上がる
  const nk = prog(t, t99, t99 + 0.7);
  const n = Math.round(lerp(90, 99, out3(nk)));
  const sNum = slam(t, t90 + 0.15, {s: 1.9, x: -70, r: -4, dur: 0.5});
  const up = inOut(prog(t, t99 - 0.15, t99 + 0.45));
  const pop = t > t99 && t < t99 + 0.9 ? 1 + 0.08 * Math.sin(prog(t, t99, t99 + 0.9) * Math.PI) : 1;
  const sMori = slam(t, tMori + 0.15, {s: 2.0, y: 70, r: 4, dur: 0.5});
  return (
    <AbsoluteFill>
      <Dots dx={-t * 8} dy={t * 4} o={0.45} />
      <G dx={440} dy={60}>
        <Stage3D cam={c} boxes={boxes} />
        <FigProxies cam={c} boxes={boxes} />
      </G>
      <G dy={kv(t, [[0, 20], [END, -16]])}>
        <Line t={t} text="2年ほど前" x={128} y={300} size={64} weight={700} color={C.gray} t0={tNen} t1={t99 - 0.3} />
        <Line t={t} text="目標" x={128} y={655} size={48} weight={700} color={C.gray} t0={t90 + 0.9} t1={t99 - 0.3} />
        <Txt text={`${n}%`} x={112} y={lerp(380, 94, up)} {...sNum} s={sNum.s * lerp(1, 0.86, up) * pop} size={230} mv={sNum.mv || (up > 0 && up < 1)} />
        <Line t={t} text="今は、" x={128} y={352} size={56} weight={700} color={C.gray} t0={t99 + 0.2} t1={tMori - 0.3} />
        <Txt text="森や林。" x={116} y={400} size={120} {...sMori} />
        <Line t={t} text="動かして、直して。" x={128} y={574} size={70} color={C.blue} t0={tUgo + 0.05} />
        <Line t={t} text="一字一句、ではない。" x={128} y={690} size={58} weight={700} color={C.gray} t0={tIchi + 0.05} />
        <Line t={t} text="整理して、読む。" x={128} y={776} size={58} weight={700} color={C.gray} t0={tIchi + 0.9} />
      </G>
    </AbsoluteFill>
  );
};
