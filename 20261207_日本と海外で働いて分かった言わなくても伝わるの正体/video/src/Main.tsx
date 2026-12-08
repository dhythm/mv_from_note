// 全編: 本編＋エンドロゴ。
// 層は下から: 地の面（紙色・夜）→ 図（three.js）→ 画面の語（DOM/CSS）→ 粒。
// 速い振りのぼかしは、図と札の面にだけ掛ける。画面の語はぼかさない。
import React, {useEffect, useState} from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {C, DBlur, F, H, W, clamp, inOut, prog} from './kit';
import {CUTS, FPS, LOGO_START} from './timeline';
import {LOGO_BG, Logo} from './components/Logo';
import {sweepPoly} from './stage';
import {CUT_COMPONENTS} from './cuts';

const SAFE_X = 64;
const SAFE_Y = 48;

function useFonts() {
  const [handle] = useState(() => delayRender('load fonts'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([new FontFace(F.g, `url(${staticFile('NotoSansJP-wght.ttf')})`, {weight: '100 900'}).load()])
      .then((fs) => {
        fs.forEach((f) => document.fonts.add(f));
        return Promise.all(
          [900, 700, 500].map((w) =>
            document.fonts.load(
              `${w} 40px ${F.g}`,
              '、。々「」あいうえおかきくけこさしすせそたちつてとなにのはひふへほまみむめもやゆよらりるれろわをん0123456789.〜',
            ),
          ),
        );
      })
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch((err) => cancelRender(err));
  }, [handle]);
  return ready;
}

// 文字の機械検査: 安全域（左右64px・上下48px）、文字と図の重なり、文字どうしの重なり。
function useBoundsCheck(on: boolean, frame: number, ready: boolean) {
  useEffect(() => {
    if (!on || !ready) return;
    const root = document.getElementById('stage');
    if (!root) return;
    const box = root.getBoundingClientRect();
    const k = box.width / W;
    const bad: string[] = [];
    const figs = Array.from(root.querySelectorAll('[data-fig]')).map((f) => ({
      r: f.getBoundingClientRect(),
      fly: (f as HTMLElement).dataset.fig === 'fly',
    }));
    const chars = Array.from(root.querySelectorAll('[data-ch]')).map((el) => {
      const r = el.getBoundingClientRect();
      const par = el.parentElement as HTMLElement;
      const masked = getComputedStyle(par).overflow === 'hidden';
      const p = masked ? par.getBoundingClientRect() : r;
      const c = {
        left: Math.max(r.left, p.left),
        right: Math.min(r.right, p.right),
        top: Math.max(r.top, p.top),
        bottom: Math.min(r.bottom, p.bottom),
      };
      const vis = Math.max(0, c.right - c.left) * Math.max(0, c.bottom - c.top);
      let o = 1;
      for (let n: HTMLElement | null = el as HTMLElement; n && n !== root; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
      return {
        el: el as HTMLElement,
        r,
        c,
        par,
        shown: vis >= r.width * r.height * 0.6 && o > 0.25,
        mv: !!el.closest('[data-mv]'),
        box: (el as HTMLElement).dataset.ch === 'box',
      };
    });
    for (const ch of chars) {
      if (!ch.shown) continue;
      const L = (ch.c.left - box.left) / k;
      const R = (ch.c.right - box.left) / k;
      const T = (ch.c.top - box.top) / k;
      const B = (ch.c.bottom - box.top) / k;
      if (R < 0 || L > W || B < 0 || T > H) continue;
      if (L < SAFE_X || R > W - SAFE_X || T < SAFE_Y || B > H - SAFE_Y) {
        bad.push(`${ch.mv ? 'transit-edge' : 'edge'}:${ch.el.textContent}@${Math.round(L)},${Math.round(T)}-${Math.round(R)},${Math.round(B)}`);
      }
      if (!ch.box) {
        for (const f of figs) {
          const ox = Math.min(ch.c.right, f.r.right) - Math.max(ch.c.left, f.r.left);
          const oy = Math.min(ch.c.bottom, f.r.bottom) - Math.max(ch.c.top, f.r.top);
          if (ox > 2 * k && oy > 2 * k) {
            bad.push(`${f.fly || ch.mv ? 'transit-fig' : 'fig'}:${ch.el.textContent}`);
            break;
          }
        }
      }
    }
    for (const ch of chars) {
      if (!ch.shown || ch.mv) continue;
      const host = ch.el.closest('[data-inb]') as HTMLElement | null;
      if (!host) continue;
      const [l, t, r, b] = (host.dataset.inb ?? '').split(',').map(Number);
      const L = (ch.r.left - box.left) / k;
      const R = (ch.r.right - box.left) / k;
      const T = (ch.r.top - box.top) / k;
      const B = (ch.r.bottom - box.top) / k;
      if (L < l || R > r || T < t || B > b) bad.push(`rim:${ch.el.textContent}`);
    }
    const vis = chars.filter((c) => c.shown);
    for (let i = 0; i < vis.length; i++) {
      for (let j = i + 1; j < vis.length; j++) {
        if (vis[i].par === vis[j].par) continue;
        if (vis[i].box || vis[j].box) continue;
        const a = vis[i].c;
        const b = vis[j].c;
        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 4 * k && oy > 4 * k) {
          bad.push(`${vis[i].mv || vis[j].mv ? 'transit-text' : 'text'}:${vis[i].el.textContent}/${vis[j].el.textContent}`);
        }
      }
    }
    console.log(`BOUNDS ${frame} ${bad.join(' ')}`);
  });
}


type Trans = 'push-left' | 'push-up' | 'whip' | 'zoom' | 'sweep' | 'none';
// 入ってくるカットごとのつなぎ
const TRANS: Record<string, Trans> = {'02': 'whip', '03': 'push-up', '04': 'whip', '05': 'push-up', '06': 'sweep', '07': 'whip', '08': 'push-up'};
const HALF = 0.28;

const CutLayer: React.FC<{i: number; T: number; style?: React.CSSProperties; blur?: number; ax?: 'x' | 'y'; poly?: [number, number][]}> = ({i, T, style, blur = 0, ax = 'x', poly}) => {
  const cut = CUTS[i];
  const Comp = CUT_COMPONENTS[cut.id];
  const cp = poly ? `polygon(${poly.map(([x, y]) => `${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`).join(',')})` : undefined;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: C.paper, clipPath: cp, ...style}} data-mv={blur > 0.5 || style ? '1' : undefined}>
      <DBlur id={`cut${cut.id}`} n={blur} ax={ax}>
        <Comp t={T - cut.start} g0={cut.start} />
      </DBlur>
    </AbsoluteFill>
  );
};

const Body: React.FC<{T: number}> = ({T}) => {
  let i = CUTS.findIndex((c) => T < c.end);
  if (i < 0) i = CUTS.length - 1;
  const cur = CUTS[i];
  // 直前の境目、直後の境目のどちらかの窓の中か
  const nearStart = i > 0 && T < cur.start + HALF;
  const nearEnd = i < CUTS.length - 1 && T > cur.end - HALF;
  if (!nearStart && !nearEnd) return <CutLayer i={i} T={T} />;
  const a = nearStart ? i - 1 : i;
  const b = a + 1;
  const B = CUTS[b].start;
  const tr = TRANS[CUTS[b].id];
  if (tr === 'none') return <CutLayer i={i} T={T} />;
  const k = inOut(prog(T, B - HALF, B + HALF));
  const bl = Math.sin(Math.PI * k);
  if (tr === 'push-left' || tr === 'whip') {
    const amp = tr === 'whip' ? 46 : 26;
    return (
      <>
        <CutLayer i={a} T={T} style={{transform: `translateX(${(-k * W).toFixed(1)}px)`}} blur={bl * amp} />
        <CutLayer i={b} T={T} style={{transform: `translateX(${((1 - k) * W).toFixed(1)}px)`}} blur={bl * amp} />
      </>
    );
  }
  if (tr === 'push-up') {
    return (
      <>
        <CutLayer i={a} T={T} style={{transform: `translateY(${(-k * H).toFixed(1)}px)`}} blur={bl * 26} ax="y" />
        <CutLayer i={b} T={T} style={{transform: `translateY(${((1 - k) * H).toFixed(1)}px)`}} blur={bl * 26} ax="y" />
      </>
    );
  }
  if (tr === 'zoom') {
    return (
      <>
        <CutLayer i={a} T={T} style={{transform: `scale(${(1 + 1.6 * k * k).toFixed(4)})`, opacity: clamp(1 - k * 1.25)}} />
        <CutLayer i={b} T={T} style={{transform: `scale(${(0.72 + 0.28 * k).toFixed(4)})`, opacity: clamp(k * 1.6 - 0.2)}} />
      </>
    );
  }
  // sweep: 次のカットが斜めの帯で右から塗り込む
  return (
    <>
      <CutLayer i={a} T={T} style={{transform: `translateX(${(-k * 220).toFixed(1)}px)`}} />
      <CutLayer i={b} T={T} poly={sweepPoly(k, 0.22)} style={{transform: `translateX(${((1 - k) * 160).toFixed(1)}px)`}} />
    </>
  );
};

const Grain: React.FC = () => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, mixBlendMode: 'multiply', opacity: 0.09, pointerEvents: 'none'}}>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={23} result="n" />
      <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0.9 0.9 0.9 0 -0.75" />
    </filter>
    <rect width={W} height={H} filter="url(#grain)" />
  </svg>
);

export const Main: React.FC<{check?: boolean; audioTrack?: string}> = ({check, audioTrack}) => {
  const frame = useCurrentFrame();
  const T = frame / FPS;
  const fontsReady = useFonts();
  useBoundsCheck(!!check, frame, fontsReady);
  const logo = T >= LOGO_START;
  // 本編 → ロゴ: 画面ごと右へ横振り（ホイップパン 0.4 秒）、ライムの面が左から入る。白フラッシュなし
  const k = inOut(prog(T, LOGO_START - 0.4, LOGO_START));
  const blur = Math.sin(Math.PI * k) * 34;
  return (
    <AbsoluteFill id="stage" style={{backgroundColor: C.paper, overflow: 'hidden'}}>
      {fontsReady && !logo ? (
        k > 0 ? (
          <>
            <AbsoluteFill style={{transform: `translateX(${k * W}px)`}} data-mv="1">
              <DBlur id="cur" n={blur}>
                <Body T={T} />
              </DBlur>
            </AbsoluteFill>
            <AbsoluteFill style={{transform: `translateX(${-(1 - k) * W}px)`}}>
              <DBlur id="next" n={blur}>
                <AbsoluteFill style={{background: LOGO_BG, alignItems: 'center', justifyContent: 'center'}}>
                  <Logo tau={0} width={1500} />
                </AbsoluteFill>
              </DBlur>
            </AbsoluteFill>
          </>
        ) : (
          <Body T={T} />
        )
      ) : null}
      {fontsReady && !logo ? <Grain /> : null}
      {logo ? (
        <AbsoluteFill style={{backgroundColor: LOGO_BG, alignItems: 'center', justifyContent: 'center'}}>
          <Logo tau={T - LOGO_START} width={1500} />
        </AbsoluteFill>
      ) : null}
      {audioTrack ? <Audio src={staticFile(audioTrack)} /> : null}
    </AbsoluteFill>
  );
};
