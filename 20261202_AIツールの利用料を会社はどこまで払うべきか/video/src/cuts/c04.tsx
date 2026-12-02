// 04 60万円。50万円の棒が伸び、10万円のブロックが落ちて積もる → 60万円の線が引かれ、図の層だけ線へ寄る（ドリーイン 3 秒）→
// 成果の棒が一本は線を超えて緑、もう一本は線の下で赤のまま止まる。図は 04〜06 で共有（ledger.tsx）。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Field, G, Line, Txt, clamp, inOut, out3, prog, slam} from '../kitx';
import {vt} from '../timeline';
import {Dots} from '../stage';
import {LedgerFig} from '../ledger';

const v = (p: string, n = 0) => vt('04', p, n);

export const C04: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const t60 = v('ろくじゅうまんえんです');
  const tInv = v('投資とは言えず');
  const tTon = v('トントン');
  const tGain = v('売上や利益');
  const tBack = v('返らなければ');
  // 青い面が下からせり上がって「60万円」を受け、すぐ帯に縮む
  const up = inOut(prog(t, t60 - 0.25, t60 + 0.15));
  const down = inOut(prog(t, t60 + 0.9, t60 + 1.4));
  const top = 1 - up * 1 + down * 0.78;
  const s60 = slam(t, t60, {s: 2.3, y: 90, r: 0, dur: 0.5, grow: 0.01});
  const firstOut = out3(prog(t, t60 - 0.3, t60));
  return (
    <AbsoluteFill>
      <Dots dx={-(g0 + t) * 20} o={0.45} />
      <LedgerFig T={g0 + t} />
      <G dx={-300 * firstOut} o={1 - firstOut} mv={firstOut > 0.01}>
        <Line t={t} text="人件費に、" x={130} y={330} size={84} weight={800} t0={0.3} />
        <Txt text="足す。" x={118} y={440} size={220} {...slam(t, v('足すと'), {s: 2, x: -60, r: -5, dur: 0.5})} />
      </G>
      <Field color={C.blue} poly={[[0, top], [1, top], [1, 1], [0, 1]]} o={t > t60 - 0.3 && t < t60 + 1.5 ? 1 : 0} />
      <Txt text="60万円" x={116} y={150} size={200} color={t < t60 + 1.0 ? C.paper : C.ink} {...s60} />
      <Line t={t} text="超えた。" x={130} y={420} size={72} color={C.green} t0={tGain + 0.9} />
      <Line t={t} text="届かない。" x={420} y={420} size={72} color={C.red} t0={tBack + 0.6} />
      <Line t={t} text="投資とは、" x={132} y={580} size={56} weight={700} color={C.gray} t0={tInv} />
      <Line t={t} text="言えない。" x={128} y={650} size={96} t0={tInv + 0.3} />
      <Line t={t} text="トントンには、" x={132} y={800} size={56} weight={700} color={C.gray} t0={tTon - 0.2} />
      <Line t={t} text="ならない。" x={128} y={870} size={96} t0={tTon + 0.15} />
    </AbsoluteFill>
  );
};
