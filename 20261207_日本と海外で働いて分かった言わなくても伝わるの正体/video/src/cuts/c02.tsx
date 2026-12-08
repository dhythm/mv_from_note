// 02 出発点。右下に空の吹き出し。「逆の意味で、」「届く。」は右の外から飛び込み、吹き出しの上をかすめて通り過ぎる（中へは入らない。
// かすめた吹き出しが揺れる）→「成立しない。」が錆色で着地 →「まず、」→「言葉にする。」が吹き出しの中へ →
// ティルト（3 秒）で外の語から「出発点。」へ。上の語は抜け、「成立しない。」は小さく下へ退く。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, E_SLAM, G, Line, Txt, clamp, kv, prog, slam, wobble} from '../kit';
import {damped} from '../lib/anim';
import {D, vt} from '../timeline';
import {BubbleProxies, BubbleStage, InBubble, cam, type Bub} from '../bubble';
import {Paper} from '../stage';
import {aim, pop, punch, withPunch} from '../shot';

const v = (p: string, n = 0) => vt('02', p, n);

// 右の外から飛び込み、上の列を通って左の定位置へ収まる語
function fly(t: number, t0: number, dur: number) {
  const k = prog(t, t0, t0 + dur);
  const e = E_SLAM(k);
  return {dx: (1 - e) * 1500, dy: -Math.sin(Math.PI * Math.min(1, k * 1.25)) * 70 * (1 - e), mv: k > 0 && k < 0.85, o: clamp(k * 8)};
}

export const C02: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['02'];
  const tZen = v('前提');
  const tFly = v('言わなくても');
  const tSei = v('成立');
  const tMazu = v('まず');
  const tKoto = v('言葉');
  const tShu = v('出発点');
  const BX = 3.55;
  const BY = -0.95;
  const keys = [
    aim(0, BX, BY, 17.5, 1420, 690, {roll: 5}),
    aim(tFly, BX, BY, 16.0, 1400, 680, {roll: 2, ry: 8}),
    aim(tSei + 0.6, BX, BY, 14.2, 1395, 700, {roll: -3, ry: -6}),
    // ティルト（3 秒）: 外の語から「言葉にする。」「出発点。」へ
    aim(tMazu, BX, BY, 14.6, 1400, 610, {roll: -2}),
    aim(tKoto + 0.6, BX, BY, 12.8, 1395, 660, {roll: 2.5}),
    aim(tShu + 0.7, BX, BY, 15.4, 1410, 700, {roll: 5, ry: 10}),
    aim(END, BX, BY, 14.6, 1420, 690, {roll: 6, ry: 12}),
  ];
  const p = punch(t, [tSei, tShu], 1) + punch(t, [tKoto], 0.6);
  const c = withPunch(cam(t, keys, 1.0), p);
  const pp = pop(t, 0.05, 0.6);
  const graze = damped(t, tFly + 0.55, 1, 2.6, 4.5);
  const sq = damped(t, tKoto, 0.08, 2.3, 5.5);
  const bub: Bub = {
    x: BX + kv(t, [[0, 0.35], [END, -0.35]]),
    y: BY + 0.08 * wobble(t, 2, 5) + graze * 0.12,
    w: 6.0,
    h: 3.9,
    ry: kv(t, [[0, 12], [END, -12]]) + 2 * wobble(t, 4, 6),
    rx: 2 * wobble(t, 6, 7) - graze * 6,
    rz: pp.rz + graze * 4 + kv(t, [[0, -2], [END, 2]]),
    s: pp.s,
    o: pp.o,
    sx: 1 + sq,
    sy: 1 - sq,
    tail: {at: 0.7, dx: 0.7, len: 0.9, base: 0.45},
  };
  const kB = E_SLAM(prog(t, tShu - 0.15, tShu + 0.55));
  const sSei = slam(t, tSei, {s: 2.0, x: -120, r: -5});
  const sShu = slam(t, tShu, {s: 2.2, y: -60, r: 4});
  const f1 = fly(t, tFly, 0.9);
  const f2 = fly(t, tFly + 0.18, 0.9);
  return (
    <AbsoluteFill>
      <Paper c={c} t={t} />
      <BubbleStage cam={c} bubbles={[bub]} />
      <BubbleProxies cam={c} bubbles={[bub]} />
      <InBubble t={t} c={c} b={bub} text="言葉にする。" t0={tKoto} size={0.78} color={C.blue} />
      <G dx={kv(t, [[0, 40], [END, -8]])} dy={kv(t, [[0, -16], [END, 22]])} s={1 + 0.03 * p} ox={400} oy={450}>
        <Txt text="成立しない。" x={108} y={140} size={150} color={C.rust} {...sSei} s={sSei.s * (1 - 0.6 * kB)} dy={sSei.dy + kB * 720} mv={sSei.mv || (kB > 0 && kB < 1)} />
        <Txt text="逆の意味で、" x={112} y={380} size={64} weight={800} o={f1.o * (1 - kB)} dx={f1.dx - kB * 260} dy={f1.dy} mv={f1.mv || kB > 0} />
        <Txt text="届く。" x={112} y={466} size={64} weight={800} o={f2.o * (1 - kB)} dx={f2.dx - kB * 260} dy={f2.dy} mv={f2.mv || kB > 0} />
        <Line t={t} text="前提が、" x={112} y={610} size={56} weight={700} color={C.gray} t0={tZen} t1={tShu - 0.2} />
        <Line t={t} text="違う。" x={112} y={690} size={56} weight={700} color={C.gray} t0={tZen + 0.35} t1={tShu - 0.15} />
        <Line t={t} text="まず、" x={112} y={830} size={72} weight={900} color={C.blue} t0={tMazu} dy={-kB * 470} mv={kB > 0 && kB < 1} />
        <Txt text="出発点。" x={104} y={120} size={160} {...sShu} />
        <Line t={t} text="国も経歴も、" x={112} y={520} size={56} weight={700} color={C.gray} t0={tShu + 0.5} />
        <Line t={t} text="違う同僚。" x={112} y={598} size={56} weight={700} color={C.gray} t0={tShu + 0.8} />
      </G>
    </AbsoluteFill>
  );
};
