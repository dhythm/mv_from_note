// 02 割り切れない。一枚の札（仕事の道具）が手前へ出て大きくなる → 公私で左右に割れる（右は青枠の「業務以外」）→
// 下に三枚のアカウントの札が出て、拍ごとに入れ替わり続ける → 「割り切れない。」。カメラは割れた札の周りを回る。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, out3, outBack, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Dots, FigProxies, P, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('02', p, n);
const BEAT = 0.5;
const CARD = '#FBF9F4';

export const C02: React.FC<{t: number; g0: number}> = ({t}) => {
  const tAmt = v('金額が大きく');
  const tSplit = v('こうし');
  const tOther = v('業務以外');
  const tOrg = v('複数の組織');
  const tAcc = v('アカウントを');
  const tSwap = v('手間');
  const tOkk = v('おっくう');
  // カメラ: 寄りから、割れた二枚の周りを回る（オービット 約20度）
  const orbit = kv(t, [[0, -6], [tSplit, -4], [tSplit + 3, 16], [17, 22]]);
  const r = 10.6;
  const cx = 3.4;
  const ang = (orbit * Math.PI) / 180;
  const keys: CamKey[] = [
    {at: 0, p: [cx, 2.4, 0], t: [cx + 1.2, 1.3, 0]},
    {at: 17, p: [cx, 2.4, 0], t: [cx + 1.2, 1.3, 0]},
  ];
  const c0 = cam(t, keys, 0.5);
  const lift = kv(t, [[0, 2.0], [tOrg, 2.6], [17, 3.4]]);
  const c = {...c0, p: [cx + 1.2 + Math.sin(ang) * r, lift, Math.cos(ang) * r] as [number, number, number], t: [cx + 1.6, kv(t, [[0, 1.4], [tOrg, 0.9]]), 0] as [number, number, number], roll: c0.roll + kv(t, [[tOkk, 0], [tOkk + 0.6, -3]])};

  const rise = outBack(prog(t, 0.05, 0.6));
  const grow = outBack(prog(t, tAmt, tAmt + 0.5));
  const split = inOut(prog(t, tSplit, tSplit + 0.7));
  const drift = kv(t, [[tSplit + 0.7, 0], [17, 0.35]]); // 割れた二枚は逆向きにゆっくり流れる
  const w = lerp(2.4, 3.0, grow);
  const half = w / 2 - 0.04;
  const gap = lerp(0, 0.9, split) + drift;
  const X = 4.8;
  const frameO = clamp(prog(t, tOther - 0.1, tOther + 0.3));
  // 「業務以外を一切調べてはいけないのか」: 青枠の札が手前へ出て揺れ、業務の札は奥へ下がる
  const tAsk = v('一切');
  const fwd = inOut(prog(t, tAsk - 0.3, tAsk + 0.5)) * (1 - inOut(prog(t, tOrg - 0.2, tOrg + 0.6)));
  const sway = Math.sin((t - tAsk) * 3.2) * 6 * fwd;
  const boxes: Box[] = [
    {x: X - half / 2 - gap / 2, z: -1.2 * fwd, w: half, h: 1.9 * rise, d: 0.14, color: CARD, ry: lerp(0, -8, split)},
    {x: X + half / 2 + gap / 2, z: 1.3 * fwd, w: half, h: 1.9 * rise, d: 0.14, color: CARD, ry: lerp(0, 8, split) + sway},
  ];
  if (frameO > 0) boxes.push({x: X + half / 2 + gap / 2, z: 1.3 * fwd - 0.06, w: half + 0.16, h: 1.9 * rise + 0.16, y: -0.08, d: 0.06, color: C.blue, ry: lerp(0, 8, split) + sway, o: frameO});
  // 三枚のアカウント: 前の列。拍ごとに位置を巡回させる（手間）。おっくうで遅くなる
  const accIn = (i: number) => outBack(prog(t, tOrg + i * 0.12, tOrg + i * 0.12 + 0.45));
  const slow = kv(t, [[tOkk, 1], [tOkk + 1.5, 0.35]]);
  const swapClock = Math.max(0, t - tSwap);
  const phase = swapClock < 1.5 ? swapClock / BEAT : 3 + (swapClock - 1.5) * slow / BEAT; // 拍ごと
  const slots = [3.3, 4.8, 6.3];
  const acc: Box[] = [0, 1, 2].map((i) => {
    const step = Math.floor(phase);
    const f = inOut(clamp((phase - step) * 1.6));
    const a = (i + step) % 3;
    const b = (i + step + 1) % 3;
    const moving = t > tSwap;
    const x = moving ? lerp(slots[a], slots[b], f) : slots[i];
    const hop = moving ? Math.sin(Math.PI * f) * 0.5 : 0;
    return {x, y: hop, z: 2.4, w: 1.0, h: 0.7 * accIn(i), d: 0.1, color: i === 1 ? '#EAF0F7' : CARD, ry: moving ? Math.sin(Math.PI * f) * 25 : 0};
  });
  const all = [...boxes, ...acc];
  const pL = P(c, X - half / 2 - gap / 2, -0.25, 0.3 - 1.2 * fwd);
  const pR = P(c, X + half / 2 + gap / 2, -0.25, 0.3 + 1.3 * fwd);
  const pTop = P(c, X, 1.9 * rise + 0.35, 0);
  const sBig = slam(t, tOkk + 0.1, {s: 1.9, x: -60, r: -5, dur: 0.5});
  return (
    <AbsoluteFill>
      <Dots dx={-orbit * 14} o={0.5} />
      <G dx={330 + 170 * inOut(prog(t, tOkk - 0.4, tOkk + 0.3))} dy={40}>
      <Stage3D cam={c} boxes={all} />
      <FigProxies cam={c} boxes={all} />
      <Txt text="仕事の道具" x={pTop.x} y={pTop.y - 70} size={48} weight={700} color={C.gray} anchor="c" o={clamp(prog(t, 0.4, 0.8)) * (1 - clamp(prog(t, tSplit - 0.3, tSplit)))} />
      <Txt text="業務" x={pL.x} y={pL.y + 6} size={42} weight={700} color={C.gray} anchor="c" o={clamp(prog(t, tSplit + 0.4, tSplit + 0.8)) * (1 - clamp(prog(t, tOrg - 0.3, tOrg)))} />
      <Txt text="業務以外" x={pR.x} y={pR.y + 6} size={42} weight={800} color={C.blue} anchor="c" o={frameO * (1 - clamp(prog(t, tOrg - 0.3, tOrg)))} />
      </G>

      <Line t={t} text="金額が大きい。" x={124} y={170} size={72} t0={tAmt + 0.1} />
      <Line t={t} text="公私の、切り分け。" x={124} y={270} size={72} t0={tSplit + 0.15} />
      <Txt text="割り切れない。" x={116} y={400} size={150} {...sBig} />
      <Line t={t} text="アカウントを、" x={128} y={640} size={54} weight={700} color={C.gray} t0={tAcc} />
      <Line t={t} text="切り替える。" x={124} y={718} size={96} t0={tAcc + 0.45} />
    </AbsoluteFill>
  );
};
