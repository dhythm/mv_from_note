// 03 48%と17%。基準の線（使わなかった生徒）に短い二本の棒 →「いくらでも。」→ 実験の見出しが大きく出て、小さく上へ退く →
// 「48%上がりました」で青い棒が上へ伸びる →「17%下がっています」で赤い棒が線から下へ沈む（比は 48:17）→
// 沈む赤い棒へドリーイン（3秒）。出典は棒が動き終わる前に下へ小さく残す。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, hash, in3, inOut, kv, lerp, outBack, prog, slam} from '../kit';
import {damped} from '../lib/anim';
import {vt, D} from '../timeline';
import {Dots, FigProxies, P, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('03', p, n);
const BASE = 1.9;
const U = 0.066; // 1% あたりの長さ

export const C03: React.FC<{t: number; g0: number}> = ({t}) => {
  const END = D['03'];
  const tIku = v('いくらでも');
  const tJaku = v('この弱点');
  const tKou = v('高校の数学');
  const tSono = v('答えをそのまま');
  const t48 = v('よんじゅうはち');
  const tNashi = v('エーアイなしの試験');
  const tTsuka = v('使わなかった');
  const t17 = v('じゅうなな');
  const XB = 4.5;
  const XR = 6.1;
  const keys: CamKey[] = [
    {at: 0, p: [5.5, 3.4, 10.0], t: [5.4, 2.4, 0], fov: 34},
    {at: tSono, p: [5.2, 3.5, 10.6], t: [5.2, 2.5, 0], fov: 34},
    {at: t48, p: [5.3, 3.6, 13.0], t: [5.3, 2.9, 0], fov: 34},
    {at: t17 + 0.6, p: [5.5, 3.3, 13.4], t: [5.4, 2.7, 0], fov: 34},
    {at: END - 3.0, p: [5.6, 3.2, 13.0], t: [5.5, 2.6, 0], fov: 34},
    {at: END, p: [6.4, 1.6, 6.4], t: [6.1, 1.25, 0], fov: 32, e: in3},
  ];
  const c = cam(t, keys, 0.6);
  const lineIn = inOut(prog(t, 0.1, 0.7));
  const stubIn = outBack(prog(t, 0.5, 0.9));
  const up = outBack(prog(t, t48 + 0.1, t48 + 1.0), );
  const down = inOut(prog(t, t17 + 0.1, t17 + 1.1));
  // 読むあいだも、青は上へ、赤は下へ、わずかに流れを続ける
  const hB = lerp(0.14 * stubIn, 48 * U, up) + 0.05 * Math.max(0, t - t48 - 1.0) * (up > 0.99 ? 1 : 0);
  const hR = lerp(0.14 * stubIn, 17 * U, down) + 0.03 * Math.max(0, t - t17 - 1.1) * (down > 0.99 ? 1 : 0);
  const boxes: Box[] = [
    {x: 5.3, y: BASE - 0.03, w: 4.8 * lineIn, h: 0.05, d: 0.9, color: C.ink, shadow: false},
    {x: XB, y: BASE + 0.02, w: 1.1, h: hB, d: 0.7, color: C.blue, o: clamp(stubIn * 3)},
    // 赤い棒は線から下へ（上端を線に揃える）
    {x: XR, y: BASE - 0.03 - hR, w: 1.1, h: hR, d: 0.7, color: C.red, o: clamp(stubIn * 3)},
  ];
  // 答えの札: 「いくらでも」から上から降り続ける（着地して消える）。「答えをそのまま」からは青い棒の位置へ落ちる
  for (let i = 0; i < 40; i++) {
    const s0 = tIku - 0.3 + i * 0.3;
    if (s0 > t48 + 0.2) break;
    const toBar = s0 > tSono;
    const x = toBar ? XB + (hash(i * 5.7) - 0.5) * 0.5 : 3.4 + hash(i * 3.1) * 3.8;
    const k = prog(t, s0, s0 + 0.55);
    if (k <= 0 || t > s0 + 1.4) continue;
    const land = BASE + 0.03 + (toBar ? hB : 0);
    const y = lerp(land + 4.2, land, k * k);
    const o = clamp(prog(t, s0, s0 + 0.1)) * (1 - clamp(prog(t, s0 + 0.9, s0 + 1.4)));
    boxes.push({x, y, z: (hash(i * 9.3) - 0.5) * 0.6, w: 0.5, h: 0.36, d: 0.03, round: 0.03, color: C.white, emissive: '#5a5650', rx: -8, ry: (hash(i) - 0.5) * 50 + (1 - k) * 180, rz: (hash(i * 2.2) - 0.5) * 30 * (1 - k), o, shadow: false});
  }
  const pLabel = P(c, 5.3 - 2.3, BASE - 0.12, 0.45);
  const shake = damped(t, t17 + 1.05, 6, 8, 7);
  const sIku = slam(t, tIku + 0.05, {s: 1.9, x: -70, r: -4, dur: 0.5, out: tKou - 0.3, outY: -140});
  const s48 = slam(t, t48 + 0.45, {s: 2.0, y: -90, r: -5, dur: 0.5});
  const s17 = slam(t, t17 + 0.45, {s: 2.0, y: 90, r: 5, dur: 0.5});
  // 実験の見出し: 大きく出て、「答えをそのまま」で小さく上へ
  const hk = inOut(prog(t, tSono - 0.25, tSono + 0.35));
  const srcO = clamp(prog(t, t48 + 1.2, t48 + 1.8));
  return (
    <AbsoluteFill>
      <Dots dx={-t * 10} o={0.45} />
      <G dx={560} dy={shake}>
        <Stage3D cam={c} boxes={boxes} floorY={0} shadowO={0} />
        <FigProxies cam={c} boxes={boxes.slice(1, 3)} />
        <Txt text="使わなかった生徒" x={pLabel.x} y={pLabel.y} size={32} weight={700} color={C.gray} o={clamp(prog(t, 0.7, 1.1))} />
      </G>
      <G dy={kv(t, [[0, 20], [END, -10]])}>
        <Line t={t} text="答えが、" x={128} y={330} size={70} weight={700} color={C.gray} t0={0.3} t1={tKou - 0.3} />
        <Txt text="いくらでも。" x={112} y={420} size={160} {...sIku} />
        <Line t={t} text="弱点が、表に出る。" x={128} y={640} size={60} weight={700} color={C.red} t0={tJaku + 0.1} t1={tKou - 0.35} />
        <Line t={t} text="高校の数学で、GPTを使わせた実験" x={128} y={lerp(400, 150, hk)} size={68} weight={800} t0={tKou} s={lerp(1, 0.6, hk)} mv={hk > 0 && hk < 1} />
        <Line t={t} text="答えを、そのまま。" x={128} y={222} size={58} weight={700} color={C.gray} t0={tSono + 0.1} />
        <Txt text="48%" x={116} y={310} size={170} color={C.blue} {...s48} />
        <Line t={t} text="練習問題" x={128} y={502} size={50} weight={800} color={C.blue} t0={t48 + 0.3} />
        <Line t={t} text="AIなしの試験" x={128} y={584} size={50} weight={800} color={C.red} t0={tNashi} />
        <Txt text="17%" x={116} y={652} size={170} color={C.red} {...s17} />
        <Line t={t} text="使わなかった生徒より" x={128} y={832} size={42} weight={700} color={C.gray} t0={tTsuka} />
        <div style={{position: 'absolute', left: 128, top: 896, opacity: srcO, fontFamily: 'NotoSansJPv', color: C.gray, fontSize: 19, lineHeight: 1.35, fontWeight: 500, letterSpacing: '0.01em'}}>
          {['高校の数学でGPTを使わせた実験', 'Hamsa Bastani, Osbert Bastani, Alp Sungu, Haosen Ge, Özge Kabakcı, Rei Mariman', 'Generative AI Without Guardrails Can Harm Learning:', 'Evidence from High School Mathematics', 'https://hamsabastani.github.io/education_llm.pdf'].map((s, i) => (
            <div key={i} data-ch="1" style={{whiteSpace: 'nowrap'}}>
              {s}
            </div>
          ))}
        </div>
      </G>
    </AbsoluteFill>
  );
};
