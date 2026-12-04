// 05 手札。一枚の白い札が奥から手前へ出る →「手札。」→ 塊が上へ退き、灰の留保が着地 →
// 「反復で基礎を身につければ十分」で札が五枚の扇に開く →「AIに考えさせれば」で右から灰の札が何枚も集まって
// 一枚に重なる（集合知）→「今、どちらの勉強か。」。読むあいだ、扇の角度は少しずつ変わる。カメラはクレーンアップ。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {Dots, FigProxies, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('05', p, n);

export const C05: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['05'];
  const tTefuda = v('手札');
  const tKiso = v('基礎の知識');
  const tTou = v('到達して');
  const tGoku = v('ごくわずか');
  const tZen = v('全員に');
  const tDai = v('大多数');
  const tKanga = v('考えさせれば');
  const tShu = v('しゅうごうち');
  const tIma = v('今どちら');
  const keys: CamKey[] = [
    {at: 0, p: [4.4, 1.6, 6.6], t: [4.6, 1.1, 0], fov: 34},
    {at: tDai, p: [4.9, 2.0, 7.6], t: [4.8, 1.1, 0], fov: 34},
    {at: tKanga, p: [5.4, 2.8, 10.8], t: [5.6, 1.2, 0], fov: 34},
    {at: END - 4.5, p: [5.6, 3.6, 11.6], t: [5.6, 1.1, 0], fov: 34},
    {at: END, p: [5.6, 6.2, 9.6], t: [5.6, 0.9, 0], fov: 34},
  ];
  const c = cam(t, keys, 0.7);
  const X0 = 4.6;
  const come = outBack(prog(t, 0.1, 0.9));
  const fan = inOut(prog(t, tDai + 0.2, tDai + 1.2));
  const sway = Math.sin(t * 0.9) * 3 * fan;
  const boxes: Box[] = [];
  const angles = [26, 13, 0, -13, -26];
  // 札は底辺の中心を軸に回す（扇）。真ん中の札が最初の一枚
  [0, 1, 3, 4, 2].forEach((j) => {
    const first = j === 2;
    const a = first ? 0 : (angles[j] + sway * (j - 2) * 0.5) * fan;
    const o = first ? clamp(come * 2) : clamp(fan * 3);
    if (o <= 0.01) return;
    boxes.push({
      x: X0 + (j - 2) * 0.22 * fan,
      y: -0.1,
      z: first ? lerp(-6, 0.3, come) : 0.3 - Math.abs(j - 2) * 0.08 - 0.04,
      w: 1.45,
      h: 2.05,
      d: 0.05,
      round: 0.09,
      color: first ? C.white : C.card, emissive: '#5e5a54',
      rz: a,
      ry: first ? (1 - come) * 200 + 14 * Math.sin(t * 0.8) * (1 - fan) : 0,
      o,
    });
  });
  // 集合知: 右から灰の札が集まり、一枚に重なる
  const XG = 7.6;
  for (let i = 0; i < 6; i++) {
    const k = inOut(prog(t, tKanga + 0.1 + i * 0.22, tKanga + 1.0 + i * 0.22));
    if (k <= 0.01) continue;
    const settle = inOut(prog(t, tShu - 0.2, tShu + 0.8));
    const off = (i - 2.5) * 0.18 * (1 - settle);
    boxes.push({x: lerp(XG + 3.5 + i * 0.4, XG + off, k), y: -0.1, z: -0.3 - i * 0.02, w: 1.3, h: 1.85, d: 0.04, round: 0.08, color: '#C3BDB4', o: 0.35 * k + 0.4 * settle * k, rz: lerp(-30 + i * 9, (i - 2.5) * 2 * (1 - settle), k)});
  }
  const sTefuda = slam(t, tTefuda - 0.05, {s: 2.0, x: -80, r: -5, dur: 0.5});
  const up = inOut(prog(t, tTou - 0.1, tTou + 0.5));
  return (
    <AbsoluteFill>
      <Dots dx={-t * 6} dy={-t * 10} o={0.45} />
      <G dx={480} dy={50}>
        <Stage3D cam={c} boxes={boxes} />
        <FigProxies cam={c} boxes={boxes} />
      </G>
      <G dy={kv(t, [[0, 10], [END, -14]])}>
        <Line t={t} text="生み出すにも、" x={128} y={250} size={62} weight={700} color={C.gray} t0={0.6} t1={tTou - 0.3} />
        <Txt text="手札。" x={112} y={lerp(330, 58, up)} {...sTefuda} s={sTefuda.s * lerp(1, 0.6, up)} size={240} mv={sTefuda.mv || (up > 0 && up < 1)} />
        <Line t={t} text="基礎の、知識。" x={128} y={lerp(600, 300, up)} size={72} color={C.blue} t0={tKiso + 0.1} s={lerp(1, 0.88, up)} mv={up > 0 && up < 1} />
        <Line t={t} text="ごくわずか。" x={128} y={390} size={56} weight={700} color={C.gray} t0={tGoku} t1={tDai - 0.3} />
        <Line t={t} text="全員には、求められない。" x={128} y={470} size={56} weight={700} color={C.gray} t0={tZen + 0.1} t1={tDai - 0.25} />
        <Line t={t} text="大多数は、反復。" x={124} y={424} size={88} t0={tDai + 0.1} />
        <Line t={t} text="AIに考えさせる、とは違う。" x={128} y={560} size={50} weight={700} color={C.gray} t0={tKanga + 0.1} />
        <Line t={t} text="集合知、に近い。" x={128} y={635} size={64} weight={700} color={C.gray} t0={tShu} />
        <Line t={t} text="今、どちらの勉強か。" x={124} y={765} size={88} t0={tIma + 0.05} />
      </G>
    </AbsoluteFill>
  );
};
