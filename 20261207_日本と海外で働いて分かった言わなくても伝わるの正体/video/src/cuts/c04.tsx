// 04 言う。上から三つの空の吹き出しが落ちてきて弾む（上に二つ、下に大きく一つ）。左に「すでに、」「関係ができている。」「気持ちよさ。」→
// 声の「仕事の普通は、言う」で、上の左・上の右・下の順に「言う。」が叩き込まれる（下がいちばん大きい）。クレーン（3 秒）で下の「言う。」へ →
// 「アドオン。」「当然ではない。」「最初から、」「期待しない。」は灰で、吹き出しの外に置く。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, E_SLAM, G, Line, kv, outBack, prog, wobble} from '../kit';
import {damped} from '../lib/anim';
import {D, vt} from '../timeline';
import {BubbleProxies, BubbleStage, InBubble, cam, type Bub} from '../bubble';
import {Paper} from '../stage';
import {aim, punch, withPunch} from '../shot';

const v = (p: string, n = 0) => vt('04', p, n);

export const C04: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['04'];
  const tSude = v('すでに');
  const tKan = v('関係');
  const tKimo = v('気持ち');
  const tFutsu = v('普通');
  const tIu = v('「言う');
  const tAdd = v('アドオン');
  const tSai = v('最初');
  const tKitai = v('期待');
  const hits = [tIu, tIu + 0.24, tIu + 0.5];
  const keys = [
    aim(0, 3.38, 0.3, 20, 1400, 560, {roll: 5}),
    aim(1.4, 3.38, 0.3, 16.5, 1390, 540, {roll: 2}),
    aim(tKan + 0.5, 3.38, 0.3, 15.8, 1395, 545, {roll: -2, ry: 8}),
    aim(tIu - 0.1, 3.38, 1.95, 15.2, 1395, 330, {roll: -1}),
    // クレーン（3 秒）: 上の小さな「言う。」から、下の大きな「言う。」へ
    {...aim(tIu + 2.7, 3.38, -1.35, 13.8, 1400, 650, {roll: 2.5}), e: (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)},
    aim(tAdd + 0.6, 3.38, 0.3, 16.6, 1420, 560, {roll: -4, ry: 12}),
    aim(END, 3.38, 0.3, 15.6, 1420, 560, {roll: 3, ry: -6}),
  ];
  const p = punch(t, hits, 0.8) + punch(t, [hits[2]], 0.6);
  const c = withPunch(cam(t, keys, 1.0), p);
  const drop = (t0: number) => outBack(prog(t, t0, t0 + 0.75));
  const mk = (t0: number, hit: number, base: Omit<Bub, 'y'> & {y: number}, ph: number, dir: 1 | -1): Bub => {
    const k = drop(t0);
    const sq = damped(t, hit, 0.1, 2.2, 5);
    return {
      ...base,
      y: base.y + (1 - k) * 9 + dir * kv(t, [[0, -0.1], [END, 0.12]]) + 0.06 * wobble(t, ph, 5),
      rz: (1 - k) * 25 * dir + (base.rz ?? 0) + 1.5 * wobble(t, ph + 1, 6),
      ry: (base.ry ?? 0) + 3 * wobble(t, ph + 2, 7),
      sx: 1 + sq,
      sy: 1 - sq,
      o: k > 0 ? 1 : 0,
    };
  };
  const TL = mk(0.25, hits[0], {x: 1.6, y: 1.95, w: 2.8, h: 1.8, tail: {at: -0.7, dx: -0.45, len: 0.55, base: 0.26}}, 1, 1);
  const TR = mk(0.42, hits[1], {x: 5.15, y: 1.95, w: 2.8, h: 1.8, tail: {at: 0.7, dx: 0.45, len: 0.55, base: 0.26}}, 4, 1);
  const BB = mk(0.6, hits[2], {x: 3.38, y: -1.35, w: 6.3, h: 2.9, tail: {at: 0, dx: 0.1, len: 0.75, base: 0.36}}, 7, -1);
  const bubbles = [TL, TR, BB];
  return (
    <AbsoluteFill>
      <Paper c={c} t={t} />
      <BubbleStage cam={c} bubbles={bubbles} />
      <BubbleProxies cam={c} bubbles={bubbles} />
      <InBubble t={t} c={c} b={TL} text="言う。" t0={hits[0]} size={0.62} color={C.blue} />
      <InBubble t={t} c={c} b={TR} text="言う。" t0={hits[1]} size={0.62} color={C.blue} />
      <InBubble t={t} c={c} b={BB} text="言う。" t0={hits[2]} size={1.45} color={C.blue} dur={0.5} />
      <G dx={kv(t, [[0, -40], [END, 46]])} dy={kv(t, [[0, 20], [END, -20]])} s={1 + 0.03 * p} ox={300} oy={450}>
        <Line t={t} text="すでに、" x={112} y={300} size={60} weight={700} color={C.gray} t0={tSude} t1={tFutsu - 0.25} dir="left" />
        <Line t={t} text="関係ができている。" x={112} y={384} size={84} t0={tKan} t1={tFutsu - 0.2} />
        <Line t={t} text="気持ちよさ。" x={112} y={510} size={64} weight={700} color={C.gray} t0={tKimo} t1={tFutsu - 0.15} dir="right" />
        <Line t={t} text="普通は、" x={112} y={120} size={76} weight={800} color={C.gray} t0={tFutsu} dir="left" />
        <Line t={t} text="当然ではない。" x={112} y={430} size={54} weight={700} color={C.gray} t0={tAdd + 0.5} />
        <Line t={t} text="最初から、" x={112} y={508} size={54} weight={700} color={C.gray} t0={tSai} />
        <Line t={t} text="期待しない。" x={112} y={586} size={64} weight={700} color={C.gray} t0={tKitai} />
        <Line t={t} text="アドオン。" x={112} y={760} size={72} weight={800} color={C.gray} t0={tAdd} dir="left" />
      </G>
    </AbsoluteFill>
  );
};
