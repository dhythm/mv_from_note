// 02 セット。一続きの青い輪が回る（理解は、できる。）→「定着しにくい」で輪の線が途切れ、欠けに赤い影が残る →
// 「反復までがセット」で外側に細い軌道が開き、点が何度も周回する。欠けた輪は消さない。カメラは上から下へティルト。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, outBack, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Dots, FigProxies, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('02', p, n);

export const C02: React.FC<{t: number; g0: number}> = ({t}) => {
  const tOk = v('間違っていません');
  const tTei = v('定着しにくい');
  const tSet = v('反復までがセット');
  const keys: CamKey[] = [
    {at: 0, p: [5.0, 4.6, 11.4], t: [5.0, 2.6, 0], fov: 34},
    {at: tTei, p: [5.0, 3.6, 11.0], t: [5.0, 2.25, 0], fov: 34},
    {at: tTei + 2.2, p: [5.0, 2.3, 10.6], t: [5.0, 2.0, 0], fov: 34},
    {at: 11.5, p: [5.2, 2.0, 10.2], t: [5.0, 1.95, 0], fov: 34},
  ];
  const c = cam(t, keys, 0.7);
  const rin = outBack(prog(t, 0.05, 0.6));
  const spin = -t * 55 - kv(t, [[tSet, 0], [tSet + 1, 60]]);
  const brk = inOut(prog(t, tTei - 0.05, tTei + 0.55));
  const arc = Math.PI * 2 * lerp(1, 0.72, brk);
  const D = 3.3;
  const boxes: Box[] = [{x: 5.0, y: 0.5, w: D * rin, h: D * rin, d: 0.2, color: C.blue, torus: {r: 0.1, arc, spin, dot: C.ink}}];
  // 欠けた区間に残る赤い影（定着の穴）
  if (brk > 0.02) boxes.push({x: 5.0, y: 0.5, w: D, h: D, d: 0.2, color: C.red, o: 0.32 * brk, shadow: false, torus: {r: 0.1, arc: Math.PI * 2 * 0.28 * brk - 0.12, spin: spin + (arc * 180) / Math.PI + 3.5}});
  // 反復: 外側の細い軌道と、何度も回る点
  const orb = outBack(prog(t, tSet + 0.1, tSet + 0.7));
  if (orb > 0.01) {
    const D2 = D + 0.9;
    boxes.push({x: 5.0, y: 0.05, w: D2 * orb, h: D2 * orb, d: 0.06, color: C.blue, o: 0.35, shadow: false, torus: {r: 0.025}});
    boxes.push({x: 5.0, y: 0.05, w: D2 * orb, h: D2 * orb, d: 0.06, color: C.blue, torus: {r: 0.025, arc: 0, spin: -(t - tSet) * 420, dot: C.blue}});
  }
  const sDekiru = slam(t, 0.45, {s: 1.9, x: -70, r: -4, dur: 0.5, out: tTei - 0.25, outY: -120});
  const sSet = slam(t, tSet + 0.15, {s: 2.2, y: 80, r: 5, dur: 0.5});
  return (
    <AbsoluteFill>
      <Dots dy={-t * 14} o={0.45} />
      <G dx={420} dy={20}>
        <Stage3D cam={c} boxes={boxes} />
        <FigProxies cam={c} boxes={boxes.slice(0, 1)} />
      </G>
      <G dy={kv(t, [[0, 30], [11.5, -20]])}>
        <Line t={t} text="理解は、" x={128} y={330} size={70} weight={700} color={C.gray} t0={0.2} t1={tTei - 0.3} />
        <Txt text="できる。" x={112} y={420} size={200} {...sDekiru} />
        <Line t={t} text="間違っていない。" x={128} y={190} size={64} weight={700} color={C.gray} t0={tOk} />
        <Line t={t} text="定着しにくい。" x={122} y={290} size={120} color={C.red} t0={tTei + 0.05} dir="down" />
        <Line t={t} text="反復まで、" x={128} y={490} size={70} weight={700} color={C.gray} t0={tSet - 0.1} />
        <Txt text="セット。" x={112} y={580} size={220} {...sSet} />
      </G>
    </AbsoluteFill>
  );
};
