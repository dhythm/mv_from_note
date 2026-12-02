// 06 同じ財布。05 の寄りから財布の全景へ引く（ドリーアウト 4 秒）。棒の根から財布へ線が届き、財布から四つの行き先へ線が伸びる。
// 「原資を食い潰す」で AI の線が太くなり、「上げられたはずの原資」の面が欠ける。給料の線は細いまま。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, out3, prog, slam} from '../kitx';
import {vt} from '../timeline';
import {Dots} from '../stage';
import {LedgerFig} from '../ledger';

const v = (p: string, n = 0) => vt('06', p, n);

export const C06: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const tWallet = v('同じ財布');
  const tEat = v('原資を食い潰し');
  const tShackle = v('昇給の足かせ');
  const prevOut = out3(prog(t, -0.1, 0.4));
  const sW = slam(t, tWallet + 0.05, {s: 2.0, x: -70, r: -5, dur: 0.5});
  return (
    <AbsoluteFill>
      <Dots dx={-(g0 + t) * 20} o={0.45} />
      <LedgerFig T={g0 + t} />
      <G dy={-200 * prevOut} o={1 - prevOut}>
        <Txt text="足した以上。" x={130} y={790} size={90} />
      </G>
      <Txt text="同じ財布。" x={116} y={220} size={170} {...sW} />
      <Line t={t} text="財布は、ひとつ。" x={132} y={470} size={60} weight={700} color={C.gray} t0={tWallet + 0.8} />
      <Line t={t} text="原資を、食い潰す。" x={130} y={600} size={80} color={C.red} t0={tEat + 0.2} />
      <Line t={t} text="昇給の、足かせ。" x={128} y={750} size={100} t0={tShackle + 0.1} />
    </AbsoluteFill>
  );
};
