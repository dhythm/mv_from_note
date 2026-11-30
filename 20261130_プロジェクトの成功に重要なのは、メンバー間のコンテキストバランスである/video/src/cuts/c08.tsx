// 08 前に進める。大きな「中心」の塊の陰に、見えていない塊がある（カメラが回り込むと見える）→
// 画面が上下に割れ「前に出るのか、」「支えるのか。」→ 天秤が水平に戻る手元（インサート）→ 縦の五段で結ぶ。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, kv, out3, outBack, inOut, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Dots, FigProxies, Field, Insert, P, Stage3D, cam, type Box} from '../stage';
import {ScaleModel, drop, settle} from '../scale';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('08', p, n);

export const C08: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const tUnd = v('理解して');
  const tSee = v('見えていない');
  const tFront = v('前に出る');
  const tSup = v('支えるのか');
  const tRole = v('役割の');
  const tFwd = v('前に進める');
  const tIns0 = tRole - 0.5;
  const tIns1 = tFwd - 0.35;
  const tLand = tRole + 0.75;
  // 回り込み（オービット）: 中心の塊の陰に、見えていない塊がある
  const ang = kv(t, [[0, -0.18], [tUnd, -0.1], [tSee + 0.8, 0.8], [tFront + 0.3, 1.15]]);
  const R = 13;
  const keys: CamKey[] = [
    {at: 0, p: [0, 3.8, R], t: [2.6, 1.2, 0]},
    {at: 99, p: [0, 3.8, R], t: [2.6, 1.2, 0]},
  ];
  const c0 = cam(t, keys, 0.6);
  const c = {...c0, p: [2.6 + R * Math.sin(ang), 3.8, R * Math.cos(ang)] as [number, number, number], t: [2.6, 1.2, 0] as [number, number, number]};
  const rise = outBack(prog(t, 0.05, 0.6));
  const boxes: Box[] = [
    {x: 2.6, w: 2.4, d: 2.4, h: 2.4 * rise, color: C.blue},
    {x: 2.6, z: -3.0, w: 1.0, d: 1.0, h: 1.0 * rise, color: C.amber},
  ];
  const pC = P(c, 2.6, 2.4 + 0.35, 0);
    const splitT = out3(prog(t, tFront - 0.15, tFront + 0.3));
  const splitB = out3(prog(t, tSup - 0.15, tSup + 0.3));
  const clearA = out3(prog(t, tFront - 0.3, tFront));
  const sF = slam(t, tFwd, {s: 1.9, y: 60, r: 0, dur: 0.55, grow: 0.012});
  const sB = slam(t, tFwd + 0.75, {s: 1.6, y: 40, r: 0, dur: 0.5, grow: 0.012});
  const fin = t > tIns1 - 0.2;
  const hideMain = t > tIns0 + 0.6;
  const push = kv(t, [[tIns1, 1.0], [24, 1.07]]);
  const cScale = cam(t, [
    {at: tIns0, p: [0.4, 2.6, 10.8], t: [0.6, 1.9, 0]},
    {at: tIns1, p: [-0.4, 3.0, 11.6], t: [0.4, 2.0, 0]},
  ], 0.5);
  const cEnd = cam(t, [
    {at: tIns1, p: [-2.2, 3.4, 14.5], t: [-0.9, 1.1, 0]},
    {at: 24, p: [-1.4, 3.0, 13.2], t: [-0.7, 1.1, 0]},
  ], 0.6);
  const rEnd = outBack(prog(t, tFwd + 1.2, tFwd + 1.8));
  const endBoxes: Box[] = [
    {x: 4.1, w: 1.1, d: 1.1, h: 1.1 * rEnd, color: C.blue},
    {x: 5.45, w: 1.1, d: 1.1, h: 1.1 * rEnd, color: C.amber},
  ];
  return (
    <AbsoluteFill>
      <Dots dx={-ang * 400} o={0.45} />
      {!fin && !hideMain ? (
        <>
          <G dx={480}>
            <Stage3D cam={c} boxes={boxes} />
            {splitT < 0.5 ? <FigProxies cam={c} boxes={boxes} /> : null}
            <Txt text="中心" x={pC.x} y={pC.y - 60} size={50} weight={800} color={C.blue} anchor="c" o={clamp(prog(t, 0.4, 0.8)) * (1 - clearA)} />
          </G>
        </>
      ) : null}
      <G dy={-220 * clearA} o={1 - clearA}>
        <Line t={t} text="能力だけでなく、" x={132} y={250} size={64} weight={700} color={C.gray} t0={0.2} />
        <Line t={t} text="中心の理解。" x={124} y={350} size={130} t0={tUnd} />
        <Line t={t} text="見えていないこと。" x={124} y={530} size={110} t0={tSee} />
      </G>
      {/* 上下に割れる面 */}
      {splitT > 0.001 && t < tIns0 + 0.7 ? <Field color={C.amber} poly={[[-0.02, 0], [splitT * 1.04 - 0.02, 0], [splitT * 1.04 - 0.06, 0.5], [-0.02, 0.5]]} /> : null}
      {splitB > 0.001 && t < tIns0 + 0.7 ? <Field color={C.blue} poly={[[1.02 - splitB * 1.04 + 0.04, 0.5], [1.02, 0.5], [1.02, 1], [1.02 - splitB * 1.04, 1]]} /> : null}
      <Line t={t} text="前に出るのか、" x={140} y={190} size={150} color={C.paper} t0={tFront + 0.05} t1={tIns0 + 0.4} />
      <Line t={t} text="支えるのか。" x={1780} y={730} size={150} color={C.paper} anchor="r" t0={tSup + 0.05} t1={tIns0 + 0.4} dir="down" />
      {/* 天秤が水平に戻る手元（Google Flow）。01 と対 */}
      <Insert t={t} start={tIns0} end={tIns1} reveal="iris" hide="wipeL" cx={70} cy={50}>
        <Stage3D cam={cScale} boxes={[]} shadowO={0.14}>
          <ScaleModel x={3.1} angle={settle(t, tLand, 13, 0)} blocks={[{side: 1, lift: 0}, {side: -1, lift: drop(t, tLand), o: t > tLand - 0.6 ? 1 : 0}]} />
        </Stage3D>
      </Insert>
      <Line t={t} text="役割の設計が、" x={128} y={450} size={100} t0={tRole} t1={tIns1 - 0.2} />
      {/* 結び: 01 の二つの塊が、どちらも立って並ぶ */}
      {fin ? (
        <G dx={0}>
          <Stage3D cam={cEnd} boxes={endBoxes} />
          <FigProxies cam={cEnd} boxes={endBoxes} />
        </G>
      ) : null}
      {/* 結び: 縦の五段 */}
      <G s={push} ox={140} oy={540}>
        <Line t={t} text="前に出るのか、" x={140} y={150} size={64} weight={700} color={C.amber} t0={tIns1 + 0.05} />
        <Line t={t} text="支えるのか。" x={140} y={240} size={64} weight={700} color={C.blue} t0={tIns1 + 0.2} />
        <Line t={t} text="役割の設計が、" x={140} y={370} size={92} t0={tIns1 + 0.35} />
        <Txt text="前に進める。" x={124} y={505} size={214} {...sF} />
        <Txt text="バランス。" x={134} y={790} size={130} color={C.ink} {...sB} />
      </G>
    </AbsoluteFill>
  );
};
