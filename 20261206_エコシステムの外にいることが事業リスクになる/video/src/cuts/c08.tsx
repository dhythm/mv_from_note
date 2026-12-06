// 08 危機感。夜の面。光る大きなエコシステムの輪（AI の核と十二の点）。輪の外に灰の点「日本」。
// 「後れを取っています」で輪がさらに膨らみ、日本は遠い →「つながり、その一員に」で日本から輪へ点線が半分だけ伸びる（自動では入らない）→
// 「持っていかれるかもしれない」で日本のまわりの小さな点が輪へ吸い寄せられていく →
// 「危機感」が全編で最大で着地し、ズームイン（3 秒）。最後に図の層をホイップパンでロゴへ（Main が担当）。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, hash, inOut, kv, lerp, out3, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {P, cam} from '../stage';
import type {CamKey, V3} from '../cam';
import {Beam, Cloud, Dust, GlowStage, Halo, Node, Pulses, Shock} from '../glow';

const v = (p: string, n = 0) => vt('08', p, n);
const RR = 3.6;
const NR = 12;
const CORE: V3 = [0, 1.2, 0];
const JP: V3 = [5.4, 0.8, 5.0];

export const C08: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['08'];
  const tNihon = v('日本');
  const tAme = v('アメリカ');
  const tOkure = v('後れ');
  const tDaka = v('だからこそ');
  const tEco = v('エコシステム');
  const tIchi = v('一員');
  const tSou = v('そうしなければ');
  const tMotte = v('持っていかれる');
  const tKiki = v('危機感');
  const keys: CamKey[] = [
    {at: 0, p: [JP[0] + 1.0, JP[1] + 1.6, JP[2] + 5.5], t: JP, fov: 36, sx: 360},
    {at: tOkure + 0.6, p: [3.0, 4.5, 16], t: [2.6, -1.2, 1.5], fov: 38, sx: 400},
    {at: tIchi + 0.8, p: [6.0, 3.0, 13], t: [3.8, -1.0, 2.2], fov: 38, sx: 440},
    {at: tMotte + 1.0, p: [2.0, 6.0, 17], t: [2.6, -1.2, 1.5], fov: 38, sx: 420},
    {at: tKiki, p: [2.0, 6.5, 18], t: [2.6, -1.4, 1.5], fov: 38, sx: 420},
    // ズームイン（3 秒・ゆっくり）
    {at: tKiki + 3.0, p: [3.5, 4.0, 13], t: [3.4, -1.0, 1.8], fov: 34, sx: 440},
    {at: END, p: [4.2, 3.6, 12], t: [3.8, -0.9, 2.0], fov: 33, sx: 440},
  ];
  const c = cam(t, keys, 0.8);
  const spin = t * 0.1;
  const grow = 1 + 0.25 * inOut(prog(t, tOkure - 0.2, tOkure + 1.2));
  const ring: V3[] = Array.from({length: NR}, (_, i) => {
    const a = spin + (i / NR) * Math.PI * 2;
    return [RR * grow * Math.cos(a), 1.2, RR * grow * Math.sin(a)];
  });
  // 日本から輪へ、半分だけ伸びる点線（自動では入らない）
  const reach = inOut(prog(t, tIchi - 0.2, tIchi + 1.4)) * 0.5;
  const dashes: React.ReactNode[] = [];
  const near = ring.reduce((b, p) => (Math.hypot(p[0] - JP[0], p[2] - JP[2]) < Math.hypot(b[0] - JP[0], b[2] - JP[2]) ? p : b), ring[0]);
  for (let i = 0; i < 10; i++) {
    const a = i / 10;
    const b = a + 0.05;
    if (a > reach) break;
    const A: V3 = [lerp(JP[0], near[0], a), lerp(JP[1], near[1], a), lerp(JP[2], near[2], a)];
    const B: V3 = [lerp(JP[0], near[0], Math.min(b, reach)), lerp(JP[1], near[1], Math.min(b, reach)), lerp(JP[2], near[2], Math.min(b, reach))];
    dashes.push(<Beam key={i} a={A} b={B} w={0.02} color={C.mist} core={C.mist} glow={0.5} />);
  }
  // 日本のまわりの小さな点（利用者）: 「持っていかれる」で輪へ吸い寄せられる
  const users: React.ReactNode[] = [];
  for (let i = 0; i < 22; i++) {
    const a = hash(i * 4.1) * Math.PI * 2 + t * 0.2;
    const r = 0.7 + hash(i * 2.9) * 1.1;
    const base: V3 = [JP[0] + r * Math.cos(a), JP[1] + (hash(i * 6.1) - 0.5) * 0.8, JP[2] + r * Math.sin(a)];
    const k = inOut(prog(t, tMotte - 0.2 + hash(i) * 1.6, tMotte + 1.4 + hash(i) * 1.6));
    const dst = ring[i % NR];
    const p: V3 = [lerp(base[0], dst[0], k), lerp(base[1], dst[1], k) + Math.sin(Math.PI * k) * 1.2, lerp(base[2], dst[2], k)];
    users.push(<Node key={i} p={p} r={0.07} color={k > 0.6 ? C.glow : C.mist} core={k > 0.6 ? C.glowHot : '#C6CCD6'} glow={1.1} o={clamp(prog(t, 0.2, 1.0))} />);
  }
  const sOkure = slam(t, tOkure - 0.05, {s: 1.9, x: -70, r: -4, out: tDaka - 0.3, outY: -140});
  const sIchi = slam(t, tIchi + 0.05, {s: 1.9, y: 80, r: 3, out: tSou - 0.3, outX: -200});
  const sKiki = slam(t, tKiki - 0.05, {s: 2.6, y: 110, r: -5, dur: 0.55, grow: 0.045});
  const jpL = P(c, JP[0], JP[1] + 0.5, JP[2]);
  const ember = clamp(prog(t, tKiki, tKiki + 0.6));
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 100% at 62% 46%, ${C.night2} 0%, ${C.night} 72%)`}}>
      <AbsoluteFill style={{background: `radial-gradient(60% 60% at 30% 55%, rgba(255,122,69,${(0.16 * ember).toFixed(3)}) 0%, rgba(255,122,69,0) 70%)`}} />
      <GlowStage cam={c} fog={[C.night, 18, 55]}>
        <Dust n={1300} spread={[90, 30, 90]} center={[0, 2, -8]} size={0.12} color="#8fbfff" o={0.7} />
        <Cloud center={CORE} R={2.4} n={120} seed={41} spin={spin * 1.5} color={C.glow} size={0.45} linkO={0.4} />
        <Node p={CORE} r={0.5} color={C.glow} core={C.glowHot} glow={2.6} />
        {ring.map((p, i) => (
          <group key={i}>
            <Beam a={CORE} b={p} k={1} w={0.025} color={C.glow} core={C.glowHot} glow={1.2} />
            <Beam a={p} b={ring[(i + 1) % NR]} k={1} w={0.022} color={C.glow} core={C.glowHot} glow={1.1} />
            <Node p={p} r={0.17} color={C.glow} core={C.glowHot} glow={1.6} />
            <Pulses a={CORE} b={p} t={t} n={2} period={1.0} size={0.5} color={C.glowHot} o={0.9} seed={i} />
          </group>
        ))}
        <Shock p={[0, 0.1, 0]} t={t} t0={tOkure} r1={11} dur={1.4} color={C.glow} w={0.1} />
        <Shock p={[0, 0.1, 0]} t={t} t0={tKiki} r1={16} dur={1.8} color={C.ember} w={0.16} />
        {dashes}
        {users}
        <Node p={JP} r={0.2} color={C.ash} core="#4A505A" glow={0.4} halo={C.ash} />
        <Halo p={JP} size={1.6} color="#6B727C" o={0.2} />
      </GlowStage>
      <Line t={t} text="日本" x={jpL.x} y={jpL.y - 80} size={56} weight={800} color={C.mist} anchor="c" t0={tNihon} t1={tKiki + 0.8} box />
      <G dy={kv(t, [[0, 14], [END, -18]])}>
        <Line t={t} text="日本は、AIの分野で、" x={128} y={620} size={64} weight={700} color={C.mist} t0={tNihon} t1={tAme - 0.25} />
        <Line t={t} text="アメリカに、" x={128} y={620} size={72} weight={800} color={C.mist} t0={tAme} t1={tDaka - 0.3} />
        <Txt text="後れ。" x={112} y={720} size={190} color={C.ember} {...sOkure} />
        <Line t={t} text="エコシステムに、" x={128} y={520} size={64} weight={700} color={C.mist} t0={tEco - 0.2} t1={tSou - 0.3} />
        <Line t={t} text="つながり、" x={128} y={600} size={96} weight={900} color={C.glowHot} t0={tEco + 1.0} t1={tSou - 0.3} />
        <Txt text="一員になっておく。" x={112} y={730} size={124} color={C.paper} {...sIchi} />
        <Line t={t} text="持っていかれる、" x={128} y={430} size={64} weight={800} color={C.mist} t0={tMotte} />
        <Line t={t} text="かもしれない。" x={128} y={510} size={64} weight={800} color={C.mist} t0={tMotte + 0.8} />
        <Txt text="危機感。" x={104} y={640} size={290} color={C.paper} {...sKiki} />
      </G>
    </AbsoluteFill>
  );
};
