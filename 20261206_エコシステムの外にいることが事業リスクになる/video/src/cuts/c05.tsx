// 05 代わりがない。紙の面。三つの青い塊が下から叩き込まれ、上に「金融機関」「行政」「医療」→
// 「そうでなければ」で塊の前を、灰の小さな点の列が横へ流れ込む（代わりがあるサービスの側。消えない）→
// クレーンアップ（3 秒）で塊から点の列へ →「アーリーアダプター」で、点の中に青い点が少しだけ灯る（まだ少数）。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, hash, inOut, kv, out3, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {Dots, FigProxies, P, Stage3D, cam, type Box} from '../stage';
import type {CamKey, V3} from '../cam';
import {Node, Shock} from '../glow';

const v = (p: string, n = 0) => vt('05', p, n);
const BLOCKS = [
  {name: '金融機関', x: -2.3},
  {name: '行政', x: 0.0},
  {name: '医療', x: 2.3},
];

export const C05: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['05'];
  const tKawa = v('代わり');
  const tTsuka = v('使わざる');
  const tSou = v('そうでなければ');
  const tKanou = v('可能性');
  const tShitte = v('知って');
  const tEarly = v('アーリー');
  const keys: CamKey[] = [
    {at: 0, p: [0.0, 1.8, 9.5], t: [0.0, 1.2, 0], fov: 40, roll: -3, sx: 540},
    {at: tSou, p: [0.3, 2.6, 11.0], t: [0.2, 1.0, 0.6], fov: 40, sx: 500},
    // クレーンアップ（3 秒）
    {at: tSou + 3.0, p: [0.4, 7.5, 11.5], t: [0.3, -0.6, 1.4], fov: 42, sx: 470},
    {at: END, p: [-0.6, 8.5, 11.0], t: [0.3, -0.8, 1.6], fov: 44, roll: 3, sx: 470},
  ];
  const c = cam(t, keys, 0.8);
  const boxes: Box[] = BLOCKS.map((b, i) => {
    const t0 = 0.25 + i * 0.16;
    const k = outBack(prog(t, t0, t0 + 0.5));
    return {x: b.x, y: (k - 1) * 3, z: 0, w: 1.5, h: 1.9 * clamp(k, 0.02, 2), d: 1.5, color: C.blue, round: 0.14, o: clamp(prog(t, t0, t0 + 0.1))};
  });
  // 小さな点の列: 横へ流れる（4 列）。一部だけ青（使っている少数）
  const dots: React.ReactNode[] = [];
  const flowIn = out3(prog(t, tSou, tSou + 1.4));
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 16; i++) {
      const id = r * 16 + i;
      const x = -3.4 + ((i * 0.5 + t * (0.45 + r * 0.08) + r * 0.25) % 8);
      const z = 1.9 + r * 0.7;
      const k = clamp(flowIn * 1.6 - hash(id) * 0.6);
      const early = hash(id * 3.7) > 0.88 && t > tEarly + 0.3 + hash(id) * 0.6;
      const p: V3 = [x, 0.18 + (1 - k) * 1.5, z];
      dots.push(<Node key={id} p={p} r={early ? 0.16 : 0.12} color={early ? C.blue : C.gray} core={early ? C.blue : '#B3ADA3'} glow={early ? 1.6 : 0.5} o={k} mode="normal" halo={early ? '#6FA4E0' : '#C9C3B8'} />);
    }
  }
  const sKawa = slam(t, tKawa - 0.05, {s: 1.9, x: -70, r: -4, out: tSou - 0.3, outY: -140});
  const sEarly = slam(t, tEarly + 0.1, {s: 1.9, y: 80, r: 3});
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Dots dx={-t * 18} o={0.5} />
      <Stage3D cam={c} boxes={boxes} shadowO={0.2}>
        {dots}
        {BLOCKS.map((b, i) => (
          <Shock key={i} p={[b.x, 0.02, 0]} t={t} t0={0.6 + i * 0.16} r1={2.2} dur={0.8} color={C.blue} w={0.05} mode="normal" o={0.6} />
        ))}
      </Stage3D>
      <FigProxies cam={c} boxes={boxes} />
      {BLOCKS.map((b, i) => {
        const q = P(c, b.x, 2.15, 0);
        return <Line key={i} t={t} text={b.name} x={q.x} y={q.y - 62} size={52} weight={900} color={C.blue} anchor="c" t0={tTsuka + i * 0.15} box />;
      })}
      <G dy={kv(t, [[0, 14], [END, -14]])}>
        <Txt text="代わりがない。" x={112} y={240} size={118} {...sKawa} />
        <Line t={t} text="使わざるを得ない。" x={128} y={430} size={64} weight={700} color={C.gray} t0={tTsuka} t1={tSou - 0.3} />
        <Line t={t} text="そうでなければ、" x={128} y={180} size={60} weight={700} color={C.gray} t0={tSou} />
        <Line t={t} text="可能性は、" x={128} y={270} size={84} weight={900} t0={tKanou} />
        <Line t={t} text="十分にある。" x={128} y={370} size={84} weight={900} t0={tKanou + 0.5} />
        <Line t={t} text="知っておく。" x={128} y={480} size={64} weight={800} color={C.rust} t0={tShitte} />
        <Txt text="アーリーアダプター。" x={116} y={640} size={104} color={C.blue} {...sEarly} />
        <Line t={t} text="まだ、少数。" x={128} y={790} size={60} weight={700} color={C.gray} t0={tEarly + 0.8} />
      </G>
    </AbsoluteFill>
  );
};
