// 05 有言実行。右に空の吹き出し（空であることが、傷がない側）。左に「やらなくても。」→ 錆色の「傷が、ない。」→「成功したときだけ。」「姑息。」
// 声の「外した痛み」から、カメラが右へパン（4 秒）。空の吹き出しは奥へ退き、右からもう一つの吹き出しが入る。
// 声の「返ってくる」で、その吹き出しから錆色の矢印が弧を描いてしっぽの根元（言った本人の側）へ戻る →
// 声の「有言実行」で「有言実行。」が吹き出しの中と左に着地。声のあと、謙遜の留保を灰と墨で残す。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, E_SLAM, G, Line, Txt, clamp, inOut, kv, prog, slam, wobble} from '../kit';
import {damped} from '../lib/anim';
import {D, vt} from '../timeline';
import {BubbleProxies, BubbleStage, InBubble, cam, onBubble, type Bub} from '../bubble';
import {Paper} from '../stage';
import type {CamS} from '../cam';
import {aim, punch, withPunch} from '../shot';

const v = (p: string, n = 0) => vt('05', p, n);

// 錆色の矢印（吹き出しの右上 → 弧 → しっぽの先）。線が引かれるように伸びる
const Back: React.FC<{c: CamS; b: Bub; k: number; o: number}> = ({c, b, k, o}) => {
  if (k <= 0 || o <= 0) return null;
  const a = onBubble(c, b, b.w / 2 + 0.25, b.h / 2 - 0.2);
  const m = onBubble(c, b, b.w / 2 + 1.25, -b.h / 2 - 1.0);
  const e = onBubble(c, b, (b.tail?.at ?? 0) * (b.w / 2 - 0.9) + (b.tail?.dx ?? 0) + 0.35, -b.h / 2 - (b.tail?.len ?? 0.9) - 0.32);
  const d = `M ${a.x} ${a.y} Q ${m.x + 120} ${m.y + 60} ${e.x} ${e.y}`;
  const L = 1400;
  const ang = Math.atan2(e.y - (m.y + 60), e.x - (m.x + 120));
  const hs = 26;
  const head = `M ${e.x - hs * Math.cos(ang - 0.5)} ${e.y - hs * Math.sin(ang - 0.5)} L ${e.x} ${e.y} L ${e.x - hs * Math.cos(ang + 0.5)} ${e.y - hs * Math.sin(ang + 0.5)}`;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible'}}>
      <path d={d} fill="none" stroke={C.rust} strokeWidth={9} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} />
      {k > 0.97 ? <path d={head} fill="none" stroke={C.rust} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </svg>
  );
};

export const C05: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['05'];
  const tYara = v('やらなく');
  const tKizu = v('傷が');
  const tSoto = v('外した');
  const tItami = v('痛み');
  const tKae = v('返って');
  const tYu = v('有言');
  const tKak = v('かっこ');
  const PAN = 7.4; // 二つめの吹き出しの x（パンの量）
  const io = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const keys = [
    aim(0, 3.5, -0.2, 18, 1420, 600, {roll: -5}),
    aim(1.3, 3.5, -0.2, 15.6, 1400, 570, {roll: 2, ry: 8}),
    aim(tKizu + 0.6, 3.5, -0.2, 13.8, 1400, 580, {roll: -3, ry: -6}),
    aim(tSoto, 3.5, -0.2, 14.4, 1400, 570, {roll: -2}),
    // パン（4 秒）: 空の吹き出しから「有言実行。」へ
    {...aim(tSoto + 4.0, 3.55 + PAN, -0.35, 14.6, 1400, 590, {roll: 2}), e: io},
    aim(tYu + 0.6, 3.55 + PAN, -0.35, 12.9, 1395, 580, {roll: 4}),
    aim(tKak + 1.2, 3.55 + PAN, -0.35, 14.8, 1410, 600, {roll: -3, ry: 12}),
    aim(END, 3.55 + PAN, -0.35, 14.2, 1410, 600, {roll: -4.5, ry: 14}),
  ];
  const p = punch(t, [tKizu, tYu], 1) + punch(t, [tKae], 0.4);
  const c = withPunch(cam(t, keys, 1.0), p);
  const kPan = inOut(prog(t, tSoto, tSoto + 4.0));
  // 空の吹き出し: パンと逆向きに奥へ退き、消える
  const E: Bub = {
    x: 3.5 - kPan * 1.2,
    y: -0.2 + 0.08 * wobble(t, 1, 5),
    z: -kPan * 7,
    w: 5.4,
    h: 3.6,
    ry: kv(t, [[0, -6], [END, 10]]) + kPan * 25,
    rz: 1.5 * wobble(t, 2, 6),
    tail: {at: -0.7, dx: -0.6, len: 0.85, base: 0.42},
    o: clamp(1 - prog(t, tSoto + 1.6, tSoto + 2.8)),
  };
  const kIn = E_SLAM(prog(t, tSoto + 0.8, tSoto + 2.6));
  const sq = damped(t, tYu, 0.09, 2.2, 5);
  const Y: Bub = {
    x: 3.55 + PAN + (1 - kIn) * 3,
    y: -0.35 + (1 - kIn) * -2 + 0.08 * wobble(t, 4, 5),
    z: (1 - kIn) * -6,
    w: 5.4,
    h: 3.5,
    ry: (1 - kIn) * -40 + kv(t, [[tSoto, 6], [END, -5]]),
    rz: (1 - kIn) * 14 + 1.5 * wobble(t, 6, 6),
    sx: 1 + sq,
    sy: 1 - sq,
    tail: {at: -0.65, dx: -0.6, len: 0.9, base: 0.42},
    o: kIn > 0 ? 1 : 0,
  };
  const bubbles = [E, Y];
  const kArrow = inOut(prog(t, tKae - 0.1, tKae + 0.9));
  const kB = E_SLAM(prog(t, tItami - 0.2, tItami + 0.4));
  const sKizu = slam(t, tKizu, {s: 2.0, x: -90, r: -4});
  const sYu = slam(t, tYu, {s: 2.1, y: -50, r: 3});
  const tR = tKak + 0.75; // 留保が入り始める
  return (
    <AbsoluteFill>
      <Paper c={c} t={t} />
      <BubbleStage cam={c} bubbles={bubbles} />
      <BubbleProxies cam={c} bubbles={bubbles} />
      <Back c={c} b={Y} k={kArrow} o={1} />
      <InBubble t={t} c={c} b={Y} text="有言実行。" t0={tYu} size={0.9} color={C.blue} />
      <G dx={kv(t, [[0, 44], [END, -6]])} dy={kv(t, [[0, -18], [END, 20]])} s={1 + 0.03 * p} ox={300} oy={450}>
        <Txt text="傷が、ない。" x={106} y={130} size={124} color={C.rust} {...sKizu} o={sKizu.o * (1 - kB)} dx={sKizu.dx - kB * 300} mv={sKizu.mv || (kB > 0 && kB < 1)} />
        <Line t={t} text="やらなくても。" x={112} y={330} size={64} weight={800} t0={tYara} t1={tItami - 0.2} dir="left" />
        <Line t={t} text="成功したときだけ。" x={112} y={470} size={54} weight={700} color={C.gray} t0={tKizu + 0.7} t1={tItami - 0.15} />
        <Line t={t} text="姑息。" x={112} y={548} size={72} weight={900} color={C.rust} t0={tKizu + 1.15} t1={tItami - 0.1} />
        <Txt text="有言実行。" x={104} y={100} size={140} color={C.blue} {...sYu} />
        <Line t={t} text="かっこいい。" x={112} y={276} size={72} t0={tKak} dir="right" />
        <Line t={t} text="痛みが、返る。" x={112} y={392} size={60} weight={800} color={C.rust} t0={tItami + 0.15} />
        <Line t={t} text="謙遜は、あっていい。" x={112} y={548} size={48} weight={700} color={C.gray} t0={tR} />
        <Line t={t} text="守るために、" x={112} y={624} size={48} weight={700} color={C.gray} t0={tR + 0.6} />
        <Line t={t} text="何も言わない。" x={112} y={692} size={48} weight={700} color={C.gray} t0={tR + 1.0} />
        <Line t={t} text="謙遜とは、違う。" x={112} y={776} size={64} weight={900} t0={tR + 1.5} />
        <Line t={t} text="責任から、逃げる。" x={112} y={870} size={52} weight={800} color={C.rust} t0={tR + 2.1} />
      </G>
    </AbsoluteFill>
  );
};
