// 08 応える。「間違いなく、会社。」右下に小さな財布 → 包みの箱（プレゼント）が出て、たたまれる（ではない）→
// 財布から青いブロック（投資）が右へ渡り、隣で緑の成果の棒が伸びる →「応える。」が全編でいちばん大きく着地。結びは塊を寄せる。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, out3, outBack, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Dots, FigProxies, P, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('08', p, n);
const WAL = '#2A2622';

export const C08: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const tCo = v('間違いなく会社');
  const tGift = v('プレゼント');
  const tNot = v('ではなく');
  const tInv = v('投資し');
  const tAns = v('応える');
  const tSales = v('売上と成果');
  const tEnd = v('成り立ちません');
  const wIn = outBack(prog(t, 0.2, 0.8));
  const gift = outBack(prog(t, tGift - 0.1, tGift + 0.4));
  const fold = inOut(prog(t, tNot + 0.3, tNot + 0.9));
  const giftH = 1.3 * gift * (1 - 0.92 * fold);
  const inv = inOut(prog(t, tInv - 0.2, tInv + 0.8));
  const grow = out3(prog(t, tSales - 0.3, tSales + 1.4));
  const boxes: Box[] = [
    {x: 2.6, z: 1.0, w: 2.4 * wIn, h: 1.25 * wIn, d: 0.6, color: WAL},
    {x: 2.6, y: 0.82 * wIn, z: 1.32, w: 2.4 * wIn, h: 0.43 * wIn, d: 0.05, color: '#3B352F'},
  ];
  if (gift > 0.02 && fold < 1) {
    boxes.push({x: 4.6, z: 0.6, w: 1.4, d: 1.4, h: giftH, color: '#F2EDE4', o: 1 - clamp(prog(t, tNot + 0.7, tNot + 1.0))});
    boxes.push({x: 4.6, z: 0.6, w: 0.22, d: 1.44, h: giftH + 0.01, color: C.gray, o: 1 - clamp(prog(t, tNot + 0.7, tNot + 1.0))});
  }
  if (t > tInv - 0.3) boxes.push({x: lerp(2.6, 4.4, inv), y: lerp(1.3, 0, inv) + Math.sin(Math.PI * inv) * 1.2, z: 1.0, w: 0.8, d: 0.8, h: 0.6, color: C.blue});
  if (grow > 0) boxes.push({x: 5.6, z: 1.0, w: 0.9, d: 0.9, h: 3.4 * grow, color: C.green});
  const keys: CamKey[] = [
    {at: 0, p: [3.2, 2.4, 9.0], t: [3.4, 0.9, 0.6]},
    {at: tInv, p: [3.8, 2.6, 9.4], t: [4.0, 1.1, 0.6]},
    {at: tSales + 2, p: [4.6, 3.6, 13.6], t: [4.6, 1.7, 0.6]},
    {at: 22, p: [4.8, 3.8, 14.2], t: [4.7, 1.8, 0.6]},
  ];
  const c = cam(t, keys, 0.6);
  const sCo = slam(t, tCo + 0.35, {s: 2.0, x: -70, r: -5, dur: 0.5});
  const sAns = slam(t, tAns, {s: 2.4, y: 110, r: -3, dur: 0.55, grow: 0.006});
  const out1 = out3(prog(t, tGift - 0.75, tGift - 0.35));
  const pG = P(c, 4.6, giftH + 0.3, 0.6);
  // 結び: 塊ごとゆっくり寄せる（ズームイン 3 秒）
  const zin = kv(t, [[tEnd, 1], [tEnd + 3.5, 1.04]]);
  return (
    <AbsoluteFill>
      <Dots dx={-t * 18} o={0.45} />
      <G dx={680} dy={40}>
        <Stage3D cam={c} boxes={boxes} />
        <FigProxies cam={c} boxes={boxes.filter((b) => b.h > 0.15)} />
      </G>
      <G dx={-320 * out1} o={1 - out1} mv={out1 > 0.01}>
        <Line t={t} text="払うのは、" x={132} y={190} size={64} weight={700} color={C.gray} t0={0.4} />
        <Line t={t} text="間違いなく、" x={132} y={300} size={84} weight={800} t0={1.6} />
        <Txt text="会社。" x={118} y={420} size={250} {...sCo} />
      </G>
      <G s={zin} ox={120} oy={500}>
        <Line t={t} text="無条件の、" x={132} y={150} size={56} weight={700} color={C.gray} t0={tGift - 0.3} />
        <Line t={t} text="プレゼントではない。" x={130} y={225} size={72} weight={800} color={C.gray} t0={tNot} />
        <Line t={t} text="経費として、" x={132} y={330} size={60} weight={700} color={C.gray} t0={tInv - 0.9} t1={tAns - 0.5} />
        <Txt text="投資。" x={120} y={420} size={220} color={C.ink} {...slam(t, tInv + 0.05, {s: 1.9, x: -60, r: -4, dur: 0.45, out: tAns - 0.4, outY: -160})} />
        <Txt text="応える。" x={110} y={390} size={275} color={C.blue} {...sAns} />
        <Line t={t} text="売上と、成果。" x={128} y={760} size={96} t0={tSales + 0.2} />
      </G>
    </AbsoluteFill>
  );
};
