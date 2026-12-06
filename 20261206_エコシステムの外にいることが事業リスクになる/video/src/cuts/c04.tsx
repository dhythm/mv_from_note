// 04 機会。紙の面。白紙の札が五枚並び、「一斉に送れる」で光の波が全部の札へ同時に届く →
// 「一社だけが電話」で端の札が列から滑り出て、縦長の電話の形へ回る（錆の縁）→ パン（3 秒）で外れた札へ →
// 「機会を与えている」で「機会。」が特大で着地。札は破らない。大きければ対応する、も残す。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, out3, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {Dots, FigProxies, P, Stage3D, cam, type Box} from '../stage';
import type {CamKey, V3} from '../cam';
import {Halo, Pulses, Shock} from '../glow';

const v = (p: string, n = 0) => vt('04', p, n);

export const C04: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['04'];
  const tMail = v('メール');
  const tIssha = v('一社');
  const tTema = v('手間');
  const tOoki = v('大きければ');
  const tToru = v('取るに');
  const tYame = v('やめても');
  const tHai = v('入っていない');
  const tKikai = v('機会');
  const keys: CamKey[] = [
    {at: 0, p: [-1.0, 3.4, 8.0], t: [0.0, 1.9, 0], fov: 38, roll: 3, sx: 400},
    {at: tIssha, p: [0.2, 3.2, 8.8], t: [0.4, 1.8, 0], fov: 38, sx: 400},
    // パン（3 秒）: 並んだメールの札から、一つだけの電話の札へ
    {at: tIssha + 3.0, p: [2.2, 2.8, 8.2], t: [2.0, 1.6, 0.6], fov: 38, sx: 400},
    {at: tHai, p: [1.0, 3.2, 10.0], t: [1.2, 1.7, 0.3], fov: 38, sx: 420},
    {at: END, p: [0.0, 4.5, 11.0], t: [1.0, 1.5, 0.3], fov: 40, roll: -2, sx: 420},
  ];
  const c = cam(t, keys, 0.8);
  const boxes: Box[] = [];
  const spots: V3[] = [];
  for (let i = 0; i < 5; i++) {
    const t0 = 0.15 + i * 0.1;
    const k = outBack(prog(t, t0, t0 + 0.45));
    const out = i === 4;
    const ko = out ? inOut(prog(t, tIssha + 0.1, tIssha + 0.9)) : 0;
    const drift = out ? -0.05 * Math.max(0, t - tIssha - 1) : 0.03 * Math.max(0, t - 2);
    const x = -2.0 + i * 1.25 + ko * 0.8 + drift;
    const z = ko * 1.6;
    const y = (1 - k) * 3;
    boxes.push({x, y, z, w: lerp(1.0, 0.62, ko), h: lerp(1.35, 1.75, ko), d: 0.08, color: out ? (ko > 0.5 ? '#FFF6F1' : C.card) : C.card, round: 0.08, ry: ko * -28, rz: ko * 6, o: clamp(prog(t, t0, t0 + 0.1))});
    if (out) boxes.push({x, y: y - 0.04, z: z - 0.05, w: lerp(1.0, 0.62, ko) + 0.12, h: lerp(1.35, 1.75, ko) + 0.12, d: 0.04, color: C.rust, round: 0.1, ry: ko * -28, rz: ko * 6, o: ko});
    spots.push([x, y + 0.7, z + 0.1]);
  }
  // 一斉送信: 左の送り口から光の粒が全部の札へ同時に届く（電話の札には届かない）
  const send = clamp(prog(t, tMail + 0.2, tMail + 0.5)) * (1 - clamp(prog(t, tIssha + 0.2, tIssha + 0.8)) * 0.6);
  const SRC: V3 = [-4.6, 2.6, 1.0];
  const ph = P(c, spots[4][0], spots[4][1] + 1.25, spots[4][2]);
  const sKikai = slam(t, tKikai - 0.05, {s: 2.2, y: 100, r: -4, grow: 0.03});
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Dots dx={-t * 12} o={0.5} />
      <Stage3D cam={c} boxes={boxes} shadowO={0.2}>
        {spots.slice(0, 4).map((p, i) => (
          <Pulses key={i} a={SRC} b={p} t={t} n={2} period={0.9} size={0.7} color="#5C9AE6" o={send} seed={i} mode="normal" />
        ))}
        <Halo p={SRC} size={1.6} color={C.blue} o={0.6 * send} mode="normal" />
        <Shock p={[spots[4][0], 0.02, spots[4][2]]} t={t} t0={tIssha + 0.9} r1={2.5} dur={0.8} color={C.rust} w={0.05} mode="normal" o={0.7} />
        <Shock p={[spots[4][0], 0.02, spots[4][2]]} t={t} t0={tKikai} r1={7} dur={1.1} color={C.rust} w={0.08} mode="normal" o={0.6} />
      </Stage3D>
      <FigProxies cam={c} boxes={boxes} />
      <Line t={t} text="電話" x={ph.x} y={ph.y - 64} size={56} weight={900} color={C.rust} anchor="c" t0={tIssha + 0.7} box />
      <G dy={kv(t, [[0, 14], [END, -14]])}>
        <Line t={t} text="一斉送信。" x={128} y={220} size={110} weight={900} t0={tMail} t1={tHai - 0.35} />
        <Line t={t} text="メール。" x={128} y={360} size={60} weight={700} color={C.gray} t0={tMail + 0.4} t1={tIssha - 0.2} />
        <Line t={t} text="一社だけ、" x={128} y={360} size={72} weight={900} t0={tIssha} t1={tHai - 0.35} />
        <Line t={t} text="手間と、危うさ。" x={128} y={470} size={80} weight={900} color={C.rust} t0={tTema} t1={tHai - 0.35} />
        <Line t={t} text="大きければ、対応する。" x={128} y={620} size={46} weight={700} color={C.gray} t0={tOoki} t1={tHai - 0.35} />
        <Line t={t} text="取るに足らない。" x={128} y={700} size={46} weight={700} color={C.gray} t0={tToru} t1={tHai - 0.35} />
        <Line t={t} text="やめても、いいのでは。" x={128} y={780} size={46} weight={700} color={C.gray} t0={tYame} t1={tHai - 0.35} />
        <Line t={t} text="やめる判断の、" x={128} y={250} size={64} weight={700} color={C.gray} t0={tHai} />
        <Txt text="機会。" x={112} y={340} size={230} color={C.rust} {...sKikai} />
      </G>
    </AbsoluteFill>
  );
};
