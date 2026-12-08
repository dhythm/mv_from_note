// 01 言っていい。
// 構図1（0–2.4）: 「言わなくても、」「伝わるのは、」「関係ができてから。」が画面中央に大きく叩き込まれ、左上の列へ引いて収まる。
// 構図2（香港〜）: 右に空の吹き出しが弾んで出る。全体を引いた構図で、吹き出しは小さく遠い。
// 構図3（I don't know.）: 語が吹き出しへ打ち込まれ、カメラが一気に寄る。左の列は逆向きへ流れる。
// 構図4（その前に〜Good question.）: 引いて回り込み、灰の Good question. が入る。
// 構図5（声の終わり）: 上の二行が抜け、「言っていい。」が特大で着地。押しとロールで受ける。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, E_SLAM, G, Line, Txt, kv, mix, prog, slam, wobble} from '../kit';
import {damped} from '../lib/anim';
import {D, vt} from '../timeline';
import {BubbleProxies, BubbleStage, InBubble, cam, type Bub} from '../bubble';
import {Paper} from '../stage';
import {aim, pop, punch, withPunch} from '../shot';

const v = (p: string, n = 0) => vt('01', p, n);

export const C01: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['01'];
  const tHk = v('香港');
  const tYu = v('優秀');
  const tIdk = v("I don't");
  const tMae = v('その前');
  const tGood = v('Good');
  const tSay = v('question') + 1.2;
  const BX = 3.5;
  const BY = -0.3;
  const keys = [
    aim(0, BX, BY, 21, 1500, 640, {roll: -6}),
    aim(1.4, BX, BY, 18, 1400, 600, {roll: -3}),
    aim(tIdk - 0.05, BX, BY, 16.5, 1390, 590, {roll: -2.5}),
    aim(tIdk + 0.75, BX, BY, 11.4, 1385, 560, {roll: 3}),
    aim(tMae, BX, BY, 12.0, 1385, 565, {roll: 4}),
    aim(tMae + 0.9, BX, BY, 15.5, 1400, 610, {roll: -4, ry: -12}),
    aim(tSay, BX, BY, 15.0, 1420, 640, {roll: -3, ry: -10}),
    aim(tSay + 0.8, BX, BY, 13.6, 1450, 710, {roll: 5, ry: 6}),
    aim(END, BX, BY, 13.0, 1460, 720, {roll: 6.5, ry: 9}),
  ];
  const p = punch(t, [tIdk, tSay + 0.12], 1) + punch(t, [0.05, 0.32, 0.6], 0.35);
  const c = withPunch(cam(t, keys, 1.1), p);
  const pp = pop(t, tHk + 0.15);
  const sq = damped(t, tIdk, 0.1, 2.2, 5.5);
  const bub: Bub = {
    x: BX + kv(t, [[1, 0.35], [END, -0.35]]),
    y: BY + 0.1 * wobble(t, 3, 5),
    w: 6.2,
    h: 4.2,
    ry: kv(t, [[1, -14], [END, 12]]) + 2 * wobble(t, 5, 6),
    rx: 3 * wobble(t, 7, 7),
    rz: pp.rz + kv(t, [[1, 2], [END, -2]]),
    s: pp.s,
    sx: 1 + sq,
    sy: 1 - sq,
    tail: {at: -0.75, dx: -0.75, len: 0.95, base: 0.45},
    o: pp.o,
  };
  // 文字の層: 冒頭は中央に大きく、引いて左上の列へ。読む間は吹き出しと逆向きに流れ、寄りのときはさらに左へ押される
  const kz = E_SLAM(prog(t, 0.9, 2.4));
  const gs = 1.6 - 0.6 * kz;
  const push = E_SLAM(prog(t, tIdk, tIdk + 0.75)) - E_SLAM(prog(t, tMae, tMae + 0.9));
  const flowX = kv(t, [[2.4, 30], [END, -40]]) - push * 26;
  const flowY = kv(t, [[2.4, -10], [END, 26]]);
  const gdx = (1 - kz) * 260 + flowX;
  const gdy = (1 - kz) * 250 + flowY;
  const kr = E_SLAM(prog(t, tSay, tSay + 0.7));
  const sIi = slam(t, tSay + 0.12, {s: 2.6, x: 220, y: -30, r: -6, grow: 0.02});
  const ts = 1 + 0.03 * p;
  return (
    <AbsoluteFill>
      <Paper c={c} t={t} />
      <BubbleStage cam={c} bubbles={[bub]} />
      <BubbleProxies cam={c} bubbles={[bub]} />
      <InBubble t={t} c={c} b={bub} text="I don't know." t0={tIdk} size={0.74} />
      <G s={ts} ox={400} oy={400}>
        <G dx={gdx} dy={gdy} s={gs} ox={112} oy={110} mv={kz < 0.98}>
          <Line t={t} text="言わなくても、" x={112} y={110} size={96} t0={0.05} t1={tSay} dir="left" />
          <Line t={t} text="伝わるのは、" x={112} y={226} size={96} t0={0.32} t1={tSay + 0.06} dir="right" />
        </G>
        <G dx={gdx * (1 - kr) + flowX * kr} dy={gdy * (1 - kr) + flowY * kr} s={gs + (1 - gs) * kr} ox={112} oy={110} mv={kz < 0.98 || (kr > 0 && kr < 1)}>
          <Line t={t} text="関係ができてから。" x={112} y={350} size={80} weight={kr > 0.5 ? 700 : 900} color={mix(C.ink, C.gray, kr)} t0={0.6} dir="up" dy={kr * 150} s={1 - 0.3 * kr} />
        </G>
        <G dx={flowX} dy={flowY}>
          <Line t={t} text="優秀な同僚も。" x={112} y={510} size={64} weight={800} t0={tYu} dy={-kr * 210} mv={kr > 0 && kr < 1} />
          <Line t={t} text="Good question." x={114} y={620} size={56} weight={700} color={C.gray} t0={tGood} dir="right" dy={-kr * 220} mv={kr > 0 && kr < 1} />
          <Line t={t} text="香港で、" x={112} y={880} size={56} weight={700} color={C.gray} t0={tHk + 0.05} dir="left" />
        </G>
        <Txt text="言っていい。" x={104} y={92} size={140} {...sIi} />
      </G>
    </AbsoluteFill>
  );
};
