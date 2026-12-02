// 01 会社が、払う。キーボードを打つ手元（生成動画）の上に「どこまで、払う。」→ 墨の面が左から差し込み、
// 「会社が、払う。」が紙色で着地。右に書類と画面の二つの面（three.js）が奥から滑り込む。自腹の一文は灰で残す。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, out3, outBack, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Clip, FigProxies, Field, Stage3D, VEIL_L, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('01', p, n);
const LIGHT = '#CFC8BD';

export const C01: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const tCo = v('会社が');
  const tFut = v('負担');
  const tSuji = v('筋です');
  const tField = tCo - 0.35;
  // 墨の面: 左から斜めに差し込み、画面全体を覆う
  const fk = inOut(prog(t, tField, tField + 0.55));
  const edge = lerp(-0.25, 1.25, fk);
  const poly: [number, number][] = [[-0.02, 0], [edge + 0.12, 0], [edge, 1], [-0.02, 1]];
  // 二つの面: 奥から机へ滑り込み、左の語と逆向きにゆっくり流れる
  const slide = out3(prog(t, tFut - 0.2, tFut + 0.9));
  const drift = kv(t, [[tFut, 0], [9.5, -0.9, (k) => k]]);
  const keys: CamKey[] = [
    {at: tField, p: [3.2, 3.0, 12.5], t: [4.8, 1.1, 0], fov: 32},
    {at: tFut + 2.0, p: [4.6, 2.6, 11.2], t: [5.3, 1.2, 0], fov: 32},
    {at: 9.5, p: [5.2, 2.4, 10.6], t: [5.5, 1.2, 0], fov: 32},
  ];
  const c = cam(t, keys, 0.6);
  const tilt = kv(t, [[tSuji + 1.2, 0], [9.0, -14]]); // 書類の面の傾き（02 の一枚の札の入口）
  const boxes: Box[] = [
    {x: 3.9 + drift, z: lerp(-9, 0, slide), w: 1.7, h: 2.3, d: 0.12, color: '#FBF9F4', rz: tilt, o: slide > 0.01 ? 1 : 0},
    {x: 6.2 + drift * 0.6, z: lerp(-12, 0.4, out3(prog(t, tFut, tFut + 1.0))), w: 1.35, h: 2.4, d: 0.16, color: '#E9E4DA', o: t > tFut ? 1 : 0},
    // 書類の罫（面に文字は載せない）
    ...[0, 1, 2, 3].map((i) => ({x: 3.9 + drift, y: 0.55 + i * 0.4, z: lerp(-9, 0, slide) + 0.07, w: 1.1, h: 0.05, d: 0.02, color: LIGHT, rz: tilt, shadow: false, o: slide > 0.01 ? 1 : 0})),
  ];
  const sPay = slam(t, 0.75, {s: 2.1, x: -90, r: -6, dur: 0.5, grow: 0.01});
  const sPay2 = slam(t, tFut + 0.05, {s: 2.3, y: 60, r: 5, dur: 0.5, grow: 0.012});
  const outOld = out3(prog(t, tField, tField + 0.4));
  const vidOn = t < tField + 0.6;
  return (
    <AbsoluteFill>
      {vidOn ? (
        <Clip file="cut01_typing.mp4" g0={g0} t={t} start={0} end={tField + 0.6} from={0.4} zoom={[1.06, 1.16]} pan={[0, -40]} reveal="wipeL" hide="fade" dur={0.2} veil={VEIL_L} />
      ) : null}
      <G dx={-500 * outOld} o={1 - outOld} mv={outOld > 0.01}>
        <Line t={t} text="どこまで、" x={130} y={300} size={96} weight={800} t0={0.25} />
        <Txt text="払う。" x={118} y={430} size={250} {...sPay} />
      </G>
      <Field color={C.ink} poly={poly} o={fk > 0.001 ? 1 : 0}>
        <G dx={560}>
          <Stage3D cam={c} boxes={boxes} shadowO={0.35} />
          <FigProxies cam={c} boxes={boxes.slice(0, 2)} />
        </G>
        <Line t={t} text="会社が、" x={130} y={250} size={110} weight={800} color={C.paper} t0={tCo} />
        <Txt text="払う。" x={118} y={392} size={260} color={C.paper} {...sPay2} />
        <Line t={t} text="自腹は、" x={136} y={720} size={56} weight={700} color={LIGHT} t0={tSuji + 0.35} />
        <Line t={t} text="本来の姿ではない。" x={132} y={800} size={78} weight={800} color={LIGHT} t0={tSuji + 0.6} />
      </Field>
    </AbsoluteFill>
  );
};
