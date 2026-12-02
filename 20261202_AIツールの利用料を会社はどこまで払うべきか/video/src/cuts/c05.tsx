// 05 尻拭い。04 の寄りのまま。緑は 65 を通って 70 で止まる →「70万円分、と言っても。」→
// 緑の隣に赤い塊が線の下から積み上がり、隣へ一段ずつ広がる（トラッキング 3 秒）→「マイナス。」。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, out3, prog, slam} from '../kitx';
import {damped} from '../lib/anim';
import {vt} from '../timeline';
import {Dots} from '../stage';
import {LedgerFig} from '../ledger';

const v = (p: string, n = 0) => vt('05', p, n);

export const C05: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const t65 = v('ろくじゅうごまんえん');
  const t70 = v('ななじゅうまんえん');
  const tMean = v('意味が生まれ');
  const tLow = v('品質が低ければ');
  const tShiri = v('尻拭い');
  const tMinus = v('マイナス');
  const tMore = v('足した以上');
  const firstOut = out3(prog(t, tShiri - 0.4, tShiri - 0.05));
  const sShiri = slam(t, tShiri + 0.05, {s: 2.2, x: -80, r: -6, dur: 0.5, grow: 0.015});
  const sMinus = slam(t, tMinus, {s: 1.9, y: 60, dur: 0.45});
  const quake = damped(t, tMinus + 0.1, 12, 6, 6);
  return (
    <AbsoluteFill>
      <Dots dx={-(g0 + t) * 20} o={0.45} />
      <G r={quake * 0.06} dy={quake}>
        <LedgerFig T={g0 + t} />
      </G>
      <G dy={-260 * firstOut} o={1 - firstOut} mv={firstOut > 0.01}>
        <Line t={t} text="65万円" x={130} y={200} size={110} color={C.green} t0={t65} />
        <Line t={t} text="70万円" x={130} y={340} size={150} color={C.green} t0={t70} />
        <Line t={t} text="新しい仕事。" x={136} y={540} size={60} weight={700} color={C.gray} t0={tMean} />
        <Line t={t} text="70万円分、" x={136} y={680} size={60} weight={700} color={C.gray} t0={tLow - 0.6} />
        <Line t={t} text="と言っても。" x={136} y={760} size={60} weight={700} color={C.gray} t0={tLow - 0.3} />
      </G>
      <Txt text="尻拭い。" x={112} y={170} size={230} {...sShiri} />
      <Line t={t} text="組織全体で、" x={134} y={480} size={60} weight={700} t0={tMinus - 0.5} />
      <Txt text="マイナス。" x={124} y={560} size={130} color={C.red} {...sMinus} />
      <Line t={t} text="足した以上。" x={130} y={790} size={90} t0={tMore + 0.1} />
    </AbsoluteFill>
  );
};
