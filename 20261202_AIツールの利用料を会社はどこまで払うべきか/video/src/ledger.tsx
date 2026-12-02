// 04・05・06 で共有する図（three.js）。全体の時刻 T から決まる。カメラは三つのカットを切らずに続ける:
// 04 で 60万円の線へドリーイン（3 秒）→ 05 は寄ったまま緑から赤い塊へトラッキング → 06 で財布の全景へドリーアウト（4 秒）。
// 棒の高さの比は 50:10:60:65:70 を守る（U = 10万円あたりの高さ）。
import React from 'react';
import {C, G, Txt, clamp, inOut, kv, lerp, out3, outBack, prog} from './kit';
import {damped} from './lib/anim';
import {S, vt} from './timeline';
import {FigProxies, P, Stage3D, cam, type Box} from './stage';
import type {CamKey} from './cam';

export const U = 0.042; // 1万円あたりの高さ（50万円 = 2.1）
const g = (id: string, p: string, n = 0) => S[id] + vt(id, p, n);
const WAL = '#2A2622';

export function ledgerTimes() {
  return {
    t50: g('04', 'ごじゅうまんえん'),
    t10: g('04', 'じゅうまんえん', 1),
    t60: g('04', 'ろくじゅうまんえんです'),
    tGain: g('04', '売上や利益'),
    tBack: g('04', '返らなければ'),
    t65: g('05', 'ろくじゅうごまんえん'),
    t70: g('05', 'ななじゅうまんえん'),
    tLow: g('05', '品質が低ければ'),
    tShiri: g('05', '尻拭い'),
    tMinus: g('05', 'マイナス'),
    tMore: g('05', '足した以上'),
    tOut: S['06'] - 0.1,
    tWallet: g('06', '同じ財布'),
    tEat: g('06', '原資を食い潰し'),
    tShackle: g('06', '昇給の足かせ'),
  };
}

export const LedgerFig: React.FC<{T: number; dx?: number}> = ({T, dx = 380}) => {
  const k = ledgerTimes();
  // ── カメラ
  const keys: CamKey[] = [
    {at: S['04'], p: [3.0, 2.2, 12.5], t: [4.6, 1.5, 0], fov: 34},
    {at: k.t60 - 0.2, p: [3.2, 2.4, 12.0], t: [4.6, 1.7, 0], fov: 34},
    {at: k.t60 + 2.8, p: [3.4, 2.9, 8.4], t: [4.3, 2.3, 0], fov: 34}, // ドリーイン 3 秒
    {at: k.t65, p: [3.5, 3.0, 8.2], t: [4.4, 2.4, 0], fov: 34},
    {at: k.tShiri, p: [4.0, 2.8, 8.6], t: [4.9, 2.0, 0], fov: 34},
    {at: k.tShiri + 3, p: [5.6, 2.6, 9.4], t: [6.3, 1.6, 0], fov: 34}, // トラッキング 3 秒
    {at: k.tOut, p: [5.8, 2.6, 9.6], t: [6.4, 1.6, 0], fov: 34},
    {at: k.tOut + 4, p: [6.2, 5.2, 17.5], t: [6.4, 1.8, 2.0], fov: 34}, // ドリーアウト 4 秒
    {at: S['06'] + 20, p: [6.1, 5.6, 18.4], t: [6.4, 1.8, 2.0], fov: 34},
  ];
  const c = cam(T, keys, 0.6);
  // ── 棒
  const h50 = 50 * U * outBack(prog(T, k.t50 - 0.6, k.t50 + 0.2));
  // 10万円のブロック: 上で待ち、落ちて積もる（フレーム時刻の位置。実時間の物理演算にしない）
  const drop = prog(T, k.t10 - 0.15, k.t10 + 0.3);
  const blockY = T < k.t10 - 0.15 ? 50 * U + 1.4 : lerp(50 * U + 1.4, 50 * U, drop * drop) + Math.abs(damped(T, k.t10 + 0.3, 0.18, 2.5, 7));
  const blockIn = outBack(prog(T, S['04'] + 0.3, S['04'] + 0.8));
  const lineK = inOut(prog(T, k.t60 - 0.1, k.t60 + 0.7));
  const green = kv(T, [[k.tGain, 0], [k.tGain + 1.2, 70 * U, out3], [k.t65 - 0.2, 70 * U], [k.t65, 58 * U, inOut], [k.t65 + 0.5, 65 * U, out3], [k.t70, 65 * U], [k.t70 + 0.6, 70 * U, out3]]);
  const redBar = kv(T, [[k.tBack, 0], [k.tBack + 1.0, 40 * U, out3], [S['05'] + 0.2, 40 * U], [S['05'] + 1.2, 0, inOut]]);
  // 尻拭い: 緑の隣へ、線の下に赤い塊が積み上がり、読むあいだ一段ずつ隣へ広がる
  const shiri: Box[] = [];
  const cols = [
    {x: 5.85, h: 1.0, at: k.tShiri + 0.05},
    {x: 6.75, h: 1.55, at: k.tShiri + 0.8},
    {x: 7.65, h: 2.05, at: k.tMinus},
    {x: 8.55, h: 2.3, at: k.tMore},
  ];
  for (const col of cols) {
    const kk = outBack(prog(T, col.at, col.at + 0.45));
    if (kk > 0) shiri.push({x: col.x, w: 0.85, d: 0.85, h: col.h * kk, color: C.red});
  }
  // 06: 棒は財布の上で小さくなる（全景の中で）
  const out = out3(prog(T, k.tOut, k.tOut + 4));
  // 05 の尻拭いの間は、積んだ棒を沈めて緑と赤だけを見せる（06 の引きで戻す）
  const sink = inOut(prog(T, k.tShiri - 0.5, k.tShiri)) * (1 - inOut(prog(T, k.tOut + 0.6, k.tOut + 1.6)));
  const boxes: Box[] = [
    {x: 3.0, w: 0.95, d: 0.95, h: h50 * (1 - sink), color: C.ink},
    {x: 3.0, y: blockY * (1 - sink), w: 0.95, d: 0.95, h: 10 * U * blockIn * (1 - sink), color: C.blue, o: 1 - sink},
    {x: 4.6, w: 0.95, d: 0.95, h: green, color: C.green},
    {x: 5.9, w: 0.95, d: 0.95, h: redBar, color: C.red},
    ...shiri,
  ];
  // 60万円の線（細い角材）。左から引かれる
  const L0 = 2.3;
  const L1 = lerp(2.3, 9.4, lineK);
  if (lineK > 0) boxes.push({x: (L0 + L1) / 2, y: 60 * U, z: 0.0, w: L1 - L0, h: 0.035, d: 0.035, color: C.ink, shadow: false});
  // 65・70 の目盛り（05）
  const tick = (v: number, at: number) => {
    const kk = out3(prog(T, at, at + 0.4)) * (1 - out);
    if (kk > 0) boxes.push({x: 4.0, y: v * U, w: 0.35 * kk, h: 0.025, d: 0.025, color: C.green, shadow: false});
  };
  tick(65, k.t65);
  tick(70, k.t70);
  // ── 財布（06）。棒の根が集まる一つの出どころ
  const wIn = outBack(prog(T, k.tOut + 0.8, k.tOut + 1.8));
  const wallet: Box[] = wIn > 0 ? [
    {x: 5.6, z: 4.6, w: 3.6 * wIn, h: 1.9 * wIn, d: 0.8, color: WAL},
    {x: 5.6, y: 1.25 * wIn, z: 5.02, w: 3.6 * wIn, h: 0.65 * wIn, d: 0.06, color: '#3B352F'},
    {x: 6.6, y: 1.35 * wIn, z: 5.07, w: 0.5 * wIn, h: 0.3 * wIn, d: 0.06, color: '#8C847A'},
  ] : [];
  // 上げられたはずの原資: 財布の脇の面。食い潰されて欠ける（給料の線は細くしない）
  const eat = inOut(prog(T, k.tEat, k.tEat + 1.6));
  const pool: Box[] = wIn > 0 ? [{x: 9.1 - 0.8 * eat, z: 4.6, w: 2.0 * wIn * (1 - 0.8 * eat), h: 0.95 * wIn, d: 0.5, color: '#E7B7AE'}] : [];
  const all = [...boxes, ...wallet, ...pool];
  // ── ラベル
  const p50 = P(c, 3.0 + 0.62, 25 * U, 0);
  const p10 = P(c, 3.0 - 0.62, blockY + 5 * U, 0);
  const lblO = clamp(prog(T, k.t50, k.t50 + 0.3)) * (1 - clamp(prog(T, k.t60 + 0.8, k.t60 + 1.4)));
  const lbl10 = clamp(prog(T, S['04'] + 0.6, S['04'] + 1.0)) * (1 - clamp(prog(T, k.t60 + 0.8, k.t60 + 1.4)));
  // 財布から四つの行き先へ（SVG の線。AI の線だけ太い。給料の線は細いまま）
  const pw = P(c, 5.6, 1.9 * wIn, 4.6);
  const dests = [
    {label: 'オフィス', x: 1180, w: 3},
    {label: '書籍', x: 1390, w: 3},
    {label: 'AI', x: 1590, w: 3 + 9 * eat},
    {label: '給料', x: 1780, w: 3},
  ];
  const lineIn = inOut(prog(T, k.tOut + 1.6, k.tOut + 3.0));
  const flow = (T - k.tOut) * 0.9;
  const shake = damped(T, k.t10 + 0.3, 9, 6, 7);
  const roots = [3.0, 4.6].map((x) => P(c, x, 0, 0));
  const pPool = P(c, 8.9 - 0.8 * eat, 0, 5.0);
  return (
    <>
      <G dx={dx} dy={shake + 170 * sink}>
        <Stage3D cam={c} boxes={all} shadowO={0.18} />
        <FigProxies cam={c} boxes={all.filter((b) => b.h > 0.1)} />
        <Txt text="50万円" x={p50.x + 16} y={p50.y - 20} size={40} weight={800} color={C.ink} o={lblO} />
        <Txt text="10万円" x={p10.x - 16} y={p10.y - 20} size={40} weight={800} color={C.blue} anchor="r" o={lbl10} />
        {wIn > 0 ? (
          <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
            {roots.map((r, i) => (
              <line key={i} x1={r.x} y1={r.y} x2={r.x + (pw.x - r.x) * lineIn} y2={r.y + (pw.y - r.y) * lineIn} stroke={C.gray} strokeWidth={2.5} strokeDasharray="6 8" />
            ))}
            {dests.map((d, i) => {
              const x2 = d.x - dx;
              const y2 = 300;
              const ex = pw.x + (x2 - pw.x) * lineIn;
              const ey = pw.y + (y2 - pw.y) * lineIn;
              return (
                <g key={i}>
                  <line x1={pw.x} y1={pw.y} x2={ex} y2={ey} stroke={d.label === 'AI' ? C.red : C.ink} strokeWidth={d.w} strokeLinecap="round" />
                  {[0, 1, 2].map((j) => {
                    const u = (flow * (d.label === 'AI' ? 1.6 : 1) + j / 3) % 1;
                    if (lineIn < 0.99) return null;
                    return <circle key={j} cx={lerp(pw.x, x2, u)} cy={lerp(pw.y, y2, u)} r={d.label === 'AI' ? 7 + 4 * eat : 6} fill={C.gold} />;
                  })}
                </g>
              );
            })}
          </svg>
        ) : null}
        {dests.map((d, i) => (
          <Txt key={i} text={d.label} x={d.x - dx} y={240} size={44} weight={800} color={d.label === 'AI' ? C.red : C.ink} anchor="c" o={clamp(prog(T, k.tOut + 2.6 + i * 0.12, k.tOut + 3.0 + i * 0.12))} />
        ))}
        <Txt text="上げられた" x={pPool.x} y={pPool.y + 20} size={32} weight={800} color={C.red} anchor="c" o={clamp(prog(T, k.tOut + 2.4, k.tOut + 2.8))} />
        <Txt text="はずの原資" x={pPool.x} y={pPool.y + 60} size={32} weight={800} color={C.red} anchor="c" o={clamp(prog(T, k.tOut + 2.4, k.tOut + 2.8))} />
      </G>
    </>
  );
};
