// 02 不利になる。紙の面。右に中身の明るい面（青く光る、良い中身）。「使えないんですか」で錆の柵が一本ずつ手前へ叩き込まれる。
// 読むあいだ、柵と面は逆向きにずれる。ティルト（3 秒）で「使えないんですか。」から「不利になる。」へ。柵は中身の前に残す。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, inOut, kv, out3, outBack, prog, slam} from '../kit';
import {vt, D} from '../timeline';
import {Dots, FigProxies, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';
import {Halo, Shock} from '../glow';
import {damped} from '../lib/anim';

const v = (p: string, n = 0) => vt('02', p, n);

export const C02: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['02'];
  const tSmaho = v('スマホ');
  const tMichi = v('同じ道');
  const tSoto = v('外にある');
  const tNaka = v('中身');
  const tTsuka = v('使って');
  const tFuri = v('不利');
  const keys: CamKey[] = [
    {at: 0, p: [0.5, 5.0, 10.5], t: [0.4, 3.0, 0], fov: 38, sx: 640},
    {at: tSoto, p: [0.0, 3.6, 11.5], t: [0.3, 2.0, 0], fov: 38, sx: 600},
    // ティルト（3 秒）
    {at: tSoto + 3.0, p: [-0.4, 1.8, 12.0], t: [0.2, 1.6, 0], fov: 38, sx: 560},
    {at: END, p: [-1.2, 1.6, 11.0], t: [0.2, 1.7, 0], fov: 40, roll: -2, sx: 560},
  ];
  const c = cam(t, keys, 0.8);
  const panelIn = out3(prog(t, 0.05, 0.6));
  const drift = Math.max(0, t - 1.5);
  const boxes: Box[] = [
    // 中身の面（明るいまま。暗くしない）
    {x: 0.2 + drift * 0.05, y: 0.2, z: -1.2, w: 4.6 * panelIn, h: 3.4, d: 0.12, color: '#FFFFFF', round: 0.1, emissive: '#2A5C9A'},
  ];
  const N = 7;
  for (let i = 0; i < N; i++) {
    const t0 = tSmaho + 0.15 + i * 0.13;
    const k = outBack(prog(t, t0, t0 + 0.4), );
    boxes.push({x: -1.9 + i * 0.72 - drift * 0.06, y: (1 - k) * 4.5, z: 0.6, w: 0.22, h: 4.2, d: 0.22, color: C.rust, round: 0.05, o: clamp(prog(t, t0, t0 + 0.08))});
  }
  const shake = damped(t, tSmaho + 0.15 + (N - 1) * 0.13 + 0.3, 7, 8, 7);
  const sTsu = slam(t, tSmaho - 0.1, {s: 1.9, x: -70, r: -4, out: tSoto - 0.3, outY: -150});
  const sFuri = slam(t, tFuri - 0.05, {s: 2.1, y: 90, r: 4});
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Dots dx={t * 10} dy={-t * 6} o={0.5} />
      <G dy={shake}>
        <Stage3D cam={c} boxes={boxes} shadowO={0.18}>
          <Halo p={[0.2, 1.9, -1.0]} size={7 * panelIn} color="#7FB2EE" o={0.55} mode="normal" />
          <Shock p={[0.2, 0.02, 0.6]} t={t} t0={tSmaho + 1.1} r1={6} dur={0.9} color={C.rust} w={0.06} mode="normal" o={0.6} />
        </Stage3D>
        <FigProxies cam={c} boxes={boxes} />
      </G>
      <G dy={kv(t, [[0, 14], [END, -14]])}>
        <Txt text="使えないんですか。" x={116} y={250} size={120} {...sTsu} />
        <Line t={t} text="同じ道。" x={128} y={430} size={96} weight={900} color={C.rust} t0={tMichi + 0.3} t1={tSoto - 0.3} />
        <Line t={t} text="多くの人は、" x={128} y={590} size={52} weight={700} color={C.gray} t0={tMichi + 1.4} t1={tSoto - 0.3} />
        <Line t={t} text="自分では、つながない。" x={128} y={660} size={52} weight={700} color={C.gray} t0={tMichi + 1.9} t1={tSoto - 0.3} />
        <Line t={t} text="外にあるサービスは、" x={128} y={200} size={64} weight={700} color={C.gray} t0={tSoto} t1={tNaka - 0.25} />
        <Line t={t} text="中身が良くても、" x={128} y={200} size={64} weight={700} color={C.gray} t0={tNaka} />
        <Txt text="不利になる。" x={112} y={290} size={160} color={C.rust} {...sFuri} />
        <Line t={t} text="使ってもらう前。" x={128} y={520} size={80} weight={900} t0={tTsuka} />
        <Line t={t} text="まだ多くても、" x={128} y={690} size={50} weight={700} color={C.gray} t0={tFuri + 0.9} />
        <Line t={t} text="不便なサービス。" x={128} y={760} size={50} weight={700} color={C.gray} t0={tFuri + 1.3} />
      </G>
    </AbsoluteFill>
  );
};
