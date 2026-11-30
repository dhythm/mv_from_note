// 04 担える。カードを一列に並べ直す手元（交通整理）→ 同じ並びのまま、真上の札が立ち上がって青い列になる
// （真上から横へカメラを起こす。ティルト 3 秒）→「担える。」→ 青い面が下からせり上がり「約4か月。」。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, mix, out3, outBack, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Dots, FigProxies, Field, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('04', p, n);

export const C04: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const tSeq = v('順番と進行');
  const tIns1 = v('ゼロテンイチ') - 0.1;
  const tCan = v('担える');
  const tThink = v('考えです');
  const t4 = v('約よんかげつ');
  // 真上 → 横へ起こす（クレーン＋ティルト）
  const keys: CamKey[] = [
    {at: -0.4, p: [2.0, 15.8, 0.6], t: [2.0, 0, 0], fov: 34},
    {at: tIns1 - 0.3, p: [2.0, 15.5, 0.6], t: [2.0, 0, 0], fov: 34},
    {at: tIns1 + 0.2, p: [2.0, 15.0, 0.9], t: [2.0, 0, 0], fov: 34},
    {at: tIns1 + 2.6, p: [0.6, 3.6, 13.0], t: [1.8, 1.0, 0], fov: 34},
    {at: t4, p: [0.0, 3.0, 12.2], t: [1.9, 1.0, 0], fov: 34},
    {at: 16, p: [-0.6, 2.8, 11.4], t: [2.0, 0.9, 0], fov: 34},
  ];
  const c = cam(t, keys, 0.5);
  const up = outBack(prog(t, tIns1 + 0.6, tIns1 + 1.9));
  const blueK = out3(prog(t, tIns1 + 1.2, tIns1 + 2.2));
  const cols = [C.blue, C.amber, C.blue, C.amber];
  // 列は止めず、ゆっくり右へ流す（05 の二本の下端へ）
  const drift = kv(t, [[tIns1 + 2.4, 0], [16, 1.2]]);
  // ばらばらの札を、一枚ずつ一列へ滑らせる（真上から。枚数は最初から最後まで 4 枚）
  const scatter = [
    {x: 0.9, z: -1.7, ry: 28},
    {x: 3.4, z: -1.9, ry: -22},
    {x: 0.4, z: 1.6, ry: -35},
    {x: 3.7, z: 1.4, ry: 18},
  ];
  const order = [2, 0, 3, 1];
  const boxes: Box[] = cols.map((col, i) => {
    const k = order.indexOf(i);
    const s0 = 0.35 + k * ((tIns1 - 0.9) / 4);
    const m = inOut(prog(t, s0, s0 + 0.7));
    const sc = scatter[i];
    return {
      x: lerp(sc.x, 0.3 + i * 1.25, m) + drift,
      z: lerp(sc.z, 0, m),
      ry: lerp(sc.ry, 0, m),
      w: 1.0,
      d: 1.4,
      h: 0.04 + 1.25 * up,
      color: mix(col, C.blue, blueK),
    };
  });
  const s4 = slam(t, tCan, {s: 1.9, x: -60, r: -4, dur: 0.5});
  const fk = out3(prog(t, t4 - 0.15, t4 + 0.35));
  const sMonth = slam(t, t4 + 0.12, {s: 1.8, y: 80, r: 0, dur: 0.5});
  const showFig = true;
  return (
    <AbsoluteFill>
      <Dots dx={-c.p[0] * 60 + drift * 40} o={0.45} />
      {showFig ? (
        <>
          <G dx={430}>
            <Stage3D cam={c} boxes={boxes} />
            {fk < 0.5 ? <FigProxies cam={c} boxes={boxes} /> : null}
          </G>
        </>
      ) : null}
      <Line t={t} text="交通整理。" x={124} y={330} size={150} t0={tSeq} t1={tIns1 - 0.2} />
      <Line t={t} text="中心には、立たない。" x={130} y={530} size={62} weight={700} color={C.gray} t0={tSeq + 0.7} t1={tIns1 - 0.2} />
      <Line t={t} text="コードは、書いていた。" x={130} y={620} size={62} weight={700} color={C.gray} t0={tSeq + 1.3} t1={tIns1 - 0.2} />
      {/* 担える */}
      <G dy={-260 * fk} o={1 - fk}>
        <Line t={t} text="0.1〜0.2でも、" x={128} y={250} size={84} t0={tIns1 + 0.4} colorAt={(i) => (i < 7 ? C.amber : undefined)} />
        <Txt text="担える。" x={116} y={370} size={210} {...s4} />
        <Line t={t} text="上流まで兼ねるなら、" x={132} y={640} size={58} weight={700} color={C.gray} t0={tThink} />
        <Line t={t} text="時間が要る。" x={132} y={720} size={76} weight={800} color={C.gray} t0={tThink + 0.45} />
      </G>
      {/* 青い面がせり上がる */}
      {fk > 0.001 ? <Field color={C.blue} poly={[[-0.02, 1.02 - fk * 1.1], [1.02, 1.08 - fk * 1.1], [1.02, 1.02], [-0.02, 1.02]]} /> : null}
      <Txt text="約4か月。" x={128} y={300} size={260} color={C.paper} {...sMonth} />
      <Line t={t} text="リリース。" x={140} y={620} size={96} color={C.paper} t0={t4 + 0.7} />
      <Line t={t} text="コードより、状態。" x={140} y={760} size={70} weight={700} color="#C9D5E6" t0={t4 + 1.3} />
    </AbsoluteFill>
  );
};
