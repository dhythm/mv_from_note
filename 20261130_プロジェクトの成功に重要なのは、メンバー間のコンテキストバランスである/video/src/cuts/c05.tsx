// 05 長く、走れる。そろった二本 → 一本だけが画面の上を突き抜けて錆色になり、カメラが追って振り上がる（引っ張りすぎ）→
// 画面ごと傾く（バランスは、崩れた）→ 一本が戻って二本がそろい、小さな塊が二本のあいだを渡る。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, kv, mix, out3, outBack, inOut, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Dots, FigProxies, P, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('05', p, n);

export const C05: React.FC<{t: number}> = ({t}) => {
  const tPull = v('引っ張りすぎ');
  const tAhead = v('理解が先');
  const tFwd = v('前進は');
  const tSet = v('ゼロテンニから');
  const tTalk = v('分担');
  const tAround = v('周りが');
  const tBroke = v('バランスは崩れ');
  const tLong = v('長く走れる');
  const tFast = v('速く走る');
  const base = 1.7;
  const grow = out3(prog(t, tPull - 0.1, tPull + 0.9)) * 5.4 + out3(prog(t, tAhead, tAhead + 1.6)) * 1.6;
  const back = inOut(prog(t, tLong - 0.2, tLong + 0.7));
  const hR = base + grow * (1 - back);
  const rustK = clamp(prog(t, tPull, tPull + 0.4)) * (1 - clamp(prog(t, tLong, tLong + 0.6)));
  // カメラ: 伸びる一本を追って振り上がり（ティルト）、崩れたところでロール、戻る
  const follow = clamp((hR - base) / 7);
  const keys: CamKey[] = [
    {at: 0, p: [-0.4, 3.0, 13.5], t: [1.2, 1.4, 0]},
    {at: 99, p: [-0.4, 3.0, 13.5], t: [1.2, 1.4, 0]},
  ];
  const c0 = cam(t, keys, 0.6);
  const roll = -6.5 * out3(prog(t, tBroke, tBroke + 0.6)) * (1 - inOut(prog(t, tLong - 0.2, tLong + 0.6)));
  const ty = 1.4 + follow * 3.7;
  const c = {...c0, p: [c0.p[0], c0.p[1] + follow * 2.4, c0.p[2] + follow * 3.6] as [number, number, number], t: [c0.t[0] + follow * 0.8, ty, 0] as [number, number, number], roll: c0.roll + roll};
  const rise = outBack(prog(t, 0.0, 0.45));
  // 小さな塊が二本のあいだを渡る（周りが、進められる）
  const pass = inOut(prog(t, tAround, tAround + 1.0));
  const boxes: Box[] = [
    {x: 2.4, w: 1.15, d: 1.15, h: base * rise, color: C.blue},
    {x: 4.4, w: 1.15, d: 1.15, h: hR * rise, color: mix(C.blue, C.rust, rustK)},
  ];
  // 分担を話し合う: 小さな塊が二本のあいだを行き来する（そろっている間だけ）
  if (t > tTalk - 0.1 && t < tPull) {
    const hop = (t - tTalk) / 1.1;
    const side = Math.floor(hop) % 2;
    const k = inOut(hop - Math.floor(hop));
    const from = side === 0 ? 2.4 : 4.4;
    const to = side === 0 ? 4.4 : 2.4;
    boxes.push({x: from + (to - from) * k, y: base + 0.02 + Math.sin(Math.PI * k) * 0.6, w: 0.4, d: 0.4, h: 0.4, color: C.amber});
  }
  if (t > tAround - 0.1) boxes.push({x: 2.4 + 2.0 * pass, y: base + 0.02 + Math.sin(Math.PI * pass) * 0.7, w: 0.45, d: 0.45, h: 0.45, color: C.amber});
  const s1 = slam(t, tPull + 0.05, {s: 2.0, x: -80, r: -7, r1: -3, dur: 0.45});
  const sLong = slam(t, tLong + 0.1, {s: 1.9, x: 70, r: 4, dur: 0.5});
  const clearA = out3(prog(t, tPull - 0.3, tPull));
  const clearB = out3(prog(t, tFast - 0.35, tFast - 0.05));
  const tilt = roll * 0.35; // 文字の塊も少し傾く（字形は崩さない）
  const lab = P(c, 2.4, base * rise + 0.3, 0);
  return (
    <AbsoluteFill>
      <Dots dx={-c.t[0] * 50} dy={follow * 260} o={0.5} />
      <G dx={360}>
        <Stage3D cam={c} boxes={boxes} />
        <FigProxies cam={c} boxes={boxes} />
      </G>
      <G dy={-200 * clearA} o={1 - clearA}>
        <Line t={t} text="0.2〜0.3。" x={128} y={300} size={140} t0={tSet} colorAt={(i) => (i < 7 ? C.amber : undefined)} />
        <Line t={t} text="そろえば、話し合いやすい。" x={134} y={500} size={66} weight={700} t0={tTalk} />
      </G>
      <G r={tilt} ox={500} oy={500} dy={-240 * clearB} o={1 - clearB}>
        <Txt text="引っ張りすぎ。" x={120} y={230} size={150} {...s1} />
        <Line t={t} text="同じ0.2でも、理解が先に。" x={132} y={425} size={60} weight={700} color={C.gray} t0={v('同じゼロテンニ')} colorAt={(i) => (i >= 2 && i < 5 ? C.amber : undefined)} />
        <Line t={t} text="前進は、した。" x={130} y={515} size={70} weight={700} color={C.gray} t0={tFwd} />
        <Line t={t} text="バランスは、崩れた。" x={128} y={625} size={104} t0={tBroke} />
      </G>
      <Line t={t} text="速く走ることと、" x={130} y={250} size={66} weight={700} color={C.gray} t0={tFast} t1={tLong - 0.2} />
      <Txt text="長く、走れる。" x={116} y={300} size={190} {...sLong} />
      <Line t={t} text="周りが、進められる。" x={130} y={560} size={84} t0={tAround + 0.1} />
      <Line t={t} text="フルコミットの、強さはある。" x={132} y={700} size={60} weight={700} color={C.gray} t0={tAround + 1.2} />
    </AbsoluteFill>
  );
};
