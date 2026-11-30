// 07 無理に、入らない。手前の「引き取る」は鮮明、奥の「中心」はぼけている → 書類の山へ伸ばした手が止まって引く（インサート）→
// ピントが奥の「中心」へ送られる（ラックフォーカス 2 秒、図の層だけ）→ 下に「ひとり」と「全員」が違う高さのまま並ぶ。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, kv, out3, outBack, inOut, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Clip, Dots, FigProxies, Field, P, Stage3D, VEIL_L, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('07', p, n);

export const C07: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const tIns0 = v('理解して') + 1.1;
  const tBurden = v('負担を');
  const tIns1 = v('貢献') - 0.15;
  const tNo = v('無理に');
  const tThink = v('考えています');
  const keys: CamKey[] = [
    {at: 0, p: [1.0, 3.2, 14.0], t: [2.6, 1.0, -1.5]},
    {at: tIns1, p: [0.4, 3.0, 13.2], t: [2.6, 1.0, -1.5]},
    {at: tNo + 2, p: [1.8, 3.6, 12.6], t: [3.2, 1.3, -3.0]},
    {at: 16, p: [2.2, 3.8, 12.8], t: [3.4, 1.4, -3.0]},
  ];
  const c = cam(t, keys, 0.6);
  const rise = outBack(prog(t, 0.05, 0.55));
  // 奥の「中心」と手前の「引き取る」
  const back: Box[] = [{x: 4.3, z: -5.0, w: 2.6, d: 2.0, h: 1.9 * rise, color: C.amber}];
  const sink = 1 - out3(prog(t, tThink - 0.1, tThink + 0.4));
  const front: Box[] = [{x: 3.0, z: 2.6, w: 1.6, d: 0.9, h: 0.75 * rise * sink, color: C.blue, o: sink}];
  // ラックフォーカス（2 秒、中くらいの速さ）
  const f = inOut(prog(t, tNo - 0.2, tNo + 1.8));
  const blurBack = 14 * (1 - f);
  const blurFront = 12 * f;
  // ひとり と 全員
  const rT = outBack(prog(t, tThink + 0.2, tThink + 0.8));
  const team: Box[] = [
    {x: 1.6, z: 2.4, w: 0.6, d: 0.6, h: 2.2 * rT, color: C.blue},
    {x: 3.0, z: 2.4, w: 0.55, d: 0.55, h: 0.8 * rT, color: C.amber},
    {x: 3.75, z: 2.4, w: 0.55, d: 0.55, h: 0.8 * rT, color: C.amber},
    {x: 4.5, z: 2.4, w: 0.55, d: 0.55, h: 0.8 * rT, color: C.amber},
  ];
  const pBack = P(c, 4.3, 1.9 * rise + 0.35, -5.0);
  const pFront = P(c, 3.0, 0.75 + 0.1, 2.6);
  const pOne = P(c, 1.6, 2.2 * rT + 0.25, 2.4);
  const pAll = P(c, 3.75, 0, 3.1);
  const sNo = slam(t, tNo + 0.05, {s: 1.9, x: -80, r: -4, dur: 0.5});
  const clr = out3(prog(t, tIns0 - 0.3, tIns0));
  const showFig = t < tIns0 + 0.4 || t > tIns1 - 0.4;
  return (
    <AbsoluteFill>
      <Dots dx={-c.p[0] * 60} o={0.45} />
      {showFig ? (
        <>
          <G dx={430}>
          <Stage3D cam={c} boxes={back} style={{filter: blurBack > 0.3 ? `blur(${blurBack.toFixed(2)}px)` : undefined}} />
          <Stage3D cam={c} boxes={front} shadowO={0.12} style={{filter: blurFront > 0.3 ? `blur(${blurFront.toFixed(2)}px)` : undefined}} />
          <Stage3D cam={c} boxes={team} shadowO={0.12} />
          <FigProxies cam={c} boxes={[...back, ...front, ...team]} />
          <Txt text="中心" x={pBack.x} y={pBack.y - 60} size={50} weight={800} color={C.amber} anchor="c" o={clamp(prog(t, 0.4, 0.8)) * (0.45 + 0.55 * f)} />
          <Txt text="引き取る" x={pFront.x - 175} y={pFront.y - 30} size={56} weight={800} color={C.blue} anchor="r" o={clamp(prog(t, 0.5, 0.9)) * (1 - 0.55 * f) * sink} />
          <Txt text="ひとり" x={pOne.x} y={pOne.y - 52} size={42} weight={800} color={C.blue} anchor="c" o={rT} />
          <Txt text="全員" x={pAll.x} y={pAll.y + 14} size={42} weight={800} color={C.amber} anchor="c" o={rT} />
          </G>
        </>
      ) : null}
      <G dy={-200 * clr} o={1 - clr}>
        <Line t={t} text="アドバイザーでも、" x={132} y={260} size={64} weight={700} color={C.gray} t0={0.2} />
        <Line t={t} text="中心は、抱えない。" x={124} y={360} size={130} t0={0.55} />
      </G>
      {/* 書類の山へ伸ばした手が止まって引く（Google Flow）。主画面 */}
      <Clip file="cut07_hesitate.mp4" g0={g0} t={t} start={tIns0} end={tIns1} from={0.7} rate={Math.min(1.45, 6.6 / (tIns1 - tIns0))} zoom={[1.03, 1.12]} pan={[0, 30]} reveal="wipeL" hide="iris" cx={66} cy={55} veil={VEIL_L} />
      <Line t={t} text="負担かもしれない。" x={128} y={430} size={110} t0={tBurden} t1={tIns1 - 0.25} />
      <Txt text="無理に、入らない。" x={116} y={250} size={150} {...sNo} />
      <Line t={t} text="入り方は、違う。" x={130} y={480} size={96} t0={tThink + 0.5} />
    </AbsoluteFill>
  );
};
