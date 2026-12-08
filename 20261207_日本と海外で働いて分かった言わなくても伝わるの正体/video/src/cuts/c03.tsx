// 03 心地よさ。構図を左右反転: 二つの吹き出しが左、語の列が右。
// 二つの空の吹き出しが左右から寄って並び、同じ拍で揺れながら同じ向きへ進む（トラッキング。カメラが並走し、紙の点が流れる）。
// 声の「本当に楽です」で寄り、右の吹き出しに「本当に、楽。」（左は空のまま。言わなくても通じている）→
// 「心地よさ。」が特大で着地（引いて回り込む）、「人の価値。」→ 灰の「悪いものでは、」「ない。」→「阿吽の呼吸。」「軽くなる。」を残す。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, E_SLAM, G, Line, Txt, kv, prog, slam} from '../kit';
import {damped} from '../lib/anim';
import {D, vt} from '../timeline';
import {BubbleProxies, BubbleStage, InBubble, cam, type Bub} from '../bubble';
import {Paper} from '../stage';
import {aim, punch, withPunch} from '../shot';
import type {V3} from '../cam';

const v = (p: string, n = 0) => vt('03', p, n);
const TX = 1010;

export const C03: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['03'];
  const tTsu = v('ツーカー');
  const tHon = v('本当');
  const tKoko = v('心地');
  const tKachi = v('人の価値');
  const tWaru = v('悪い');
  const tEnd = v('ません') + 0.6;
  // 二つは同じ速さで +x へ進み、カメラが並走する（トラッキング）
  const run = 0.32 * t;
  const keys = [
    aim(0, 0, -0.2, 19, 560, 640, {roll: -6}),
    aim(1.4, 0, -0.2, 15.5, 530, 600, {roll: -2}),
    aim(tHon + 0.6, 0, -0.2, 12.8, 520, 580, {roll: 3}),
    aim(tKoko + 0.7, 0, -0.2, 15.0, 520, 620, {roll: -3, ry: -12}),
    aim(tWaru + 0.6, 0, -0.2, 14.2, 520, 600, {roll: -5, ry: -8}),
    aim(END, 0, -0.2, 13.4, 520, 600, {roll: 4, ry: 6}),
  ];
  const p = punch(t, [tKoko], 1) + punch(t, [tHon], 0.6);
  const c0 = withPunch(cam(t, keys, 1.0), p);
  const c = {...c0, p: [c0.p[0] + run, c0.p[1], c0.p[2]] as V3, t: [c0.t[0] + run, c0.t[1], c0.t[2]] as V3};
  const kin = E_SLAM(prog(t, 0.1, 1.4));
  // 同じ拍で揺れる（二つの位相は同じ）
  const bob = 0.14 * Math.sin(t * 2.1);
  const sq = damped(t, tHon, 0.08, 2.3, 5.5);
  const A: Bub = {
    x: run - 1.65 - (1 - kin) * 9,
    y: -0.3 + bob,
    w: 3.0,
    h: 2.3,
    ry: (1 - kin) * 50 + 6,
    rz: (1 - kin) * -18 + 2.5 * Math.sin(t * 2.1 + 0.4),
    tail: {at: -0.6, dx: -0.55, len: 0.7, base: 0.32},
  };
  const B: Bub = {
    x: run + 1.65 + (1 - kin) * 9,
    y: -0.1 + bob,
    w: 3.0,
    h: 2.3,
    ry: (1 - kin) * -50 - 6,
    rz: (1 - kin) * 18 + 2.5 * Math.sin(t * 2.1 + 0.4),
    sx: 1 + sq,
    sy: 1 - sq,
    tail: {at: 0.6, dx: 0.55, len: 0.7, base: 0.32},
  };
  const sKoko = slam(t, tKoko, {s: 2.3, x: 160, r: 5});
  return (
    <AbsoluteFill>
      <Paper c={c} t={t} />
      <BubbleStage cam={c} bubbles={[A, B]} />
      <BubbleProxies cam={c} bubbles={[A, B]} />
      <InBubble t={t} c={c} b={B} text="本当に、楽。" t0={tHon} size={0.5} color={C.blue} />
      <G dx={kv(t, [[0, -40], [END, 50]])} dy={kv(t, [[0, 18], [END, -18]])} s={1 + 0.03 * p} ox={1400} oy={450}>
        <Line t={t} text="ツーカー。" x={TX} y={110} size={88} t0={tTsu + 0.05} dir="right" />
        <Txt text="心地よさ。" x={TX - 6} y={238} size={150} {...sKoko} />
        <Line t={t} text="人の価値。" x={TX} y={430} size={84} color={C.blue} t0={tKachi} dir="left" />
        <Line t={t} text="悪いものでは、" x={TX} y={570} size={60} weight={700} color={C.gray} t0={tWaru} />
        <Line t={t} text="ない。" x={TX} y={646} size={60} weight={700} color={C.gray} t0={tWaru + 0.4} />
        <Line t={t} text="阿吽の呼吸。" x={TX} y={800} size={52} weight={700} color={C.gray} t0={tEnd} dir="right" />
        <Line t={t} text="軽くなる。" x={TX} y={874} size={52} weight={700} color={C.gray} t0={tEnd + 0.4} dir="right" />
      </G>
    </AbsoluteFill>
  );
};
