// 06 違う。構図を左右反転: 二つの吹き出しが左、語の列が右。
// 下に薄い吹き出し（空気で汲んだ側。中は灰の「だろう。」）、上の奥に白い吹き出し（ぼけている）。
// 声の「それでも」からラックフォーカス（3 秒）: 薄い側がぼけ、白い側が手前へ来てピントが合う。中の語はぼかさない →
// 声の「はっきり違います」で「はっきり、」「違う。」、白に「うまい人。」、薄に「下手な人。」→ 声のあとの語を残す。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Line, G, Txt, inOut, kv, prog, slam, wobble} from '../kit';
import {damped} from '../lib/anim';
import {D, vt} from '../timeline';
import {BubbleProxies, BubbleStage, InBubble, cam, type Bub} from '../bubble';
import {Paper} from '../stage';
import {aim, pop, punch, withPunch} from '../shot';

const v = (p: string, n = 0) => vt('06', p, n);
const TX = 1010;

export const C06: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['06'];
  const tBun = v('文脈');
  const tImi = v('意味を');
  const tSore = v('それでも');
  const tHak = v('はっきり');
  const tChi = v('違い');
  const tEnd = v('ます', 1) + 0.6;
  const io = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const keys = [
    aim(0, -3.5, -1.75, 16.5, 540, 760, {roll: 5}),
    aim(1.2, -3.5, -1.75, 14.0, 530, 730, {roll: 2}),
    aim(tImi + 0.5, -3.5, -1.75, 12.8, 520, 720, {roll: -2.5, ry: -8}),
    // ラックフォーカス（3 秒）: 薄い側から、白い側の「うまい人。」へ
    aim(tSore, -3.5, -1.75, 13.6, 520, 730, {roll: -2}),
    {...aim(tSore + 3.0, -3.6, 1.6, 13.6, 520, 330, {roll: 2}), e: io},
    aim(tChi + 0.6, -3.6, 0, 15.2, 520, 540, {roll: 4, ry: 10}),
    aim(END, -3.6, 0, 14.6, 520, 540, {roll: 5.5, ry: 12}),
  ];
  const p = punch(t, [tChi], 1.1) + punch(t, [tImi], 0.4);
  const c = withPunch(cam(t, keys, 1.0), p);
  const kF = inOut(prog(t, tSore, tSore + 3.0));
  const sqW = damped(t, tChi, 0.08, 2.2, 5);
  const sqP = damped(t, tChi + 0.22, 0.06, 2.2, 5);
  const pp = pop(t, 0.05, 0.6);
  const pw = pop(t, 0.3, 0.6);
  const P: Bub = {
    x: -3.5 + kv(t, [[0, 0.3], [END, -0.3]]),
    y: -1.75 + 0.07 * wobble(t, 1, 5),
    z: kF * -0.6,
    w: 5.0,
    h: 2.3,
    ry: kv(t, [[0, -8], [END, 9]]) + 2 * wobble(t, 2, 6),
    rz: pp.rz + 1.5 * wobble(t, 3, 7),
    s: pp.s,
    o: pp.o,
    sx: 1 + sqP,
    sy: 1 - sqP,
    fill: C.pale,
    rim: '#A79F93',
    tail: {at: -0.7, dx: -0.55, len: 0.7, base: 0.34},
  };
  const Wb: Bub = {
    x: -3.6 + kv(t, [[0, -0.35], [END, 0.3]]),
    y: 1.6 + 0.07 * wobble(t, 4, 5),
    z: -2.2 + kF * 2.4,
    w: 5.0,
    h: 2.3,
    ry: kv(t, [[0, 9], [END, -8]]) + 2 * wobble(t, 5, 6),
    rz: pw.rz + 1.5 * wobble(t, 6, 7),
    s: pw.s,
    o: pw.o,
    sx: 1 + sqW,
    sy: 1 - sqW,
    tail: {at: -0.7, dx: -0.55, len: 0.7, base: 0.34},
  };
  const sChi = slam(t, tChi, {s: 2.4, x: 150, r: 5});
  return (
    <AbsoluteFill>
      <Paper c={c} t={t} />
      <BubbleStage cam={c} bubbles={[P]} style={{filter: `blur(${(kF * 7).toFixed(2)}px)`}} shadowO={0.16} />
      <BubbleStage cam={c} bubbles={[Wb]} style={{filter: `blur(${((1 - kF) * 7).toFixed(2)}px)`}} />
      <BubbleProxies cam={c} bubbles={[P, Wb]} />
      <InBubble t={t} c={c} b={P} text="だろう。" t0={0.55} t1={tChi} size={0.62} color={C.gray} weight={700} />
      <InBubble t={t} c={c} b={P} text="下手な人。" t0={tChi + 0.22} size={0.62} color={C.gray} weight={800} />
      <InBubble t={t} c={c} b={Wb} text="うまい人。" t0={tChi} size={0.66} color={C.blue} />
      <G dx={kv(t, [[0, -40], [END, 46]])} dy={kv(t, [[0, 18], [END, -20]])} s={1 + 0.03 * p} ox={1400} oy={450}>
        <Line t={t} text="空気を、読む。" x={TX} y={140} size={96} t0={tImi} t1={tHak - 0.25} dir="right" />
        <Line t={t} text="賢い。" x={TX} y={316} size={56} weight={700} color={C.gray} t0={tBun + 0.1} t1={tHak - 0.2} />
        <Line t={t} text="分かってくれる、" x={TX} y={398} size={56} weight={700} color={C.gray} t0={tImi + 0.8} t1={tHak - 0.18} />
        <Line t={t} text="だろう。" x={TX} y={478} size={56} weight={700} color={C.gray} t0={tImi + 1.3} t1={tHak - 0.15} dir="left" />
        <Line t={t} text="はっきり、" x={TX} y={110} size={72} weight={800} t0={tHak} dir="right" />
        <Txt text="違う。" x={TX - 6} y={196} size={180} {...sChi} />
        <Line t={t} text="言葉にしたかで。" x={TX} y={448} size={60} weight={800} t0={tEnd - 0.1} />
        <Line t={t} text="伝える力を、" x={TX} y={570} size={52} weight={700} color={C.gray} t0={tEnd + 0.35} dir="left" />
        <Line t={t} text="手放して、" x={TX} y={642} size={52} weight={700} color={C.gray} t0={tEnd + 0.7} dir="left" />
        <Line t={t} text="得はない。" x={TX} y={730} size={68} weight={900} color={C.rust} t0={tEnd + 1.1} />
      </G>
    </AbsoluteFill>
  );
};
