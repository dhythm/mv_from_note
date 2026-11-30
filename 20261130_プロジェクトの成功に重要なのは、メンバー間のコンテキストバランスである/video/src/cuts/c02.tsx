// 02 時間は、5倍。二本のバーが日ごとの段で伸びる（比は最初から 5:1）。図の層を一定の速さで左へ送る（トラックレフト 5 秒）。
// 0.2 の側の札が面ごと「主導」から「支える」へ掛け替わる。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, G, Line, Txt, clamp, kv, lin, out3, outBack, prog, slam} from '../kit';
import {vt} from '../timeline';
import {Dots, FigProxies, P, Stage3D, cam, type Box} from '../stage';
import type {CamKey} from '../cam';

const v = (p: string, n = 0) => vt('02', p, n);
const BEAT = 60 / 124;

export const C02: React.FC<{t: number; g0: number}> = ({t}) => {
  const tGrow = v('ごばい') - 0.25; // 伸び始め
  const tTrack = tGrow - 0.2; // トラックレフトの始まり（5 秒、一定の速さ）
  const tAmount = v('時間だけ');
  const tInfo = v('得る情報');
  const tLead = v('主導しよう');
  const tFlip = v('その差が問題');
  // カメラ: 5 秒は一定の速さで左へ。前後はゆっくり寄る
  const trackX = -4.5 * clamp((t - tTrack) / 5) - 0.32 * Math.max(0, t - tTrack - 5); // 5 秒のあとも目盛りはゆっくり流れ続ける
  const camX = trackX;
  const keys: CamKey[] = [
    {at: -0.3, p: [camX - 0.6, 1.6, 11.8], t: [camX, 1.0, 0], fov: 34},
    {at: tGrow, p: [camX - 0.6, 3.0, 14.4], t: [camX, 1.7, 0], fov: 34},
    {at: tGrow + 5, p: [camX - 0.6, 5.2, 14.6], t: [camX, 2.7, 0], fov: 34},
    {at: 99, p: [camX - 0.6, 5.6, 14.8], t: [camX, 3.0, 0], fov: 34},
  ];
  // 押し込み（5倍の着地で一度寄る、終わりに向けてさらに寄る）
  const push = kv(t, [[0, 0.8], [tGrow, 0], [tGrow + 5, 0.6, lin], [tFlip, 1.4], [30, 2.2]]);
  const yaw = kv(t, [[0, -6.5], [tGrow, -2.6], [tGrow + 5, 1.6, lin], [tInfo, -1.2], [tFlip + 1, 2.4], [30, 3.6]]);
  const c0 = cam(t, keys, 0.5);
  const c = {...c0, p: [c0.p[0] + yaw, c0.p[1] - push * 0.12, c0.p[2] - push] as [number, number, number]};

  // バー: 日ごとの段（拍ごとに一段）。比は常に 5:1
  const steps = 10;
  let n = 0;
  for (let i = 0; i < steps; i++) n += outBack(prog(t, tGrow + i * BEAT, tGrow + i * BEAT + 0.22));
  // 日々関わる人の得る情報は増える: 段はさらに三つ（比は 5:1 のまま）
  for (let i = 0; i < 3; i++) n += outBack(prog(t, tInfo + i * BEAT, tInfo + i * BEAT + 0.22));
  const unit = 0.38; // 1.0 の一日ぶん
  const hBlue = 0.06 + unit * n;
  const hAmber = 0.06 + (unit / 5) * n;
  const bx = camX + 2.7;
  const boxes: Box[] = [
    {x: bx, w: 1.3, d: 1.3, h: hBlue, color: C.blue},
    {x: bx + 1.95, w: 1.3, d: 1.3, h: hAmber, color: C.amber},
  ];
  // 床の目盛り（日々）。カメラが送られると右へ流れる
  for (let i = -14; i < 26; i++) boxes.push({x: i * 0.9, z: 1.6, w: 0.05, h: 0.012, d: 0.7, color: '#BDB4A6', shadow: false});

  // ラベル（バーの上端に追従。バーの面には文字を載せない）
  const lb = P(c, bx, hBlue + 0.25, 0);
  const la = P(c, bx + 1.95, hAmber + 0.25, 0);
  // 札（0.2 の側）: 面ごと X 軸まわりに回る
  const flip = out3(prog(t, tFlip, tFlip + 0.55));
  const tagRot = flip * 180;
  const tagFace = tagRot < 90 ? 'lead' : 'support';
  const tagP = P(c, bx + 1.95, hAmber + 0.25, 0);
  const leadPulse = t > tLead && t < tFlip ? 0.5 + 0.5 * Math.sin((t - tLead) * Math.PI * 2 * (124 / 60)) : 0;

  // 左の語: 入れ替えていく（積み上げない）
  const s5 = slam(t, v('ごばい'), {s: 2.2, x: 60, r: -6, dur: 0.5, grow: 0});
  const shrink = out3(prog(t, tAmount - 0.25, tAmount + 0.2));
  const leftOut = t > tFlip - 0.3 ? out3(prog(t, tFlip - 0.3, tFlip)) : 0;
  const dotsX = -trackX * 110;

  return (
    <AbsoluteFill>
      <Dots dx={dotsX} dy={0} o={0.55} />
      <Stage3D cam={c} boxes={boxes} />
      <FigProxies cam={c} boxes={boxes.slice(0, 2)} />
      {/* バーのラベル */}
      <Txt text="稼働 1.0" x={lb.x} y={lb.y - 64} size={46} weight={800} color={C.blue} anchor="c" o={clamp(prog(t, 0.5, 0.9))} />
      <Txt text="稼働 0.2" x={la.x} y={la.y - 64} size={46} weight={800} color={C.amber} anchor="c" o={clamp(prog(t, 0.7, 1.1))} />
      {/* 札 */}
      <div
        style={{
          position: 'absolute',
          left: tagP.x - 90,
          top: tagP.y - 150,
          perspective: 600,
          opacity: clamp(prog(t, 1.0, 1.4)),
        }}
      >
        <div style={{transform: `rotateX(${tagRot.toFixed(1)}deg)`, transformOrigin: '50% 50%'}}>
          <div style={{transform: tagFace === 'support' ? 'rotateX(180deg)' : undefined, display: 'flex', alignItems: 'center', gap: 14, padding: '10px 18px', background: tagFace === 'lead' ? `rgba(176,72,48,${0.08 + 0.1 * leadPulse})` : 'rgba(31,78,137,0.08)', borderRadius: 8}}>
            <div style={{width: 26, height: 26, borderRadius: 4, background: tagFace === 'lead' ? C.rust : C.blue}} />
            <span data-ch="1" style={{fontFamily: 'NotoSansJPv', fontWeight: 800, fontSize: 52, color: tagFace === 'lead' ? C.rust : C.blue, fontFeatureSettings: '"palt" 1', lineHeight: 1, whiteSpace: 'nowrap'}}>
              {tagFace === 'lead' ? '主導' : '支える'}
            </span>
          </div>
        </div>
      </div>

      {/* 左の語 */}
      <Line t={t} text="状況と、背景。" x={120} y={200} size={124} t0={0.15} t1={v('かけている')} />
      <G dx={-20 * shrink} dy={-76 * shrink - 300 * leftOut} s={1 - 0.42 * shrink} ox={120} oy={160} o={1 - leftOut} mv={leftOut > 0.01}>
        <Line t={t} text="時間は、" x={124} y={150} size={96} t0={v('時間に')} color={C.ink} />
        <Txt text="5倍。" x={110} y={268} size={300} {...s5} />
      </G>
      <G dy={-260 * leftOut} o={1 - leftOut}>
        <Line t={t} text="量は、時間だけではない。" x={126} y={520} size={66} weight={700} color={C.gray} t0={tAmount} />
        <Line t={t} text="得る情報は、増える。" x={124} y={640} size={84} t0={tInfo} />
      </G>
      <Line t={t} text="知らずに、開発。" x={120} y={380} size={120} t0={tFlip + 0.25} />
      <Line t={t} text="能力が高くても。" x={126} y={560} size={66} weight={700} color={C.gray} t0={tFlip + 0.85} />
    </AbsoluteFill>
  );
};
