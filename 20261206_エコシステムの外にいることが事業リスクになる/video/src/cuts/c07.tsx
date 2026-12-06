// 07 アメリカと中国（ユーザーの指示で原稿の「AIのレイヤーを押さえているのはアメリカと中国」から足したカット）。夜の面。
// 闇の中で二つの巨大な網が灯る →「ほぼアメリカと中国」で名前が着地 → オープンなモデルの札が二つの網から湧く →
// 「日本のものは見当たりません」で遠くの小さな灰の点「日本」へ寄る → 引いて、網の下に三枚の層の板 →
// 「つながりやすく」で二つの網の間に太い光の束が流れ、周りの小さな点が網へ線で引き寄せられる。日本の点は外のまま。
// 旗・企業名・ロゴは出さない。強さは原稿のまま（「ほぼ」「見当たりません」）。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, hash, inOut, kv, lerp, out3, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {cam, P} from '../stage';
import type {CamKey, V3} from '../cam';
import {Beam, Cloud, Dust, GlowStage, Halo, Node, Pulses, Shock} from '../glow';

const v = (p: string, n = 0) => vt('07', p, n);
const US: V3 = [-3.6, 1.6, 0];
const CN: V3 = [4.2, 1.6, -1.5];
const JP: V3 = [6.6, 0.6, 4.6];
const SAT = 26; // 周りの小さな点（周辺のサービス）

export const C07: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['07'];
  const tKowai = v('怖い');
  const tBenri = v('便利');
  const tHobo = v('ほぼ');
  const tOpen = v('オープン');
  const tNihon = v('日本');
  const tMiata = v('見当たりません');
  const tLayer = v('レイヤー');
  const tOsae = v('押さえて');
  const tTouzen = v('当然');
  const tTsuna = v('つながりやすく');
  const keys: CamKey[] = [
    {at: 0, p: [-3, 2.5, 13], t: [-1.5, 1.6, 0], fov: 40, sx: 380},
    {at: tHobo + 0.3, p: [0.5, 4.5, 19], t: [0.8, 1.5, -0.5], fov: 38, sx: 470},
    {at: tOpen + 1.8, p: [-1.0, 3.0, 17.0], t: [1.5, 1.6, -0.6], fov: 40, sx: 520},
    {at: tNihon - 0.1, p: [0.0, 3.4, 18.0], t: [2.0, 1.4, 0], fov: 40, sx: 520},
    // 日本の点へ寄る（速め）
    {at: tNihon + 1.3, p: [JP[0] - 1.2, JP[1] + 1.2, JP[2] + 4.2], t: JP, fov: 34, sx: 340, e: (k) => 1 - Math.pow(1 - k, 4)},
    {at: tMiata + 1.8, p: [JP[0] - 1.6, JP[1] + 1.4, JP[2] + 5.0], t: JP, fov: 34, sx: 340},
    // 引いて、層の板ごと見下ろす
    {at: tOsae + 1.2, p: [2.0, 12.0, 25], t: [0.8, 0.2, -0.5], fov: 38, sx: 420},
    {at: tTsuna + 0.5, p: [0.5, 7.5, 23], t: [2.2, 1.2, 0.5], fov: 38, sx: 330},
    {at: END, p: [4.0, 5.5, 21], t: [2.6, 1.2, 0.8], fov: 40, sx: 330},
  ];
  const c = cam(t, keys, 0.8);
  const spin = t * 0.12;
  const rev = out3(prog(t, 0.15, tHobo + 0.6));
  const hot = inOut(prog(t, tTsuna - 0.2, tTsuna + 1.0));
  const layer = inOut(prog(t, tLayer - 0.2, tLayer + 1.2));
  const usL = P(c, US[0], US[1] + 3.4, US[2]);
  const cnL = P(c, CN[0], CN[1] + 3.4, CN[2]);
  const jpL = P(c, JP[0], JP[1] + 0.6, JP[2]);
  const labO = clamp(prog(t, tHobo + 0.2, tHobo + 0.6));
  // オープンなモデルの札: 二つの網から湧いて周回する
  const chips: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const home = i % 2 ? CN : US;
    const s0 = tOpen + i * 0.08;
    const k = out3(prog(t, s0, s0 + 0.9));
    if (k <= 0) continue;
    const a = hash(i * 3.3) * Math.PI * 2 + t * (0.5 + hash(i) * 0.4);
    const rr = lerp(0.3, 3.4 + hash(i * 7.1) * 1.2, k);
    const p: V3 = [home[0] + rr * Math.cos(a), home[1] + (hash(i * 5.5) - 0.5) * 2.2 * k, home[2] + rr * Math.sin(a)];
    chips.push(
      <mesh key={i} position={p} rotation={[0.3, a, 0.2]}>
        <boxGeometry args={[0.55, 0.36, 0.04]} />
        <meshBasicMaterial color={C.glowHot} transparent opacity={0.85 * k * (1 - 0.6 * layer)} />
      </mesh>,
    );
  }
  // 周りの小さな点: 「つながりやすく」で近い網へ線が伸び、少し引き寄せられる
  const sats: React.ReactNode[] = [];
  for (let i = 0; i < SAT; i++) {
    const home = hash(i * 9.1) > 0.5 ? CN : US;
    const a = (i / SAT) * Math.PI * 2;
    const r0 = 9 + hash(i * 2.3) * 3;
    const pull = hot * 0.35;
    const base: V3 = [0.3 + r0 * Math.cos(a), 0.4 + (hash(i * 4.4) - 0.5) * 2, -0.8 + r0 * Math.sin(a) * 0.7];
    const p: V3 = [lerp(base[0], home[0], pull), lerp(base[1], home[1], pull), lerp(base[2], home[2], pull)];
    const k = inOut(prog(t, tTsuna + i * 0.05, tTsuna + 0.6 + i * 0.05));
    sats.push(
      <group key={i}>
        <Node p={p} r={0.09} color={C.glow} core={C.glowHot} glow={1.2} o={clamp(prog(t, tLayer, tLayer + 0.8)) * 0.9} />
        <Beam a={p} b={home} k={k} w={0.012} color={C.glow} core={C.glowHot} glow={0.8} />
        <Pulses a={p} b={home} t={t} n={1} period={1.1} size={0.35} color={C.glowHot} o={k} seed={i + 40} />
      </group>,
    );
  }
  const sHobo = slam(t, tHobo + 0.1, {s: 1.9, x: -70, r: -4, out: tNihon - 0.35, outY: -130});
  const sNihon = slam(t, tMiata + 0.05, {s: 2.0, y: 70, r: 3, out: tLayer - 0.3, outX: -220});
  const sTsuna = slam(t, tTsuna + 0.05, {s: 1.9, y: 80, r: -3, grow: 0.03});
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 100% at 62% 45%, ${C.night2} 0%, ${C.night} 72%)`}}>
      <GlowStage cam={c} fog={[C.night, 22, 70]}>
        <Dust n={1600} spread={[110, 40, 110]} center={[0, 2, -10]} size={0.13} color="#8fbfff" o={0.7} />
        {/* AI のレイヤー: 網の下の三枚の板 */}
        {[0, 1, 2].map((i) => (
          <group key={i}>
            {[US, CN].map((q, j) => (
              <mesh key={j} position={[q[0], -1.4 - i * 0.9 + (1 - layer) * -3, q[2]]} rotation={[-Math.PI / 2, 0, spin * 0.3 + j]}>
                <planeGeometry args={[7.5 - i * 0.6, 7.5 - i * 0.6]} />
                <meshBasicMaterial color={C.glow} transparent opacity={(0.16 - i * 0.03) * layer} blending={2} depthWrite={false} side={2} />
              </mesh>
            ))}
          </group>
        ))}
        <Cloud center={US} R={3.6} n={190} seed={11} spin={spin} reveal={rev} color={C.glow} size={0.55} linkO={0.45 + 0.3 * hot} />
        <Cloud center={CN} R={3.6} n={190} seed={29} spin={-spin * 0.9} reveal={rev} color={C.glow} size={0.55} linkO={0.45 + 0.3 * hot} />
        <Node p={US} r={0.55 * outBack(prog(t, 0.3, 1.1))} color={C.glow} core={C.glowHot} glow={2.4 + hot} />
        <Node p={CN} r={0.55 * outBack(prog(t, 0.6, 1.4))} color={C.glow} core={C.glowHot} glow={2.4 + hot} />
        <Shock p={[US[0], US[1], US[2]]} t={t} t0={tHobo + 0.1} r1={8} dur={1.2} color={C.glow} w={0.08} />
        <Shock p={[CN[0], CN[1], CN[2]]} t={t} t0={tHobo + 0.35} r1={8} dur={1.2} color={C.glow} w={0.08} />
        {chips}
        {/* 二つの網のあいだの太い光の束 */}
        <Beam a={US} b={CN} k={hot} w={0.06 + 0.05 * hot} color={C.glow} core={C.glowHot} glow={1.8} />
        <Pulses a={US} b={CN} t={t} n={6} period={0.9} size={0.9} color={C.glowHot} o={hot} seed={3} />
        <Pulses a={US} b={CN} t={t} n={6} period={1.1} size={0.9} color={C.glowHot} o={hot} seed={7} reverse />
        <Shock p={[(US[0] + CN[0]) / 2, 1.6, (US[2] + CN[2]) / 2]} t={t} t0={tTsuna + 0.2} r1={16} dur={1.6} color={C.glowHot} w={0.14} />
        {sats}
        {/* 日本: 遠くの小さな灰の点。線は来ない */}
        <Node p={JP} r={0.16} color={C.ash} core="#4A505A" glow={0.35} o={clamp(prog(t, 0.8, 1.6))} halo={C.ash} />
        <Halo p={JP} size={1.4} color="#6B727C" o={0.18 * clamp(prog(t, tNihon, tNihon + 0.6))} />
      </GlowStage>
      <Txt text="アメリカ" x={usL.x} y={usL.y - 40} size={60} weight={900} color={C.glowHot} anchor="c" o={labO * (1 - 0.6 * clamp(prog(t, tNihon, tNihon + 0.5)) * (1 - layer))} box />
      <Txt text="中国" x={cnL.x} y={cnL.y - 40} size={60} weight={900} color={C.glowHot} anchor="c" o={labO * (1 - 0.6 * clamp(prog(t, tNihon, tNihon + 0.5)) * (1 - layer))} box />
      <Line t={t} text="日本" x={jpL.x} y={jpL.y - 76} size={54} weight={800} color={C.mist} anchor="c" t0={tNihon} box />
      <G dy={kv(t, [[0, 16], [END, -14]])}>
        <Line t={t} text="さらに、怖いのは。" x={128} y={180} size={60} weight={700} color={C.mist} t0={tKowai - 0.25} t1={tNihon - 0.4} />
        <Line t={t} text="これだけ便利な、AI。" x={128} y={262} size={60} weight={700} color={C.mist} t0={tBenri} t1={tNihon - 0.4} />
        <Txt text="ほぼ、米中だけ。" x={116} y={610} size={140} color={C.paper} {...sHobo} />
        <Line t={t} text="オープンなモデルも、" x={128} y={830} size={64} weight={800} color={C.glowHot} t0={tOpen} t1={tNihon - 0.4} />
        <Line t={t} text="日本のものは、" x={128} y={640} size={60} weight={700} color={C.mist} t0={tNihon} t1={tLayer - 0.35} />
        <Txt text="見当たらない。" x={116} y={730} size={140} color={C.paper} {...sNihon} />
        <Line t={t} text="AIのレイヤーを、" x={128} y={180} size={60} weight={700} color={C.mist} t0={tLayer} />
        <Line t={t} text="押さえている。" x={128} y={262} size={96} weight={900} color={C.paper} t0={tOsae} />
        <Line t={t} text="当然、" x={128} y={680} size={60} weight={700} color={C.mist} t0={tTouzen} />
        <Txt text="つながりやすく、" x={116} y={760} size={120} color={C.glowHot} {...sTsuna} />
        <Line t={t} text="できている。" x={128} y={910} size={64} weight={800} color={C.paper} t0={tTsuna + 0.9} />
      </G>
    </AbsoluteFill>
  );
};
