// 03 輪の外。夜の面。中央の AI の核が灯り、線が六つの点へ撃ち出されて輪が閉じる（衝撃の輪）。
// 「秘書のように」で光の粒が核から点へ走る。「依存が寄るほど」で輪の外の灰の点へドリーイン（2秒・速め）、
// 「呼び出せない」で外の点が冷えて沈み（消えきらない）、ドリーアウト（5秒・ゆっくり）で輪の全体。
// 「逆に、プラグイン」で輪の全体が燃え上がり、光の粒が線を太く流れ込む（つながる側の機会）。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, in3, inOut, kv, lerp, mix, out3, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {cam, P} from '../stage';
import type {CamKey, V3} from '../cam';
import {Beam, Dust, GlowStage, Halo, Node, Pulses, Shock} from '../glow';

const v = (p: string, n = 0) => vt('03', p, n);
const Y = 0.6;
const R = 3.3;
const N = 6;
const CORE: V3 = [0, Y, 0];
const nodeP = (i: number, spin: number): V3 => {
  const a = (i / N) * Math.PI * 2 + spin;
  return [R * Math.cos(a), Y, R * Math.sin(a)];
};
const OUT: V3 = [5.9, Y, 3.1];

export const C03: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['03'];
  const tAta = v('当たり前');
  const tHisho = v('秘書');
  const tTehai = v('手配');
  const tIzon = v('依存');
  const tYobi = v('呼び出せない');
  const tTsukai = v('使いにくく');
  const tGyaku = v('逆に');
  const tPlug = v('プラグイン');
  const tShizen = v('自然と');
  const tFure = v('触れる');
  // 線は「これから」から順に撃ち出す
  const shot = (i: number) => 0.9 + i * ((tAta + 1.6 - 0.9) / N);
  const spin = t * 0.07 + (t > tGyaku ? (t - tGyaku) * 0.12 : 0);
  const nodes = Array.from({length: N}, (_, i) => nodeP(i, spin));
  // カメラ: 低い位置から核のまわりを巡る → 外の点へドリーイン（2秒・速め）→ ドリーアウト（5秒・ゆっくり）→ 機会で上へ
  const keys: CamKey[] = [
    {at: 0, p: [-2.5, 1.6, 7.5], t: [0, Y, 0], fov: 40},
    {at: tAta + 1.2, p: [3.5, 3.6, 9.5], t: [0.3, Y, 0.4], fov: 38},
    {at: tIzon - 0.2, p: [-0.5, 5.6, 13.0], t: [1.6, Y, 1.0], fov: 36},
    {at: tIzon + 1.8, p: [OUT[0] + 0.6, OUT[1] + 1.3, OUT[2] + 3.4], t: OUT, fov: 34, sx: 380, e: (k) => 1 - Math.pow(1 - k, 4)},
    {at: tIzon + 1.8 + 5.0, p: [1.6, 7.6, 15.5], t: [1.4, Y, 0.8], fov: 36, sx: 470},
    {at: tGyaku + 0.6, p: [1.2, 8.0, 14.5], t: [1.0, Y, 0.5], fov: 36, sx: 470},
    {at: END, p: [-2.2, 11.5, 10.5], t: [0.6, Y, 0.3], fov: 40, sx: 470},
  ];
  const c = cam(t, keys.map((k) => ({...k, sx: k.sx ?? 420})), 0.8);
  // 外の点: 線が閉じる前から外に置き、「呼び出せない」から冷えて沈む（0.28 まで。消えきらない）
  const outIn = out3(prog(t, tAta + 1.0, tAta + 1.6));
  const cool = inOut(prog(t, tYobi, tYobi + 2.2));
  const outO = outIn * lerp(1, 0.32, cool);
  const outCol = mix('#C9CDD3', C.ash, cool);
  // 機会: 「逆に」から線が燃え上がる
  const flare = inOut(prog(t, tGyaku - 0.1, tGyaku + 0.6));
  const flow = inOut(prog(t, tPlug, tPlug + 0.8));
  const coreIn = outBack(prog(t, 0.2, 1.0));
  const coreR = 0.42 * coreIn * (1 + 0.25 * flare);
  const pulseO = clamp(prog(t, tHisho, tHisho + 0.6)) * (1 - 0.5 * clamp(prog(t, tIzon, tIzon + 1))) + flow;
  const ringClose = inOut(prog(t, shot(N - 1) + 0.2, shot(N - 1) + 1.4));
  const tagP = P(c, OUT[0], OUT[1] + 0.55, OUT[2]);
  const aiP = P(c, CORE[0], CORE[1] + 0.95, CORE[2]);
  const sAta = slam(t, tAta + 0.05, {s: 1.9, x: -60, r: -3, out: tIzon - 0.35, outY: -120});
  const sYobi = slam(t, tYobi + 0.1, {s: 2.1, x: -80, r: -4, out: tGyaku - 0.3, outX: -200});
  const sPlug = slam(t, tPlug + 0.05, {s: 1.8, y: 80, r: 3});
  const sFure = slam(t, tFure + 0.05, {s: 2.2, y: 60, r: -3, grow: 0.03});
  const W1 = mix(C.paper, '#FFFFFF', 0);
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 100% at 64% 46%, ${C.night2} 0%, ${C.night} 70%)`}}>
      {/* 機会の閃き: 地の面ごと青く明るむ */}
      <AbsoluteFill style={{background: `radial-gradient(70% 70% at 66% 50%, rgba(79,168,255,${(0.22 * flare * (1 - 0.6 * prog(t, tGyaku + 0.6, END))).toFixed(3)}) 0%, rgba(79,168,255,0) 70%)`}} />
      <G>
        <GlowStage cam={c} fog={[C.night, 14, 42]}>
          <Dust n={1100} spread={[70, 26, 70]} center={[0, 2, -6]} size={0.11} color="#8fbfff" o={0.75} />
          {/* 床の同心円（舞台の目盛り） */}
          {[2.2, 3.3, 4.6, 6.2].map((r, i) => (
            <mesh key={i} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[r - 0.012, r + 0.012, 160]} />
              <meshBasicMaterial color={C.glow} transparent opacity={0.13 * coreIn} depthWrite={false} />
            </mesh>
          ))}
          <Node p={CORE} r={coreR} color={C.glow} core={C.glowHot} glow={2.2 + 1.5 * flare} />
          <Halo p={CORE} size={8 * coreIn * (1 + flare)} color={C.glow} o={0.35} />
          {nodes.map((p, i) => {
            const k = out3(prog(t, shot(i), shot(i) + 0.45));
            const nb = nodes[(i + 1) % N];
            const arcK = inOut(prog(t, shot(N - 1) + 0.2 + i * 0.12, shot(N - 1) + 0.75 + i * 0.12));
            return (
              <group key={i}>
                <Beam a={CORE} b={p} k={k} w={0.028 * (1 + 0.8 * flare)} color={C.glow} core={C.glowHot} glow={1 + 1.2 * flare} />
                <Beam a={p} b={nb} k={arcK} w={0.022 * (1 + 0.6 * flare)} color={C.glow} core={C.glowHot} glow={0.9 + flare} />
                <Node p={p} r={0.2 * outBack(prog(t, shot(i) + 0.3, shot(i) + 0.7))} color={C.glow} core={C.glowHot} glow={1.4 + flare} />
                <Shock p={[p[0], 0.05, p[2]]} t={t} t0={shot(i) + 0.42} r1={1.4} dur={0.8} color={C.glow} />
                <Pulses a={CORE} b={p} t={t} n={2 + Math.round(3 * flow)} period={lerp(1.3, 0.55, flow)} size={0.5 + 0.4 * flow} color={C.glowHot} o={clamp(pulseO) * k} seed={i} />
                <Pulses a={p} b={nb} t={t} n={2} period={1.6} size={0.4} color={C.glowHot} o={flow * arcK} seed={i + 20} />
              </group>
            );
          })}
          <Shock p={[0, 0.05, 0]} t={t} t0={shot(N - 1) + 1.0} r1={9} dur={1.4} color={C.glow} w={0.08} />
          <Shock p={[0, 0.05, 0]} t={t} t0={tGyaku} r1={14} dur={1.6} color={C.glowHot} w={0.14} />
          <Shock p={[0, 0.05, 0]} t={t} t0={tPlug + 0.1} r1={11} dur={1.4} color={C.glow} w={0.08} />
          {/* 輪の外の点: 線は来ない。冷えて沈むが、消えきらない */}
          <Node p={OUT} r={0.24 * outIn} color={outCol} core={outCol} glow={lerp(0.9, 0.25, cool)} o={outO} halo={outCol} />
        </GlowStage>
        <Txt text="AI" x={aiP.x} y={aiP.y - 44} size={44} weight={800} color={C.glowHot} anchor="c" o={clamp(prog(t, 0.6, 1.0)) * (1 - clamp(prog(t, tIzon - 0.4, tIzon)) + clamp(prog(t, tIzon + 6.0, tIzon + 6.6)))} box />
        <Line t={t} text="つながらない" x={tagP.x} y={tagP.y - 70} size={54} weight={800} color={C.ember} anchor="c" t0={tIzon + 1.0} t1={tGyaku - 0.2} o={lerp(1, 0.75, cool)} />
      </G>
      {/* 画面の語（正面の層） */}
      <G dy={kv(t, [[0, 16], [END, -14]])}>
        <Line t={t} text="当たり前に、" x={128} y={250} size={64} weight={700} color={C.mist} t0={tAta - 0.2} t1={tIzon - 0.4} />
        <Txt text="なる。" x={120} y={340} size={170} color={C.paper} {...sAta} />
        <Line t={t} text="秘書のように、" x={128} y={590} size={72} weight={800} color={C.glowHot} t0={tHisho} t1={tIzon - 0.4} />
        <Line t={t} text="手配してくれる。" x={128} y={688} size={52} weight={700} color={C.mist} t0={tTehai} t1={tIzon - 0.4} />
        <Line t={t} text="依存が、寄る。" x={128} y={630} size={58} weight={700} color={C.mist} t0={tIzon} t1={tGyaku - 0.4} />
        <Txt text="呼び出せない。" x={116} y={718} size={128} color={C.paper} {...sYobi} />
        <Line t={t} text="使いにくい。" x={128} y={880} size={84} weight={900} color={C.ember} t0={tTsukai} t1={tGyaku - 0.4} />
        <Line t={t} text="逆に、" x={128} y={240} size={64} weight={700} color={C.mist} t0={tGyaku} />
        <Txt text="プラグインなら、" x={120} y={330} size={104} color={C.glowHot} {...sPlug} />
        <Line t={t} text="エージェント越しに、" x={128} y={500} size={56} weight={700} color={C.mist} t0={tShizen - 0.9} />
        <Txt text="自然と、触れる。" x={116} y={600} size={124} color={W1} {...sFure} />
      </G>
    </AbsoluteFill>
  );
};
