// 01 なり得る。紙の面。「外にいると、なり得る。」が先に着地 → 声のサービス名ごとに点が弾んで灯り、名前が着地 →
// 「ほとんどがアメリカ発」で五つの点が線でつながり、光が流れる → LINE と Chatwork は下に灰の点で離れたまま（パン 3 秒）。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, out3, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {Dots, P, Stage3D, cam} from '../stage';
import type {CamKey, V3} from '../cam';
import {Beam, Node, Pulses, Shock} from '../glow';

const v = (p: string, n = 0) => vt('01', p, n);
const FIVE: {name: string; say: string; p: V3}[] = [
  {name: 'Google', say: 'グーグル', p: [-2.3, 0.0, 0.4]},
  {name: 'Slack', say: 'スラック', p: [-1.2, 1.3, -0.4]},
  {name: 'Dropbox', say: 'ドロップボックス', p: [0.1, 1.9, 0]},
  {name: 'GitHub', say: 'ギットハブ', p: [1.2, 1.2, -0.5]},
  {name: 'Notion', say: 'ノーション', p: [2.0, -0.1, 0.3]},
];
const TWO: {name: string; p: V3}[] = [
  {name: 'LINE', p: [-0.9, -2.2, 0.8]},
  {name: 'Chatwork', p: [0.8, -2.8, 0.4]},
];

export const C01: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['01'];
  const tHoto = v('ほとんど');
  const tAme = v('アメリカ発');
  const tLine = v('ライン');
  const tAmari = v('あまり');
  const tTsuna = v('つながっていない');
  const tRisk = v('リスク');
  const keys: CamKey[] = [
    {at: 0, p: [-3.5, 2.6, 7.5], t: [-0.6, 1.6, 0], fov: 40, roll: -4, sx: 400},
    {at: tHoto, p: [0.5, 2.0, 11.5], t: [0.0, 1.4, 0], fov: 38, roll: 0, sx: 400},
    {at: tLine - 0.2, p: [1.2, 2.2, 12.0], t: [0.3, 1.2, 0], fov: 38, sx: 400},
    // パン（3 秒・ゆっくり）: 五つの名前から、離れた二つへ
    {at: tLine + 2.8, p: [1.4, 0.6, 12.5], t: [0.9, -0.6, 0], fov: 38, sx: 400},
    {at: END, p: [2.4, 0.2, 13.5], t: [1.2, -0.4, 0], fov: 40, roll: 2, sx: 400},
  ];
  const c = cam(t, keys, 0.8);
  const link = (i: number) => inOut(prog(t, tHoto + 0.3 + i * 0.22, tHoto + 0.75 + i * 0.22));
  const sNari = slam(t, 0.35, {s: 2.2, x: -90, r: -5, dur: 0.5, out: tHoto - 0.3, outY: -160});
  const sAme = slam(t, tAme - 0.05, {s: 2.0, y: 90, r: 4});
  const flow = clamp(prog(t, tHoto + 1.4, tHoto + 2.0));
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Dots dx={-t * 14} dy={t * 4} o={0.55} />
      <Stage3D cam={c} boxes={[]} shadowO={0}>
        {FIVE.map((f, i) => {
          const t0 = v(f.say) - 0.05;
          const k = outBack(prog(t, t0, t0 + 0.5));
          return (
            <group key={i}>
              <Node p={f.p} r={0.26 * k} color={C.blue} core={C.blue} glow={1.6} mode="normal" halo="#6FA4E0" />
              <Shock p={f.p} t={t} t0={t0 + 0.1} r1={1.3} dur={0.7} color={C.blue} w={0.04} rx={0} mode="normal" o={0.7} />
              {i < 4 ? <Beam a={f.p} b={FIVE[i + 1].p} k={link(i)} w={0.035} color={C.blue} glow={0.8} mode="normal" /> : null}
              {i < 4 ? <Pulses a={f.p} b={FIVE[i + 1].p} t={t} n={2} period={1.2} size={0.7} color="#5C9AE6" o={flow * 0.9} seed={i} mode="normal" /> : null}
            </group>
          );
        })}
        {TWO.map((f, i) => {
          const t0 = tLine + i * 0.55;
          const k = out3(prog(t, t0, t0 + 0.6));
          return <Node key={i} p={[f.p[0], f.p[1] + (1 - k) * 2.5, f.p[2]]} r={0.22} color={C.gray} core="#B8B2A8" glow={0.8} o={k} mode="normal" halo="#B8B2A8" />;
        })}
      </Stage3D>
      {FIVE.map((f, i) => {
        const q = P(c, f.p[0], f.p[1], f.p[2]);
        return <Line key={i} t={t} text={f.name} x={q.x + 40} y={q.y - 26} size={50} weight={800} color={C.ink} t0={v(f.say) + 0.05} dir="left" box />;
      })}
      {TWO.map((f, i) => {
        const q = P(c, f.p[0], f.p[1], f.p[2]);
        return <Line key={i} t={t} text={f.name} x={q.x + 36} y={q.y - 24} size={46} weight={700} color={C.gray} t0={tLine + i * 0.55 + 0.35} dir="left" box />;
      })}
      <G dy={kv(t, [[0, 14], [END, -16]])}>
        <Line t={t} text="外にいると、" x={128} y={196} size={84} weight={800} t0={0.1} t1={tHoto - 0.35} />
        <Txt text="なり得る。" x={112} y={300} size={210} {...sNari} />
        <Line t={t} text="事業リスクに、" x={128} y={560} size={64} weight={700} color={C.gray} t0={0.75} t1={tHoto - 0.35} />
        <Txt text="アメリカ発。" x={112} y={250} size={170} {...sAme} />
        <Line t={t} text="あまり、" x={128} y={500} size={64} weight={700} color={C.gray} t0={tAmari - 0.1} />
        <Line t={t} text="見かけない。" x={128} y={580} size={64} weight={700} color={C.gray} t0={tAmari + 0.4} />
        <Line t={t} text="不便で、終わらない。" x={128} y={720} size={72} weight={900} color={C.ink} t0={tTsuna} />
        <Line t={t} text="リスクに、なりつつある。" x={128} y={830} size={60} weight={800} color={C.rust} t0={tRisk} />
      </G>
    </AbsoluteFill>
  );
};
