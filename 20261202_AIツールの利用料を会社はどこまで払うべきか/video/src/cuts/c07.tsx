// 07 懐が、痛まない。墨の地。右の一枚の面が、灰の面（麻痺）と金の枠の面に割れる → 硬貨が枠の面から離れて落ち、
// 回りながら止まる →「身銭を、切る。」が大きく着地（声はそこまで言わない）。どちらの面も消さない。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, out3, outBack, prog, slam} from '../kit';
import {damped} from '../lib/anim';
import {vt} from '../timeline';
import {FigProxies, P, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('07', p, n);
const LIGHT = '#CFC8BD';

export const C07: React.FC<{t: number; g0: number}> = ({t}) => {
  const tNumb = v('コスト感覚');
  const tUse = v('使わない');
  const tCut = tUse + 1.25;
  const split = inOut(prog(t, tNumb, tNumb + 0.6));
  const rise = outBack(prog(t, 0.1, 0.6));
  // 読むあいだ、二つの面は高さを少しずつ変える
  const hA = 2.0 + 0.25 * Math.sin(t * 1.3);
  const hB = 2.0 + 0.25 * Math.sin(t * 1.3 + 2.2);
  const X = 5.2;
  const boxes: Box[] = [
    {x: X - lerp(0, 0.95, split), w: lerp(2.0, 1.6, split), h: (split > 0 ? hA : 2.0) * rise, d: 0.12, color: split > 0.5 ? '#8E8780' : '#EDE7DC'},
  ];
  if (split > 0) {
    boxes.push({x: X + 0.95 * split, z: -0.05, w: 1.76, h: hB * rise + 0.16, y: -0.08, d: 0.06, color: C.gold, o: split});
    boxes.push({x: X + 0.95 * split, w: 1.6, h: hB * rise, d: 0.12, color: '#F7F4EE', o: split});
  }
  // 硬貨: 枠の面の中ほどから離れて落ち、回って止まる（フレーム時刻から）
  const fall = prog(t, tUse + 0.1, tUse + 0.65);
  const coinY = t < tUse + 0.1 ? 1.0 : lerp(1.0, 0, fall * fall) + Math.abs(damped(t, tUse + 0.65, 0.25, 2.2, 6));
  const spin = t < tUse + 0.1 ? 90 : lerp(90, 0, out3(prog(t, tUse + 0.65, tUse + 1.6))) + 360 * 2 * (1 - out3(prog(t, tUse + 0.1, tUse + 1.6)));
  const coinO = clamp(prog(t, tUse - 0.2, tUse + 0.1));
  const coin: Box[] = coinO > 0 ? [{x: X + 0.95 + 0.4 * fall, y: coinY, z: lerp(0.3, 1.4, fall), w: 0.7, d: 0.7, h: 0.1, cyl: true, metal: 0.6, color: C.gold, rx: spin, o: coinO}] : [];
  const keys: CamKey[] = [
    {at: 0, p: [3.4, 2.4, 11.0], t: [4.4, 1.1, 0]},
    {at: tUse, p: [4.6, 2.2, 10.0], t: [5.3, 1.0, 0]},
    {at: 9, p: [5.6, 2.0, 9.2], t: [6.0, 0.8, 0.4]},
  ];
  const c = cam(t, keys, 0.6);
  const pA = P(c, X - 0.95, -0.3, 0.2);
  const pC = P(c, X + 1.35, -0.25, 1.4);
  const sNo = slam(t, 0.55, {s: 1.9, x: -60, r: -4, dur: 0.5});
  const sCut = slam(t, tCut, {s: 2.4, y: -120, r: 6, dur: 0.45, grow: 0.02});
  const shake = damped(t, tCut + 0.2, 10, 7, 8);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <G dy={shake}>
        <G dx={540}>
          <Stage3D cam={c} boxes={[...boxes, ...coin]} shadowO={0.45} />
          <FigProxies cam={c} boxes={boxes} />
          <Txt text="麻痺" x={pA.x} y={pA.y + 8} size={40} weight={800} color={LIGHT} anchor="c" o={clamp(prog(t, tNumb + 0.5, tNumb + 0.9))} />
          <Txt text="身銭" x={pC.x} y={pC.y + 8} size={40} weight={800} color={C.gold} anchor="c" o={clamp(prog(t, tUse + 1.0, tUse + 1.4))} />
        </G>
        <Line t={t} text="懐が、" x={132} y={130} size={70} weight={700} color={LIGHT} t0={0.25} />
        <Txt text="痛まない。" x={120} y={220} size={130} color={C.paper} {...sNo} />
        <Line t={t} text="コスト感覚が、" x={134} y={420} size={50} weight={700} color={LIGHT} t0={tNumb} />
        <Line t={t} text="麻痺する。" x={130} y={485} size={80} color={C.paper} t0={tNumb + 0.35} />
        <Line t={t} text="出してくれないなら、" x={134} y={620} size={50} weight={700} color={LIGHT} t0={tUse - 0.7} />
        <Line t={t} text="使わない。" x={130} y={685} size={80} color={C.paper} t0={tUse} />
        <Line t={t} text="身銭を、" x={134} y={860} size={60} weight={700} color={C.gold} t0={tCut - 0.3} />
        <Txt text="切る。" x={560} y={790} size={210} color={C.gold} {...sCut} />
      </G>
    </AbsoluteFill>
  );
};
