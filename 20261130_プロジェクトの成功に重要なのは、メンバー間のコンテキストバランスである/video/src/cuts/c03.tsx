// 03 背景の理解まで、見る。高い 1.0 と低い 0.2。二段の役割が左右から着地し、図の層だけ 0.2 の側へ寄る（ドリーイン 2 秒）。
// 「能力だけで決めず」で組を変え、縦組みの「見る。」が画面の高さいっぱいに着地する。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, kv, out3, outBack, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Dots, FigProxies, P, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('03', p, n);

export const C03: React.FC<{t: number}> = ({t}) => {
  const tLead = v('イチテンゼロが主導');
  const tSup = v('ゼロテンニが支える');
  const tRec = v('勧めます');
  const tAb = v('能力だけ');
  const tMiru = v('見る必要');
  const tBg = v('背景の');
  const keys: CamKey[] = [
    {at: 0, p: [-1.2, 3.4, 15.2], t: [0.2, 1.9, 0]},
    {at: tRec - 0.6, p: [-0.6, 3.2, 14.6], t: [0.4, 1.9, 0]},
    // ドリーイン（2 秒、ゆっくり、0.2 の側へ）
    {at: tRec + 1.4, p: [1.9, 3.0, 13.8], t: [2.6, 2.0, 0]},
    {at: tAb, p: [2.1, 3.0, 13.6], t: [2.7, 2.0, 0]},
    {at: tMiru, p: [3.0, 3.4, 15.2], t: [3.4, 2.0, 0]},
    {at: 14, p: [3.4, 3.6, 15.8], t: [3.6, 2.1, 0]},
  ];
  const c = cam(t, keys, 0.6);
  const r1 = outBack(prog(t, 0.05, 0.6));
  const r2 = outBack(prog(t, 0.2, 0.75));
  const boxes: Box[] = [
    {x: 2.6, w: 1.25, d: 1.25, h: 4.4 * r1, color: C.blue},
    {x: 4.5, w: 1.25, d: 1.25, h: 1.25 * r2, color: C.amber},
  ];
  const la = P(c, 2.6, 4.4 * r1 + 0.3, 0);
  const lb = P(c, 4.5, 1.25 * r2 + 0.3, 0);
  const regroup = out3(prog(t, tAb - 0.15, tAb + 0.35));
  const sMiru = slam(t, tMiru, {s: 1.7, y: -120, r: 0, dur: 0.55});
  return (
    <AbsoluteFill>
      <Dots dx={-c.p[0] * 70} dy={c.p[1] * 20} o={0.5} />
      <G dx={kv(t, [[0, 330], [tRec, 330], [tRec + 1.4, 400], [tMiru + 0.4, 420]])}>
        <Stage3D cam={c} boxes={boxes} />
        <FigProxies cam={c} boxes={boxes} />
        <Txt text="1.0" x={la.x} y={la.y - 60} size={52} weight={800} color={C.blue} anchor="c" o={clamp(prog(t, 0.4, 0.8))} />
        <Txt text="0.2" x={lb.x} y={lb.y - 60} size={52} weight={800} color={C.amber} anchor="c" o={clamp(prog(t, 0.6, 1.0))} />
      </G>
      {/* 二段の役割（左右から着地） */}
      <G dy={-340 * regroup} o={1 - regroup}>
        <Line t={t} text="1.0が、主導。" x={128} y={360} size={120} t0={tLead} dir="right" colorAt={(i) => (i < 3 ? C.blue : undefined)} />
        <Line t={t} text="0.2が、支える。" x={128} y={530} size={120} t0={tSup} dir="left" colorAt={(i) => (i < 3 ? C.amber : undefined)} />
      </G>
      {/* 組を変える: 縦組みの決め語 */}
      <Line t={t} text="能力だけでは、決めない。" x={560} y={92} size={58} weight={700} color={C.gray} t0={tAb + 0.1} />
      <Line t={t} text="背景の理解まで、" x={430} y={230} size={84} weight={800} t0={tBg} vertical dir="down" />
      <Txt text="見る。" x={110} y={170} size={268} vertical {...sMiru} />
    </AbsoluteFill>
  );
};
