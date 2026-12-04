// 01 昔のまま。二つの面が奥から机へ滑り込む →「二つの、型。」→「基礎は、昔のまま。」が大きく着地 →
// 左の面の前で青い輪が回り始める（覚えて、反復。）→ 右の面は紙が立つ（机に、かじりつく。）→
// 手元でノートに書き続ける映像へ切り替え（主画面）→ 戻ると二つの型が並んでいる。カメラは左から右へパン。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, outBack, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Clip, Dots, FigProxies, P, Stage3D, VEIL_L, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('01', p, n);

export const C01: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const tKiso = v('基礎の積み上げ');
  const tHan = v('反復する型');
  const tTsu = v('机に');
  const tIns0 = tTsu + 0.05;
  const tIns1 = 11.55;
  const keys: CamKey[] = [
    {at: 0, p: [2.6, 3.2, 12.5], t: [3.8, 1.3, 0], fov: 34},
    {at: tKiso, p: [3.4, 2.6, 11.6], t: [4.4, 1.35, 0], fov: 34},
    {at: tKiso + 2.4, p: [5.6, 2.3, 10.8], t: [5.0, 1.35, 0], fov: 34},
    {at: 12.5, p: [6.2, 2.1, 10.2], t: [5.2, 1.3, 0], fov: 33},
  ];
  const c = cam(t, keys, 0.7);
  const drift = kv(t, [[1, 0], [12.5, 0.35]]);
  const inA = outBack(prog(t, 0.15, 0.95));
  const inB = outBack(prog(t, 0.35, 1.15));
  const XA = 3.7;
  const XB = 6.4;
  // 右の面は「机に」で紙が立ち上がる（寝た状態 → 起きる）
  const stand = outBack(prog(t, tTsu - 0.1, tTsu + 0.6));
  const ringIn = outBack(prog(t, tHan - 0.15, tHan + 0.45));
  const spin = -Math.max(0, t - tHan) * 260;
  const boxes: Box[] = [
    {x: XA + drift, z: lerp(-9, 0, inA), w: 2.3, h: 2.9, d: 0.14, round: 0.14, color: '#F4F0EA', emissive: '#34312d', o: clamp(inA * 2)},
    {x: XB + drift, z: lerp(-9, 0, inB), w: 1.8, h: 2.9, d: 0.14, round: 0.14, color: '#F4F0EA', emissive: '#34312d', o: clamp(inB * 2)},
  ];
  if (ringIn > 0.01) boxes.push({x: XA + drift, y: 0.55, z: 0.35, w: 1.7 * ringIn, h: 1.7 * ringIn, d: 0.16, color: C.blue, torus: {r: 0.075, spin, dot: C.ink}});
  if (stand > 0.01) {
    boxes.push({x: XB + drift, z: 0.45, w: 1.35, h: 1.8, d: 0.04, round: 0.03, color: C.white, emissive: '#5e5a54', rx: lerp(-90, -6, stand)});
    // 紙の上の淡い行（書きかけ）
    for (let i = 0; i < 4; i++) {
      const lw = [0.9, 0.75, 0.95, 0.5][i] * clamp(prog(t, tTsu + 0.5 + i * 0.35, tTsu + 0.9 + i * 0.35));
      const hh = 1.45 - i * 0.28;
      const a = (6 * Math.PI) / 180;
      if (lw > 0.01) boxes.push({x: XB + drift - 0.45 + lw / 2, y: Math.cos(a) * hh, z: 0.45 - Math.sin(a) * hh + 0.035, w: lw, h: 0.07, d: 0.02, color: '#D8D2C6', rx: -6, shadow: false});
    }
  }
  const pA = P(c, XA + drift, -0.3, 0.4);
  const pB = P(c, XB + drift, -0.3, 0.6);
  const sKata = slam(t, 0.55, {s: 1.9, x: -80, r: -5, dur: 0.5, out: tKiso - 0.35, outY: -160});
  const sMukashi = slam(t, tKiso + 0.1, {s: 2.1, y: 60, r: 4, dur: 0.5});
  const textDrift = kv(t, [[1, 0], [12.5, -26]]);
  return (
    <AbsoluteFill>
      <Dots dx={drift * -60} o={0.45} />
      <G dx={500 - drift * 30} dy={30}>
        <Stage3D cam={c} boxes={boxes} />
        <FigProxies cam={c} boxes={boxes} />
        <Txt text="覚えて反復" x={pA.x} y={pA.y + 12} size={34} weight={700} color={C.blue} anchor="c" o={clamp(prog(t, tHan + 0.4, tHan + 0.8))} />
        <Txt text="生み出す" x={pB.x} y={pB.y + 12} size={34} weight={700} color={C.gray} anchor="c" o={clamp(prog(t, tTsu + 0.6, tTsu + 1.0))} />
      </G>
      <G dx={textDrift}>
        <Line t={t} text="二つの、" x={124} y={360} size={70} weight={700} color={C.gray} t0={0.25} t1={tKiso - 0.35} />
        <Txt text="型。" x={110} y={450} size={230} {...sKata} />
        <Line t={t} text="基礎は、" x={128} y={200} size={66} weight={700} color={C.gray} t0={tKiso - 0.15} />
        <Txt text="昔のまま。" x={112} y={290} size={164} {...sMukashi} />
        <Line t={t} text="覚えて、反復。" x={128} y={560} size={72} color={C.blue} t0={tHan} />
        <Line t={t} text="机に、かじりつく。" x={128} y={664} size={72} t0={tTsu + 0.1} />
      </G>
      <Clip file="cut01_writing.mp4" g0={g0} t={t} start={tIns0} end={tIns1} from={0.6} zoom={[1.08, 1.18]} pan={[30, -30]} reveal="slats" hide="iris" cx={72} cy={45} veil={VEIL_L} />
      {t > tIns0 && t < tIns1 ? (
        <>
          <Line t={t} text="机に、" x={128} y={380} size={84} weight={800} color={C.gray} t0={tIns0 + 0.25} t1={tIns1 - 0.5} />
          <Line t={t} text="かじりつく。" x={120} y={480} size={150} t0={tIns0 + 0.45} t1={tIns1 - 0.45} />
          <Line t={t} text="生み出す、型。" x={128} y={680} size={60} weight={700} color={C.gray} t0={v('生み出す') + 0.05} t1={tIns1 - 0.4} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
