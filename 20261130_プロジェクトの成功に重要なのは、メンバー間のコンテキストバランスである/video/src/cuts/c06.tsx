// 06 能力も含めて、見る。画面を左右に割って「時間」と「成果」を並べる（時間は 1:3、成果は同じ高さ）。
// 割れた面が閉じて「見る。」→ 高い一本の途中に 0.6〜0.8 の括弧（私の感覚）。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, kv, out3, outBack, inOut, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Dots, FigProxies, P, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('06', p, n);

export const C06: React.FC<{t: number}> = ({t}) => {
  const tNot = v('同じコンテキスト');
  const tRich = v('経験豊富');
  const tShallow = v('経験の浅い');
  const tOut = v('ゼロテンロクで');
  const t3 = v('さんばい');
  const tAbility = v('能力も含めて');
  const tSee = v('見ます');
  const tEnd = tSee + 0.3;
  const split = out3(prog(t, tRich - 0.3, tRich + 0.3)) * (1 - inOut(prog(t, tAbility - 0.4, tAbility + 0.2)));
  // 図: 左の組（時間）と右の組（成果）。終盤は高い一本だけ
  const keys: CamKey[] = [
    {at: 0, p: [0, 4.4, 17.5], t: [0, 2.3, 0]},
    {at: tRich, p: [0, 4.2, 16.8], t: [0, 2.3, 0]},
    // ズームイン（3 秒、ゆっくり、時間の 0.2 と 0.6 の二本へ）
    {at: tRich + 3, p: [-0.6, 4.0, 16.6], t: [-1.2, 2.1, 0]},
    {at: t3, p: [-0.3, 4.0, 16.8], t: [-0.2, 2.2, 0]},
    {at: tAbility, p: [0.6, 3.8, 16.5], t: [0.6, 1.8, 0]},
    {at: tEnd, p: [3.6, 3.4, 14.2], t: [3.4, 2.3, 0]},
    {at: 24, p: [3.9, 3.2, 13.6], t: [3.5, 2.3, 0]},
  ];
  const c = cam(t, keys, 0.6);
  const rA = outBack(prog(t, tRich + 0.1, tRich + 0.6));
  const rB = outBack(prog(t, tShallow + 0.1, tShallow + 0.7));
  const rC = outBack(prog(t, tOut, tOut + 0.6));
  const goneL = inOut(prog(t, tAbility - 0.4, tAbility + 0.3));
  const unitH = 0.95; // 0.2 の高さ
  const boxes: Box[] = [
    {x: -4.0, w: 1.1, d: 1.1, h: unitH * rA, color: C.amber, o: 1 - goneL},
    {x: -2.4, w: 1.1, d: 1.1, h: unitH * 3 * rB, color: C.blue, o: 1 - goneL},
    {x: 2.3, w: 1.1, d: 1.1, h: 2.4 * rC, color: C.ink, o: 1 - goneL},
    {x: 3.9, w: 1.1, d: 1.1, h: 2.4 * rC, color: C.ink, o: 1 - goneL},
  ];
  // 終盤の高い一本（1.0 の高さを 5.0 とし、0.6〜0.8 に括弧）
  const rTall = outBack(prog(t, tAbility + 0.1, tAbility + 0.8));
  const tallH = 5.0;
  boxes.push({x: 3.4, w: 1.2, d: 1.2, h: tallH * rTall, color: C.blue, o: clamp(rTall * 3)});
  const l1 = P(c, -4.0, unitH * rA + 0.3, 0);
  const l2 = P(c, -2.4, unitH * 3 * rB + 0.3, 0);
  const hdL = P(c, -3.2, 5.0, 0);
  const hdR = P(c, 3.1, 5.0, 0);
  // 括弧（バーの左に、0.6〜0.8 の範囲だけ）
  const b6 = P(c, 2.6, tallH * 0.6, 0.6);
  const b8 = P(c, 2.6, tallH * 0.8, 0.6);
  const brK = out3(prog(t, tEnd + 0.9, tEnd + 1.4));
  const sNot = slam(t, tNot, {s: 1.8, y: -60, r: 0, dur: 0.5});
  const s3 = slam(t, t3, {s: 2.1, y: 0, r: -5, dur: 0.5});
  const sSee = slam(t, tSee, {s: 1.9, x: -70, r: -4, dur: 0.5});
  const upTop = out3(prog(t, tRich - 0.3, tRich + 0.1));
  const out3k = out3(prog(t, tAbility - 0.4, tAbility));
  const shrinkSee = out3(prog(t, tEnd + 0.2, tEnd + 0.7));
  return (
    <AbsoluteFill>
      <Dots dx={-c.p[0] * 60} o={0.45} />
      {/* 割れた画面の左の面（時間）は淡い琥珀の地 */}
      <AbsoluteFill style={{background: 'rgba(184,122,62,0.08)', clipPath: `inset(0 ${(100 - 50 * split).toFixed(2)}% 0 0)`}} />
      <AbsoluteFill style={{background: 'rgba(26,25,22,0.05)', clipPath: `inset(0 0 0 ${(100 - 50 * split).toFixed(2)}%)`}} />
      <G dx={400 * goneL}>
        <Stage3D cam={c} boxes={boxes} />
        <FigProxies cam={c} boxes={boxes} />
        {/* 括弧 */}
        {brK > 0.01 ? <div
          data-fig="1"
          style={{
            position: 'absolute',
            left: b8.x - 46,
            top: b8.y,
            width: 34,
            height: Math.max(1, (b6.y - b8.y) * brK),
            borderLeft: `6px solid ${C.amber}`,
            borderTop: `6px solid ${C.amber}`,
            borderBottom: brK > 0.95 ? `6px solid ${C.amber}` : undefined,
            opacity: brK,
          }}
        /> : null}
      </G>
      {/* 分け目の線 */}
      <div style={{position: 'absolute', left: 958, top: 420, width: 4, height: 600 * split, background: C.ink, opacity: 0.85}} />
      <Txt text="時間" x={hdL.x} y={900} size={64} weight={800} color={C.amber} anchor="c" o={split} />
      <Txt text="成果" x={hdR.x} y={900} size={64} weight={800} color={C.ink} anchor="c" o={split} />
      <Txt text="経験豊富な0.2" x={l1.x - 80} y={l1.y - 58} size={40} weight={800} color={C.amber} anchor="c" o={rA * split} />
      <Txt text="経験が浅い0.6" x={l2.x + 40} y={l2.y - 58} size={40} weight={800} color={C.blue} anchor="c" o={clamp((rB - 0.7) / 0.3) * split} />
      {/* 上の語 */}
      <G dy={-60 * upTop - 200 * out3(prog(t, tShallow - 0.3, tShallow + 0.1))} s={1 - 0.25 * upTop} ox={960} oy={120} o={1 - out3(prog(t, tShallow - 0.3, tShallow + 0.1))}>
        <Line t={t} text="同じ稼働でも、" x={960} y={170} size={84} weight={800} anchor="c" t0={0.15} />
        <Txt text="同じではない。" x={960} y={300} size={150} anchor="c" {...sNot} />
      </G>
      <G o={1 - out3k} dy={-200 * out3k}>
        <Txt text="3倍ほど。" x={960} y={150} size={170} anchor="c" {...s3} />
      </G>
      {/* 閉じたあと: 能力も含めて、見る。 */}
      <G s={1 - 0.38 * shrinkSee} dy={-120 * shrinkSee} ox={120} oy={160}>
        <Line t={t} text="能力も含めて、" x={128} y={230} size={90} t0={tAbility} />
        <Txt text="見る。" x={110} y={350} size={250} {...sSee} />
      </G>
      <Line t={t} text="フルコミットは、軽く見ない。" x={132} y={470} size={60} weight={700} color={C.gray} t0={tEnd + 0.3} />
      <Line t={t} text="私の感覚では、" x={132} y={590} size={60} weight={700} color={C.gray} t0={tEnd + 0.8} />
      <Line t={t} text="0.6〜0.8。" x={128} y={680} size={130} t0={tEnd + 1.1} colorAt={(i) => (i < 7 ? C.blue : undefined)} />
      <Line t={t} text="切り替えの、負担。" x={136} y={860} size={52} weight={700} color={C.gray} t0={tEnd + 1.7} />
    </AbsoluteFill>
  );
};
