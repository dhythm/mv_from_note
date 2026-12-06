// 06 それだけで。紙の面から夜の面へ。小さな輪（AI と六つの点）が回り、周りに灰の点の群れ。
// 「一定数」で群れの一部だけが輪へ線を伸ばして寄っていく（全員ではない）。オービット（4 秒）。
// 「あえて外にいることは」で夜の色の面が斜めに塗り込み、輪が発光に変わる →「なり得る。」が特大で着地。07 の夜へ渡す。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, hash, inOut, kv, lerp, mix, out3, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {Dots, Field, P, Stage3D, cam, sweepPoly} from '../stage';
import type {CamKey, V3} from '../cam';
import {Beam, Dust, Node, Pulses, Shock} from '../glow';

const v = (p: string, n = 0) => vt('06', p, n);
const R = 2.0;

export const C06: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['06'];
  const tNaze = v('なぜ');
  const tKoe = v('声は');
  const tHou = v('つながる方');
  const tIttei = v('一定数');
  const tAete = v('あえて');
  const tSore = v('それだけで');
  const tNari = v('なり得');
  const night = inOut(prog(t, tAete - 0.1, tAete + 0.7));
  const mode = night > 0.5 ? 'add' : 'normal';
  const keys: CamKey[] = [
    {at: 0, p: [-6.5, 5.0, 10.5], t: [0, 0.8, 0], fov: 38, sx: 480},
    // オービット（4 秒）
    {at: tHou, p: [5.5, 5.5, 11.0], t: [0, 0.8, 0], fov: 38, sx: 480},
    {at: tHou + 4.0, p: [9.5, 6.5, 4.5], t: [0, 0.8, 0], fov: 38, sx: 480},
    {at: END, p: [3.5, 10.0, 12.0], t: [0, 0.6, 0], fov: 40, sx: 500},
  ];
  const c = cam(t, keys, 0.8);
  const spin = t * 0.35;
  const ring: V3[] = Array.from({length: 6}, (_, i) => [R * Math.cos(spin + (i / 6) * Math.PI * 2), 0.8, R * Math.sin(spin + (i / 6) * Math.PI * 2)]);
  const CORE: V3 = [0, 0.8, 0];
  const lineC = mix(C.blue, C.glow, night);
  const crowd: React.ReactNode[] = [];
  for (let i = 0; i < 34; i++) {
    const a = hash(i * 2.1) * Math.PI * 2;
    const r0 = 3.4 + hash(i * 5.3) * 1.8;
    const mover = hash(i * 7.7) < 0.3; // 一定数（全員ではない）
    const k = mover ? inOut(prog(t, tIttei - 0.4 + hash(i) * 0.8, tIttei + 1.2 + hash(i) * 0.8)) : 0;
    const rr = lerp(r0, R + 0.9, k * 0.85);
    const p: V3 = [rr * Math.cos(a + t * 0.05), 0.4 + hash(i * 3.3) * 0.8, rr * Math.sin(a + t * 0.05)];
    const tgt = ring[Math.floor(hash(i * 9.9) * 6)];
    const col = mover && k > 0.3 ? lineC : mix(C.gray, C.ash, night);
    const o = clamp(prog(t, 0.2 + hash(i) * 0.8, 0.6 + hash(i) * 0.8));
    crowd.push(
      <group key={i}>
        <Node p={p} r={0.12} color={col} core={col} glow={0.7} o={o} mode={mode} />
        {mover ? <Beam a={p} b={tgt} k={k} w={0.015} color={lineC} glow={0.6} mode={mode} /> : null}
      </group>,
    );
  }
  const sNaze = slam(t, tNaze - 0.05, {s: 1.8, x: -60, r: -4, out: tAete - 0.3, outY: -140});
  const sIttei = slam(t, tIttei + 0.05, {s: 1.9, y: 70, r: 3, out: tAete - 0.3, outX: -200});
  const sNari = slam(t, tNari - 0.05, {s: 2.4, y: 100, r: -5, dur: 0.5, grow: 0.035});
  const aiP = P(c, CORE[0], CORE[1] + 0.7, CORE[2]);
  const ink = (a: string, b: string) => mix(a, b, night);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Dots dx={t * 12} o={0.5 * (1 - night)} />
      {/* 夜の面が斜めに塗り込む */}
      <Field color={C.night} poly={sweepPoly(night, 0.25, -1)} />
      <Stage3D cam={c} boxes={[]} shadowO={0}>
        {night > 0.05 ? <Dust n={700} spread={[50, 20, 50]} center={[0, 1, -4]} size={0.1} color="#8fbfff" o={0.7 * night} /> : null}
        <Node p={CORE} r={0.3 * outBack(prog(t, 0.1, 0.6))} color={lineC} core={ink(C.blue, C.glowHot)} glow={1.5 + 1.5 * night} mode={mode} />
        {ring.map((p, i) => (
          <group key={i}>
            <Beam a={CORE} b={p} k={out3(prog(t, 0.3 + i * 0.08, 0.7 + i * 0.08))} w={0.03} color={lineC} core={ink(C.blue, C.glowHot)} glow={1 + night} mode={mode} />
            <Beam a={p} b={ring[(i + 1) % 6]} k={out3(prog(t, 0.8 + i * 0.08, 1.2 + i * 0.08))} w={0.025} color={lineC} core={ink(C.blue, C.glowHot)} glow={1 + night} mode={mode} />
            <Node p={p} r={0.16} color={lineC} core={ink(C.blue, C.glowHot)} glow={1.2 + night} mode={mode} />
            <Pulses a={CORE} b={p} t={t} n={2} period={0.9} size={0.5} color={ink('#5C9AE6', C.glowHot)} o={0.4 + 0.6 * night} seed={i} mode={mode} />
          </group>
        ))}
        {crowd}
        <Shock p={[0, 0.05, 0]} t={t} t0={tNari} r1={12} dur={1.3} color={C.glowHot} w={0.12} />
      </Stage3D>
      <Txt text="AI" x={aiP.x} y={aiP.y - 40} size={40} weight={800} color={ink(C.blue, C.glowHot)} anchor="c" o={clamp(prog(t, 0.5, 0.9))} box />
      <G dy={kv(t, [[0, 14], [END, -14]])}>
        <Line t={t} text="当たり前に、なったとき。" x={128} y={180} size={56} weight={700} color={C.gray} t0={0.2} t1={tAete - 0.3} />
        <Txt text="なぜ、" x={112} y={260} size={110} {...sNaze} />
        <Line t={t} text="つながらないのか。" x={128} y={390} size={96} weight={900} color={C.rust} t0={tNaze + 0.5} t1={tAete - 0.3} />
        <Line t={t} text="全員ではなく、" x={128} y={580} size={60} weight={700} color={C.gray} t0={tHou + 0.6} t1={tAete - 0.3} />
        <Txt text="一定数。" x={112} y={660} size={130} {...sIttei} />
        <Line t={t} text="あえて、外にいる。" x={128} y={210} size={72} weight={800} color={C.mist} t0={tAete + 0.1} t1={tSore - 0.25} />
        <Line t={t} text="それだけで、" x={128} y={210} size={84} weight={900} color={C.ember} t0={tSore} />
        <Line t={t} text="事業リスクに、" x={128} y={320} size={64} weight={700} color={C.mist} t0={tSore + 0.6} />
        <Txt text="なり得る。" x={108} y={420} size={250} color={C.paper} {...sNari} />
      </G>
    </AbsoluteFill>
  );
};
