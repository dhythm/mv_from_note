// 01 バランス。思い込み「能力があれば、前に進む。」→ 天秤が傾く手元のインサート（足を、引っ張る）→
// 能力の塊は立ち、関わり方の塊は傾く → 墨の面が左から差し込み「バランス。」が着地する。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, kv, mix, out3, outBack, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Dots, FigProxies, Field, Insert, P, Stage3D, cam, type Box} from '../stage';
import {ScaleModel, drop, settle} from '../scale';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('01', p, n);

export const C01: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const tAb = v('能力');
  const tFwd = v('前に進む');
  const tIns0 = v('関わり方') - 0.05;
  const tFoot = v('足を');
  const tIns1 = v('成否') - 0.35;
  const tCtx = v('コンテキスト');
  const tBal = v('バランス');
  // 図の層のカメラ（パン: 3 秒、ゆっくり、左の語から右の二つの塊へ）
  const keys: CamKey[] = [
    {at: 0, p: [0.6, 3.6, 15.5], t: [0.4, 1.3, 0]},
    {at: tIns0, p: [-0.2, 3.2, 14.2], t: [0.2, 1.3, 0]},
    {at: tIns1, p: [-1.6, 3.4, 14.6], t: [0.4, 1.2, 0]},
    {at: tBal, p: [-0.8, 3.0, 13.4], t: [0.8, 1.2, 0]},
    {at: tBal + 3, p: [1.4, 2.8, 12.6], t: [1.2, 1.2, 0]},
    {at: 20, p: [1.8, 2.7, 12.2], t: [1.3, 1.2, 0]},
  ];
  const c = cam(t, keys, 0.6);
  const cScale = cam(t, [
    {at: tIns0, p: [-0.4, 3.1, 11.8], t: [0.4, 2.0, 0]},
    {at: tIns1, p: [0.4, 2.6, 10.8], t: [0.6, 1.9, 0]},
  ], 0.5);
  const colorK = out3(prog(t, tFwd + 0.9, tFwd + 1.4));
  // 前に進む: 二つの塊がそろって前へ滑る
  const adv = 0.9 * (out3(prog(t, tFwd, tFwd + 1.3)) - 1);
  const tilt = -17 * outBack(prog(t, tIns1 + 0.05, tIns1 + 0.7));
  const s = 1.55;
  const lift = (s / 2) * Math.sin(Math.abs(tilt) * Math.PI / 180);
  const rise = outBack(prog(t, 0.15, 0.6));
  const boxes: Box[] = [
    {x: 4.0 + adv, w: s, d: s, h: s * rise, color: mix(C.neutral, C.blue, colorK), ry: 18},
    {x: 6.25 + adv, y: lift, w: s, d: s, h: s * rise, color: mix(C.neutral, C.amber, colorK), ry: -36 * clamp(-tilt / 17), rz: tilt},
  ];
  const la = P(c, 4.0 + adv, s + 0.35, 0);
  const lb = P(c, 6.25 + adv, s + 0.35 + lift, 0);
  // 墨の面（左から差し込む斜めの面）
  const fk = out3(prog(t, tBal - 0.12, tBal + 0.35));
  const fieldR = 0.6 * fk;
  const onInk = fk > 0.5;
  const sBal = slam(t, tBal + 0.08, {s: 2.0, x: -90, r: -5, dur: 0.5});
  const s0 = slam(t, tFwd, {s: 1.9, x: 50, r: -4, out: tIns0 - 0.25, outY: -160});
  const showFig = t < tIns0 + 0.4 || t > tIns1 - 0.4;
  return (
    <AbsoluteFill>
      <Dots dx={-c.p[0] * 60} o={0.5} />
      {showFig ? (
        <>
          <Stage3D cam={c} boxes={boxes} />
          <FigProxies cam={c} boxes={boxes} />
          <Txt text="能力" x={la.x} y={la.y - 56} size={48} weight={800} color={C.blue} anchor="c" o={colorK} />
          <Txt text="関わり方" x={lb.x} y={lb.y - 56} size={48} weight={800} color={C.amber} anchor="c" o={colorK} />
        </>
      ) : null}
      {/* 思い込み */}
      <Line t={t} text="能力があれば、" x={136} y={330} size={76} weight={700} color={C.gray} t0={tAb} t1={tIns0 - 0.3} />
      <Txt text="前に進む。" x={124} y={430} size={190} {...s0} />
      <Line t={t} text="と、考えたくなる。" x={136} y={660} size={64} weight={700} color={C.gray} t0={v('そう考え')} t1={tIns0 - 0.3} />
      {/* 天秤（three.js）。水平の天秤の右の皿に積み木が落ち、右が下がる。主画面として見せ、斜めの格子で戻る */}
      <Insert t={t} start={tIns0} end={tIns1} reveal="iris" hide="slats" cx={70} cy={50}>
        <Stage3D cam={cScale} boxes={[]} shadowO={0.14}>
          <ScaleModel x={3.1} angle={settle(t, tFoot, 0, 13)} blocks={[{side: 1, lift: drop(t, tFoot)}]} />
        </Stage3D>
      </Insert>
      <Line t={t} text="足を、引っ張る。" x={124} y={450} size={100} t0={tFoot} t1={tIns1 - 0.25} dir="left" />
      {/* 墨の面 */}
      {fk > 0.001 ? <Field color={C.ink} poly={[[-0.02, 0], [fieldR + 0.04, 0], [fieldR - 0.02, 1], [-0.02, 1]]} /> : null}
      <G dx={kv(t, [[tIns1, 0], [20, -26]])}>
        <Line t={t} text="足を、引っ張る。" x={128} y={250} size={64} weight={700} color={onInk ? '#BDB5AA' : C.gray} t0={tIns1 - 0.1} />
        <Line t={t} text="コンテキストの、" x={128} y={370} size={84} weight={800} color={onInk ? C.paper : C.ink} t0={tCtx} />
        <Txt text="バランス。" x={112} y={510} size={204} color={C.paper} {...sBal} />
      </G>
    </AbsoluteFill>
  );
};
