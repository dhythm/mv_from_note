// 03 一律には、配れない。細い青の棒（消費効率）が止まり、隣の灰の山が拍ごとに段を足す →
// 紙を吐き続けるプリンタ（生成動画インサート）に「AIスロップ。」→ 戻ると山は赤く、さらに厚い →「配れない。」→
// 墨の天板が山の上に落ちて止まる（限度がある）。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, mix, out3, outBack, prog, slam} from '../kit';
import {damped} from '../lib/anim';
import {vt} from '../timeline';
import {Clip, Dots, FigProxies, P, Stage3D, VEIL_L, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('03', p, n);
const BEAT = 0.5;

export const C03: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const tEff = v('消費効率');
  const tBad = v('苦手な人');
  const tSlop = v('エーアイスロップ');
  const tPuff = v('膨らませ');
  const tFlat = v('一律に');
  const tHard = v('働きにくい');
  const tShould = v('負担すべき');
  const tLimit = v('限度');
  const tIns0 = tSlop - 0.15;
  const tIns1 = tPuff + 1.1;
  // 山の段: 苦手な人から拍ごとに一段。インサートの間も段は増え続ける
  let n = 0;
  n += outBack(prog(t, 0.4, 0.8));
  for (let i = 0; i < 12; i++) n += outBack(prog(t, tBad + 0.2 + i * BEAT * 0.9, tBad + 0.2 + i * BEAT * 0.9 + 0.25));
  // 限度: 天板が落ちて、山はそれ以上伸びない（段の数を止める）
  const tCap = tLimit - 0.05;
  const capK = prog(t, tCap - 0.45, tCap);
  const nCap = Math.min(n, 8);
  const nn = t > tCap ? nCap : n;
  const red = out3(prog(t, tIns1 - 0.3, tIns1 + 0.2));
  const effH = 0.5 * outBack(prog(t, 0.2, 0.7)) + 1.6 * outBack(prog(t, tEff - 0.1, tEff + 0.5));
  const slabs: Box[] = [];
  const unit = 0.36;
  for (let i = 0; i < Math.ceil(nn); i++) {
    const k = clamp(nn - i);
    slabs.push({x: 4.6 + Math.sin(i * 1.7) * 0.06, y: i * unit, w: 2.4, d: 1.6, h: unit * 0.86 * k, color: mix(C.slab, C.red, red), ry: Math.sin(i * 2.3) * 3});
  }
  const capTop = Math.min(nn, 8) * unit + 0.12;
  const capY = lerp(capTop + 4.5, capTop, capK * capK) + damped(t, tCap, 0.08, 3.2, 6);
  const cap: Box[] = t > tCap - 0.45 ? [{x: 3.2, y: capY, w: 5.4, d: 2.0, h: 0.16, color: C.ink}] : [];
  const bars: Box[] = [{x: 1.4, w: 0.55, d: 0.55, h: effH, color: C.blue}];
  const all = [...bars, ...slabs, ...cap];
  // カメラ: 山を追って上がり、後半は図を右へ送り、天板へティルト
  const keys: CamKey[] = [
    {at: 0, p: [3.0, 2.2, 13.5], t: [3.0, 1.2, 0], fov: 34},
    {at: tPuff, p: [3.0, 3.6, 14.5], t: [3.0, 2.0, 0], fov: 34},
    {at: tHard, p: [0.2, 3.4, 15.0], t: [0.4, 1.8, 0], fov: 34},
    {at: tLimit, p: [-0.4, 5.6, 14.6], t: [0.2, 2.8, 0], fov: 34},
    {at: 20, p: [-0.6, 5.0, 13.6], t: [0.1, 2.5, 0], fov: 34},
  ];
  const c = cam(t, keys, 0.6);
  const shake = damped(t, tCap, 10, 7, 7);
  const pEff = P(c, 1.4, effH + 0.3, 0);
  const pTop = P(c, 4.6, nn * unit + 0.3, 0);
  const sSlop = slam(t, tSlop + 0.15, {s: 2.2, x: 60, r: 6, dur: 0.45, out: tIns1 - 0.9, outY: -200});
  const sNo = slam(t, tHard - 0.1, {s: 1.9, x: -60, r: -5, dur: 0.5});
  const sLim = slam(t, tLimit + 0.05, {s: 1.7, y: -70, r: 0, dur: 0.45});
  const showFig = t < tIns0 + 0.6 || t > tIns1 - 0.6;
  return (
    <AbsoluteFill>
      <Dots dx={-c.t[0] * 70} dy={c.t[1] * 50} o={0.5} />
      {showFig ? (
        <G dy={shake}>
          <Stage3D cam={c} boxes={all} />
          <FigProxies cam={c} boxes={all.slice(0, 1)} />
          <Txt text="消費効率。" x={pEff.x} y={pEff.y - 66} size={46} weight={800} color={C.blue} anchor="c" o={clamp(prog(t, tEff + 0.2, tEff + 0.5))} />
          <Txt text="AIスロップ。" x={pTop.x} y={pTop.y - 70} size={46} weight={800} color={C.red} anchor="c" o={red * (1 - clamp(prog(t, tCap - 0.6, tCap - 0.3))) * clamp((pTop.y - 150) / 60) * clamp(prog(t, tHard, tHard + 0.3))} />
        </G>
      ) : null}
      {/* 紙を吐き続けるプリンタ（Google Flow）。主画面 */}
      <Clip file="cut03_printer.mp4" g0={g0} t={t} start={tIns0} end={tIns1} from={0.5} rate={1.25} zoom={[1.04, 1.18]} reveal="slats" hide="iris" cx={70} cy={50} veil={VEIL_L} />
      {t > tIns0 && t < tIns1 + 0.05 ? (
        <>
          <Txt text="AIスロップ。" x={110} y={360} size={170} color={C.red} {...sSlop} />
          <Line t={t} text="トークン代ばかり。" x={124} y={600} size={80} t0={tPuff} t1={tIns1 - 0.9} />
        </>
      ) : null}
      <G dy={shake * 0.4}>
        <Line t={t} text="一律には、" x={130} y={170} size={64} weight={700} t0={tFlat} />
        <Txt text="配れない。" x={118} y={250} size={170} {...sNo} />
        <Line t={t} text="負担すべき。" x={130} y={500} size={60} weight={700} color={C.gray} t0={tShould} />
        <Txt text="限度がある。" x={124} y={600} size={110} {...sLim} />
        <Line t={t} text="無制限ではない。" x={130} y={750} size={56} weight={700} color={C.gray} t0={tLimit + 0.7} />
        <Line t={t} text="時間まで、奪う。" x={130} y={830} size={56} weight={700} color={C.gray} t0={tLimit + 1.2} />
      </G>
    </AbsoluteFill>
  );
};
