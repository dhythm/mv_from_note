// 08 本物になる。右に空の吹き出し。左に「関係ができてから。」→ 特大の「気持ちよさ。」→ 青の「言葉にすること。」→
// 声の「その上で」で組み替え（上の語は抜け、「気持ちよさ。」は小さく下へ）→「やってくれる人が、」「いる。」→
// 吹き出しに「そのときだけ。」→ 声の「本物になります」で、全編でいちばん大きい「本物になる。」が着地。
// 結びの 3 秒も塊をゆっくり寄せる（ズームイン 3 秒）。最後のホイップパンは Main。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, E_SLAM, G, Line, Txt, kv, mix, prog, slam, wobble} from '../kit';
import {damped} from '../lib/anim';
import {D, vt} from '../timeline';
import {BubbleProxies, BubbleStage, InBubble, cam, type Bub} from '../bubble';
import {Paper} from '../stage';
import {aim, punch, withPunch} from '../shot';

const v = (p: string, n = 0) => vt('08', p, n);

export const C08: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['08'];
  const tKan = v('関係');
  const tKimo = v('気持ち');
  const tKoto = v('言葉に');
  const tUe = v('その上で');
  const tYat = v('やってくれる');
  const tIru = v('いる。');
  const tSono = v('そのとき');
  const tHon = v('本物');
  const io = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const keys = [
    aim(0, 3.65, -0.35, 18, 1420, 600, {roll: -5}),
    aim(1.3, 3.65, -0.35, 15.0, 1410, 590, {roll: -2}),
    aim(tKimo + 0.6, 3.65, -0.35, 14.0, 1405, 600, {roll: 3, ry: -8}),
    aim(tKoto + 0.6, 3.65, -0.35, 13.4, 1400, 610, {roll: 1.5, ry: 6}),
    aim(tUe + 0.8, 3.65, -0.35, 15.0, 1410, 600, {roll: -2.5, ry: 10}),
    aim(tSono + 0.6, 3.65, -0.35, 13.2, 1400, 620, {roll: 2}),
    aim(tHon + 0.5, 4.0, -1.0, 15.6, 1440, 700, {roll: -3, ry: -8}),
    // ズームイン（3 秒）
    {...aim(tHon + 3.5, 4.0, -1.0, 14.0, 1450, 720, {roll: -1.5, ry: -4}), e: io},
    aim(END, 4.0, -1.0, 13.6, 1455, 730, {roll: -1, ry: -2}),
  ];
  const p = punch(t, [tKimo, tHon], 1) + punch(t, [tKoto, tSono], 0.5);
  const c = withPunch(cam(t, keys, 1.0), p);
  const sqA = damped(t, tSono, 0.08, 2.2, 5);
  const kSlide = E_SLAM(prog(t, tHon - 0.25, tHon + 0.6));
  const bub: Bub = {
    x: 3.65 + kSlide * 0.5 + kv(t, [[0, 0.1], [END, -0.15]]),
    y: -0.35 - kSlide * 0.9 + 0.07 * wobble(t, 2, 5),
    w: 5.5,
    h: 3.6,
    ry: kv(t, [[0, -7], [END, 6]]) + 2 * wobble(t, 3, 6),
    rz: 1.5 * wobble(t, 4, 7),
    sx: 1 + sqA,
    sy: 1 - sqA,
    tail: {at: -0.7, dx: -0.6, len: 0.85, base: 0.42},
  };
  const kU = E_SLAM(prog(t, tUe - 0.1, tUe + 0.6));
  const kH = E_SLAM(prog(t, tHon - 0.2, tHon + 0.4));
  const sKimo = slam(t, tKimo, {s: 2.0, x: -100, r: -4});
  const sHon = slam(t, tHon, {s: 2.4, y: -70, r: -4, grow: 0.018});
  return (
    <AbsoluteFill>
      <Paper c={c} t={t} />
      <BubbleStage cam={c} bubbles={[bub]} />
      <BubbleProxies cam={c} bubbles={[bub]} />
      <InBubble t={t} c={c} b={bub} text="そのときだけ。" t0={tSono} size={0.68} color={C.blue} />
      <G dx={kv(t, [[0, 36], [END, -40]])} dy={kv(t, [[0, -18], [END, 18]])} s={1 + 0.03 * p} ox={300} oy={450}>
        <Line t={t} text="関係ができてから。" x={112} y={150} size={80} t0={tKan} t1={tUe} />
        <Txt
          text="気持ちよさ。"
          x={106}
          y={270}
          size={150}
          {...sKimo}
          color={mix(C.ink, C.gray, kU)}
          s={sKimo.s * (1 - 0.68 * kU)}
          dy={sKimo.dy + kU * 600}
          mv={sKimo.mv || (kU > 0 && kU < 1)}
        />
        <Line t={t} text="言葉にすること。" x={112} y={480} size={92} color={C.blue} t0={tKoto} t1={tHon - 0.2} />
        <Line t={t} text="やってくれる人が、" x={112} y={600} size={60} weight={700} color={C.gray} t0={tYat} />
        <Line t={t} text="いる。" x={112} y={682} size={80} t0={tIru} />
        <Line t={t} text="そのときだけ。" x={112} y={400} size={76} color={C.blue} t0={tHon + 0.45} />
      </G>
      <G s={1 + 0.06 * prog(t, tHon + 0.4, END)} ox={104} oy={210} mv={kH < 1}>
        <Txt text="本物になる。" x={100} y={120} size={186} {...sHon} />
      </G>
    </AbsoluteFill>
  );
};
