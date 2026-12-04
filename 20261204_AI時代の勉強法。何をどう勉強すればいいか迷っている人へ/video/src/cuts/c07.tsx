// 07 回す速さ。06 から戻った一つの輪が右で回る →「昔と、同じ。」→「違うのは回す速さ」で特大の「回す速さ。」が着地し、
// 輪の回転が一気に速くなって残像の輪が重なる →「質を落とさずに数を回す」で小さな輪が軌道を周り続ける →
// 「どんどん調べて」で本のページを速くめくる手元の映像へ切り替え（主画面）→ 戻ると「まず、1周。」で青い線が1周を描く →
// 結びの約3秒は「回す速さ。」の塊へ寄せる。最後のホイップパンでロゴへ渡す（Main.tsx）。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, lerp, out3, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {Clip, Dots, FigProxies, Stage3D, VEIL_L, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('07', p, n);

export const C07: React.FC<{t: number; g0: number}> = ({t, g0}) => {
  const END = D['07'];
  const tMukashi = v('昔と同じ');
  const tHaya = v('回す速さ');
  const tShitsu = v('質を落とさず');
  const tKazu = v('数を回す');
  const tKanara = v('必ず');
  const tKyo = v('興味を');
  const tMazu = v('まず');
  const tIns0 = tKyo - 0.15;
  const tIns1 = tMazu - 0.05;
  const keys: CamKey[] = [
    {at: 0, p: [5.4, 2.4, 9.6], t: [5.4, 1.5, 0], fov: 34},
    {at: tHaya, p: [5.6, 2.2, 8.8], t: [5.4, 1.5, 0], fov: 34},
    {at: tMazu, p: [5.4, 2.6, 10.6], t: [5.4, 1.6, 0], fov: 34},
    {at: END, p: [5.0, 2.4, 9.4], t: [5.3, 1.55, 0], fov: 33},
  ];
  const c = cam(t, keys, 0.7);
  // 回転: 「回す速さ」から一気に速く。角度は速度の積分（区分ごとに）
  const w0 = 70;
  const w1 = 620;
  const ramp = (x: number) => (x <= tHaya ? w0 * x : w0 * tHaya + (w1 * (x - tHaya) - (w1 - w0) * 0.35 * (1 - Math.exp(-(x - tHaya) / 0.35))));
  const spin = -ramp(t);
  const rin = outBack(prog(t, 0.05, 0.6));
  const DR = 2.6;
  const Y0 = 0.25;
  const boxes: Box[] = [{x: 5.4, y: Y0, w: DR * rin, h: DR * rin, d: 0.18, color: C.blue, torus: {r: 0.09, spin, dot: C.ink}}];
  // 残像の輪（速さ）
  const fast = clamp(prog(t, tHaya, tHaya + 0.6));
  for (let i = 1; i <= 3; i++) {
    if (fast <= 0.01) break;
    const s = 1 + i * 0.09 * fast;
    boxes.push({x: 5.4, y: Y0 - (DR * (s - 1)) / 2, z: -i * 0.15, w: DR * s, h: DR * s, d: 0.05, color: C.blue, o: (0.28 / i) * fast, shadow: false, torus: {r: 0.03}});
  }
  // 数を回す: 外側の軌道を小さな輪がいくつも周る
  const orb = outBack(prog(t, tKazu - 0.1, tKazu + 0.5));
  if (orb > 0.01) {
    const R = (DR / 2 + 0.75) * orb;
    for (let i = 0; i < 6; i++) {
      const a = -(t - tKazu) * 2.6 + (i * Math.PI * 2) / 6;
      boxes.push({x: 5.4 + Math.cos(a) * R, y: Y0 + DR / 2 + Math.sin(a) * R - 0.2, z: 0.1, w: 0.4 * orb, h: 0.4 * orb, d: 0.05, color: C.blue, torus: {r: 0.035, spin: -(t - tKazu) * 400}, shadow: false});
    }
  }
  // 新しい分野: 小さな輪が横に生まれて回り出す
  const tBunya = v('新しい分野');
  const nb = outBack(prog(t, tBunya, tBunya + 0.5));
  if (nb > 0.01) boxes.push({x: 7.25, y: 0.05, z: 0.6, w: 1.1 * nb, h: 1.1 * nb, d: 0.1, color: C.ink, torus: {r: 0.05, spin: -(t - tBunya) * 240, dot: C.blue}});
  // まず、1周: 手前に青い線が1周を描く
  const draw = inOut(prog(t, tMazu + 0.25, tMazu + 1.6));
  if (draw > 0.005) boxes.push({x: 5.4, y: Y0 - 0.35, z: 0.35, w: DR + 0.7, h: DR + 0.7, d: 0.1, color: C.blue, shadow: false, torus: {r: 0.05, arc: Math.PI * 2 * draw, spin: 0, dot: draw < 0.999 ? C.ink : undefined}});
  const thick = 1 + 0.6 * inOut(prog(t, tKanara, tKanara + 0.5));
  boxes[0] = {...boxes[0], torus: {...boxes[0].torus!, r: 0.09 * thick}};
  const sOnaji = slam(t, tMukashi + 0.15, {s: 1.9, x: -70, r: -4, dur: 0.5, out: tHaya - 0.3, outY: -150});
  const sHaya = slam(t, tHaya + 0.1, {s: 2.4, y: 100, r: 6, dur: 0.55, grow: 0});
  const up = inOut(prog(t, tShitsu - 0.4, tShitsu + 0.2));
  const sMazu = slam(t, tMazu + 0.15, {s: 2.0, x: -60, r: -4, dur: 0.5});
  // 結び: 「回す速さ。」の塊へ寄せる（約3秒）
  const fin = inOut(prog(t, END - 3.6, END));
  return (
    <AbsoluteFill>
      <Dots dx={-t * 12} o={0.45} />
      <G dx={480 + fin * 50} dy={40} s={1 - 0.08 * fin}>
        <Stage3D cam={c} boxes={boxes} />
        <FigProxies cam={c} boxes={boxes.slice(0, 1)} />
      </G>
      <G s={1 + 0.1 * fin} ox={300} oy={200} dy={kv(t, [[0, 10], [END - 3.6, -8]])}>
        <Line t={t} text="昔と、" x={128} y={330} size={72} weight={700} color={C.gray} t0={0.3} t1={tHaya - 0.3} />
        <Txt text="同じ。" x={112} y={420} size={230} {...sOnaji} />
        <Txt text="回す速さ。" x={108} y={lerp(360, 82, up)} {...sHaya} s={sHaya.s * lerp(1, 0.88, up)} size={236} mv={sHaya.mv || (up > 0 && up < 1)} />
        <Line t={t} text="質を落とさず、" x={128} y={370} size={58} weight={700} color={C.gray} t0={tShitsu + 0.05} />
        <Line t={t} text="数を回す。" x={124} y={440} size={100} t0={tKazu} />
        <Txt text="まず、1周。" x={116} y={580} size={120} color={C.blue} {...sMazu} />
        <Line t={t} text="反映すると、質は上がる。" x={128} y={738} size={48} weight={700} color={C.gray} t0={tKazu + 1.4} />
        <Line t={t} text="不得意も、補える。" x={128} y={806} size={48} weight={700} color={C.gray} t0={tKanara + 0.6} />
        <Line t={t} text="自分の、勉強法。" x={128} y={874} size={48} weight={700} color={C.gray} t0={tKanara + 1.4} />
      </G>
      <Clip file="cut07_flip.mp4" g0={g0} t={t} start={tIns0} end={tIns1} from={1.7} rate={1.15} zoom={[1.06, 1.16]} pan={[-20, 20]} reveal="iris" hide="slats" cx={70} cy={50} veil={VEIL_L} />
      {t > tIns0 && t < tIns1 ? (
        <>
          <Line t={t} text="新しい分野でも、" x={128} y={360} size={64} weight={700} color={C.gray} t0={tIns0 + 0.2} t1={tIns1 - 0.45} />
          <Line t={t} text="どんどん、" x={124} y={450} size={110} t0={tIns0 + 0.3} t1={tIns1 - 0.42} />
          <Line t={t} text="調べる。" x={120} y={580} size={150} t0={tIns0 + 0.55} t1={tIns1 - 0.4} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
