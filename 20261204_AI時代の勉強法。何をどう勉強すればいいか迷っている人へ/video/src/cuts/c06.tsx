// 06 5回。1週間の棒の上を、一つの輪がゆっくり転がって1周する →「1日で終わるなら」で回転が速くなり、
// 同じ棒の上に輪が次々に転がり込んで五つ並ぶ（5回）→「30倍です」で奥に小さな輪が30個ならぶ。棒の長さは変えない。
// カメラは輪の周りを回る（オービット。はじめゆっくり、「1日で」から速く）。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, out3, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {Dots, FigProxies, P, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('06', p, n);
const L0 = 3.2;
const L1 = 7.6;
const RD = 0.86; // 輪の直径
const BAR_H = 0.14;

export const C06: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['06'];
  const tWeek = v('いっしゅうかんかかって');
  const tDay = v('いちにちで');
  const tOnaji = v('同じいっしゅうかん');
  const tGo = v('ごかい');
  const tMonth = v('いっかげつ');
  const t30 = v('さんじゅうばい');
  // オービット: 角度の速さが「1日で」から上がる
  const ang = kv(t, [[0, -12], [tDay, -4], [tGo + 0.5, 16], [END, 22]]);
  const r = 8.6;
  const a = (ang * Math.PI) / 180;
  const cx = 5.4;
  const c0 = cam(t, [{at: 0, p: [cx, 3, r], t: [cx, 0.8, 0]}, {at: END, p: [cx, 3, r], t: [cx, 0.8, 0]}], 0.5);
  const c = {...c0, p: [cx + Math.sin(a) * r, kv(t, [[0, 2.6], [t30, 3.4], [END, 4.2]]), Math.cos(a) * r] as [number, number, number], t: [cx, kv(t, [[0, 0.7], [t30, 1.1]]), 0] as [number, number, number]};
  const barIn = inOut(prog(t, 0.05, 0.6));
  const boxes: Box[] = [{x: (L0 + L1) / 2, w: (L1 - L0) * barIn, h: BAR_H, d: 0.5, color: C.ink, round: 0.05}];
  const roll = (x: number, o = 1, d = RD): Box => ({x, y: BAR_H, w: d, h: d, d: 0.12, color: C.blue, o, torus: {r: 0.055, spin: (-(x - L0) / (d / 2)) * (180 / Math.PI), dot: C.ink}});
  // 1周目: 1週間かけてゆっくり端から端へ
  const k1 = prog(t, 0.5, tDay + 0.1);
  const fade1 = 1 - clamp(prog(t, tDay + 0.1, tDay + 0.35));
  if (fade1 > 0.01) boxes.push(roll(lerp(L0 + RD / 2, L1 - RD / 2, k1), clamp(prog(t, 0.3, 0.6)) * fade1));
  // 1日で1周: 輪が次々に転がり込み、五つ並んで残る
  const slots = [0, 1, 2, 3, 4].map((j) => L0 + 0.55 + j * 0.83);
  const lap = (tGo + 0.2 - (tDay + 0.25)) / 5;
  slots.forEach((sx, j) => {
    const s0 = tDay + 0.25 + j * lap;
    const k = out3(prog(t, s0, s0 + lap * 1.1));
    if (t < s0) return;
    boxes.push(roll(lerp(L0 - 0.8, sx, k), clamp(prog(t, s0, s0 + 0.12))));
  });
  // 30倍: 奥に小さな輪が30個
  for (let i = 0; i < 30; i++) {
    const k = outBack(prog(t, t30 + 0.05 + i * 0.03, t30 + 0.4 + i * 0.03));
    if (k <= 0.01) continue;
    const col = i % 10;
    const row = Math.floor(i / 10);
    boxes.push({x: L0 + 0.1 + col * 0.4, y: 1.3 + row * 0.5, z: -1.6 - row * 0.05, w: 0.36 * k, h: 0.36 * k, d: 0.05, color: C.blue, o: 0.55, torus: {r: 0.03, spin: t * 200 + i * 20}, shadow: false});
  }
  const pBar = P(c, (L0 + L1) / 2, -0.05, 0.6);
  const sIsshu = slam(t, v('いっしゅう回す') + 0.05, {s: 1.9, x: -70, r: -4, dur: 0.5});
  const up = inOut(prog(t, tDay - 0.1, tDay + 0.45));
  const s5 = slam(t, tGo + 0.1, {s: 2.3, y: 80, r: 6, dur: 0.5});
  const s30 = slam(t, t30 + 0.15, {s: 2.0, x: -60, r: -4, dur: 0.45});
  return (
    <AbsoluteFill>
      <Dots dx={-ang * 12} o={0.45} />
      <G dx={430} dy={70}>
        <Stage3D cam={c} boxes={boxes} />
        <FigProxies cam={c} boxes={boxes.slice(0, 1)} />
        <Txt text="1週間" x={pBar.x} y={pBar.y + 26} size={34} weight={700} color={C.gray} anchor="c" o={clamp(prog(t, 0.6, 1.0)) * (1 - clamp(prog(t, tOnaji - 0.3, tOnaji)))} />
        <Txt text="同じ、1週間。" x={pBar.x} y={pBar.y + 26} size={38} weight={800} color={C.gray} anchor="c" o={clamp(prog(t, tOnaji, tOnaji + 0.3))} />
      </G>
      <G dy={kv(t, [[0, 10], [END, -12]])}>
        <Line t={t} text="1週間で、" x={128} y={330} size={66} weight={700} color={C.gray} t0={tWeek - 0.2} t1={tDay - 0.3} />
        <Line t={t} text="1日で、" x={128} y={96} size={58} weight={700} color={C.gray} t0={tDay + 0.15} />
        <Txt text="1周。" x={112} y={lerp(410, 154, up)} {...sIsshu} s={sIsshu.s * lerp(1, 0.6, up)} size={230} mv={sIsshu.mv || (up > 0 && up < 1)} />
        <Txt text="5回。" x={110} y={385} size={220} color={C.blue} {...s5} />
        <Line t={t} text="1か月。" x={128} y={650} size={56} weight={700} color={C.gray} t0={tMonth + 0.1} />
        <Txt text="30倍。" x={116} y={722} size={140} {...s30} />
        <Line t={t} text="動画を、1日1本。" x={128} y={918} size={44} weight={700} color={C.gray} t0={t30 + 1.2} />
      </G>
    </AbsoluteFill>
  );
};
