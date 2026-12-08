// 07 目的。画面の中央から右を一つの大きな空の吹き出しが占める（弾んで出る）。左に灰の「いい感じに、」と錆色の「では動かない。」→
// 声の「期待どおりに動きません」のあいだ、ドリーイン（3 秒、ゆっくり、吹き出し）→
// 「目的」「作業」「成果物」を語の塊のまま一語ずつ打つ。打つたびに吹き出しが受け止めてつぶれ、画角が締まる。カメラはその語の行へ少し向く →
// 三語が揃うと引いて回り込む →「手順として、」「渡せない。」。吹き出しは止めず、ゆっくり手前へ。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, kv, wobble} from '../kit';
import {damped} from '../lib/anim';
import {D, vt} from '../timeline';
import {BubbleProxies, BubbleStage, InBubble, cam, type Bub} from '../bubble';
import {Paper} from '../stage';
import {aim, pop, punch, withPunch} from '../shot';

const v = (p: string, n = 0) => vt('07', p, n);

export const C07: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['07'];
  const tIi = v('いい感じ');
  const tKitai = v('期待');
  const tMoku = v('目的');
  const tSa = v('作業');
  const tSei = v('成果物');
  const tTe = v('手順');
  const tWata = v('渡せません');
  const tEnd = tWata + 1.0;
  const BX = 2.8;
  const BY = 0.05;
  const inout = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const keys = [
    aim(0, BX, BY, 22, 1310, 560, {roll: -7}),
    aim(1.2, BX, BY, 18.5, 1300, 545, {roll: -3}),
    aim(tKitai - 0.3, BX, BY, 17.5, 1305, 545, {roll: -2, ry: -8}),
    // ドリーイン（3 秒、ゆっくり、吹き出し）
    {...aim(tKitai + 2.7, BX, BY, 14.6, 1310, 545, {roll: 0, ry: 0}), e: inout},
    aim(tMoku + 0.5, BX, BY + 1.1, 14.3, 1310, 470, {roll: -2}),
    aim(tSa + 0.5, BX, BY, 14.2, 1312, 545, {roll: 1.5}),
    aim(tSei + 0.5, BX, BY - 1.0, 14.1, 1312, 610, {roll: 3}),
    aim(tSei + 2.0, BX, BY, 15.6, 1320, 560, {roll: -3, ry: 12}),
    aim(tTe + 0.6, BX, BY, 15.3, 1320, 555, {roll: -4.5, ry: 14}),
    aim(END, BX, BY, 14.6, 1315, 550, {roll: 3, ry: -6}),
  ];
  const hits = [tMoku, tSa, tSei];
  const p = punch(t, hits, 1.1) + punch(t, [tWata], 0.5);
  const c = withPunch(cam(t, keys, 0.9), p);
  const sq = hits.reduce((a, h) => a + damped(t, h, 0.06, 2.4, 6), 0);
  const pp = pop(t, 0.05, 0.7);
  const B: Bub = {
    x: BX,
    y: BY + 0.06 * wobble(t, 1, 6),
    z: kv(t, [[0, -0.4], [tSei, 0.1], [END, 0.45]]),
    w: 7.1,
    h: 5.1,
    ry: kv(t, [[0, -14], [tKitai + 2.5, -2], [END, 4]]) + 1.5 * wobble(t, 2, 7),
    rx: 1.5 * wobble(t, 3, 8),
    rz: pp.rz + kv(t, [[0, 2], [END, -1]]),
    s: pp.s,
    sx: 1 + sq,
    sy: 1 - sq,
    tail: {at: 0, dx: 0, len: 0.8, base: 0.4},
    o: pp.o,
  };
  const flowX = kv(t, [[0, 56], [END, 4]]);
  const flowY = kv(t, [[0, -20], [END, 24]]);
  return (
    <AbsoluteFill>
      <Paper c={c} t={t} />
      <BubbleStage cam={c} bubbles={[B]} />
      <BubbleProxies cam={c} bubbles={[B]} />
      <InBubble t={t} c={c} b={B} text="目的" t0={tMoku} size={1.12} v={1.38} color={C.blue} dur={0.3} />
      <InBubble t={t} c={c} b={B} text="作業" t0={tSa} size={1.12} v={0} color={C.blue} dur={0.3} />
      <InBubble t={t} c={c} b={B} text="成果物" t0={tSei} size={1.12} v={-1.38} color={C.blue} dur={0.3} />
      <G dx={flowX} dy={flowY} s={1 + 0.025 * p} ox={300} oy={500}>
        <Line t={t} text="いい感じに、" x={96} y={220} size={60} weight={700} color={C.gray} t0={tIi} t1={tTe - 0.3} dir="left" />
        <Line t={t} text="では動かない。" x={96} y={306} size={64} weight={900} color={C.rust} t0={tKitai - 0.2} t1={tTe - 0.25} />
        <Line t={t} text="手順として、" x={96} y={170} size={64} weight={900} t0={tTe} dir="left" />
        <Line t={t} text="渡せない。" x={96} y={262} size={80} weight={900} color={C.rust} t0={tWata} dir="right" />
        <Line t={t} text="ほどいてから。" x={96} y={706} size={54} weight={700} color={C.gray} t0={tEnd - 0.5} />
        <Line t={t} text="遅れていく。" x={96} y={790} size={60} weight={900} color={C.rust} t0={tEnd + 0.05} dir="left" />
      </G>
    </AbsoluteFill>
  );
};
