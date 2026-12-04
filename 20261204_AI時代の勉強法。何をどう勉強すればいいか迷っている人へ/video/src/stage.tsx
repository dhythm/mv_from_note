// 共通の部品: three.js の図の舞台（影つきの直方体）、図の外接矩形（文字の検査用）、色の面、生成動画インサート。
// すべてフレーム時刻から決まる純関数。カメラは図の層だけに掛け、文字は DOM で正面のまま組む。
import React from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {applyCam, camAt, project, type CamKey, type CamS} from './cam';
import {C, H, W, clamp, inOut, lerp, out3, prog} from './kit';
import {FPS} from './timeline';

export type Box = {
  x: number;
  y?: number; // 底面の高さ
  z?: number;
  w: number;
  h: number;
  d?: number;
  color: string;
  rx?: number; // 底面の中心を軸に回す（度）
  ry?: number;
  rz?: number;
  o?: number;
  shadow?: boolean;
  cyl?: boolean; // 円柱（w が直径）
  sphere?: boolean; // 楕円体（w・h・d が直径）
  round?: number; // 角丸の半径（直方体）
  torus?: {r: number; arc?: number; spin?: number; dot?: string}; // 輪（w が外径、r は線の太さの半径、spin は自転の度）
  metal?: number;
  emissive?: string;
};

const DEG = Math.PI / 180;

const CamSync: React.FC<{cam: CamS}> = ({cam}) => {
  const {camera} = useThree();
  applyCam(camera as THREE.PerspectiveCamera, cam);
  return null;
};

const BoxMesh: React.FC<{b: Box}> = ({b}) => {
  const o = b.o ?? 1;
  if (o <= 0.003 || b.h <= 0.0005) return null;
  const d = b.d ?? b.w;
  const mat = <meshStandardMaterial color={b.color} roughness={b.metal ? 0.35 : 0.55} metalness={b.metal ?? 0.02} transparent={o < 1} opacity={o} emissive={b.emissive ?? '#000000'} />;
  let mesh: React.ReactNode;
  if (b.torus) {
    const R = b.w / 2 - b.torus.r;
    const arc = b.torus.arc ?? Math.PI * 2;
    const spin = ((b.torus.spin ?? 0) + 90) * DEG;
    mesh = (
      <group position={[0, b.h / 2, 0]} rotation={[0, 0, spin]}>
        {arc > 0.01 ? (
          <mesh castShadow={b.shadow !== false} receiveShadow>
            <torusGeometry args={[R, b.torus.r, 20, 120, arc]} />
            {mat}
          </mesh>
        ) : null}
        {b.torus.dot ? (
          <mesh position={[R, 0, 0]} castShadow>
            <sphereGeometry args={[b.torus.r * 2.1, 24, 16]} />
            <meshStandardMaterial color={b.torus.dot} roughness={0.5} />
          </mesh>
        ) : null}
      </group>
    );
  } else if (b.sphere) {
    mesh = (
      <mesh position={[0, b.h / 2, 0]} scale={[b.w, b.h, d]} castShadow={b.shadow !== false} receiveShadow>
        <sphereGeometry args={[0.5, 48, 32]} />
        {mat}
      </mesh>
    );
  } else if (b.round) {
    mesh = (
      <mesh position={[0, b.h / 2, 0]} castShadow={b.shadow !== false} receiveShadow>
        <RBox w={b.w} h={b.h} d={d} r={b.round} />
        {mat}
      </mesh>
    );
  } else {
    mesh = (
      <mesh position={[0, b.h / 2, 0]} scale={[b.w, b.h, d]} castShadow={b.shadow !== false} receiveShadow>
        {b.cyl ? <cylinderGeometry args={[0.5, 0.5, 1, 40]} /> : <boxGeometry args={[1, 1, 1]} />}
        {mat}
      </mesh>
    );
  }
  return (
    <group position={[b.x, b.y ?? 0, b.z ?? 0]} rotation={[(b.rx ?? 0) * DEG, (b.ry ?? 0) * DEG, (b.rz ?? 0) * DEG]}>
      {mesh}
    </group>
  );
};

// 角丸の直方体（寸法が変わるときだけ作り直す）
const RBox: React.FC<{w: number; h: number; d: number; r: number}> = ({w, h, d, r}) => {
  const q = (n: number) => Math.round(n * 200) / 200;
  const g = React.useMemo(() => new RoundedBoxGeometry(Math.max(0.01, q(w)), Math.max(0.01, q(h)), Math.max(0.01, q(d)), 4, Math.min(r, q(w) / 2, q(h) / 2, q(d) / 2 - 0.001)), [q(w), q(h), q(d), r]);
  return <primitive object={g} attach="geometry" />;
};

// 図の舞台。床は影だけを受け、紙色の DOM の地が透けて見える。
export const Stage3D: React.FC<{cam: CamS; boxes: Box[]; floorY?: number; shadowO?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({cam, boxes, floorY = 0, shadowO = 0.16, style, children}) => (
  <ThreeCanvas
    width={W}
    height={H}
    shadows
    flat
    linear={false}
    gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}}
    camera={{fov: 34, near: 0.3, far: 400, position: [0, 3, 16]}}
    style={{position: 'absolute', left: 0, top: 0, ...style}}
  >
    <CamSync cam={cam} />
    <hemisphereLight args={['#ffffff', '#cfc4b2', 1.15]} />
    <directionalLight
      position={[cam.t[0] - 7, 13, cam.t[2] + 8]}
      intensity={1.85}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-14}
      shadow-camera-right={14}
      shadow-camera-top={14}
      shadow-camera-bottom={-14}
      shadow-camera-near={1}
      shadow-camera-far={60}
      shadow-bias={-0.0006}
    >
      <object3D attach="target" position={[cam.t[0], 0, cam.t[2]]} />
    </directionalLight>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cam.t[0], floorY, cam.t[2]]} receiveShadow>
      <planeGeometry args={[120, 120]} />
      <shadowMaterial transparent opacity={shadowO} />
    </mesh>
    {boxes.map((b, i) => (
      <BoxMesh key={i} b={b} />
    ))}
    {children}
  </ThreeCanvas>
);

export const cam = (T: number, keys: CamKey[], breathe = 0.6) => camAt(T, keys, breathe);
export const P = (c: CamS, x: number, y: number, z = 0) => project(c, x, y, z);

// 直方体の画面上の外接矩形（文字と図の重なりの検査に使う。見えない）
export function boxRect(c: CamS, b: Box) {
  const d = b.d ?? b.w;
  const xs: number[] = [];
  const ys: number[] = [];
  const rx = (b.rx ?? 0) * DEG;
  const rz = (b.rz ?? 0) * DEG;
  for (const sx of [-0.5, 0.5]) for (const sy of [0, 1]) for (const sz of [-0.5, 0.5]) {
    let x = sx * b.w;
    let y = sy * b.h;
    let z = sz * d;
    // rz → rx の順（three.js の XYZ 順の近似。検査用）
    const x1 = x * Math.cos(rz) - y * Math.sin(rz);
    const y1 = x * Math.sin(rz) + y * Math.cos(rz);
    x = x1;
    y = y1;
    const y2 = y * Math.cos(rx) - z * Math.sin(rx);
    const z2 = y * Math.sin(rx) + z * Math.cos(rx);
    const p = project(c, b.x + x, (b.y ?? 0) + y2, (b.z ?? 0) + z2);
    xs.push(p.x);
    ys.push(p.y);
  }
  return {l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys)};
}

export const FigProxies: React.FC<{cam: CamS; boxes: Box[]}> = ({cam: c, boxes}) => (
  <>
    {boxes
      .filter((b) => (b.o ?? 1) > 0.3 && b.h > 0.02)
      .map((b, i) => {
        const r = boxRect(c, b);
        return <div key={i} data-fig="1" style={{position: 'absolute', left: r.l, top: r.t, width: Math.max(1, r.r - r.l), height: Math.max(1, r.b - r.t), pointerEvents: 'none'}} />;
      })}
  </>
);

// 色の面。poly は 0..1 の正規化座標の多角形。
export const Field: React.FC<{color: string; poly: [number, number][]; o?: number; children?: React.ReactNode}> = ({color, poly, o = 1, children}) => {
  if (o <= 0.003) return null;
  const cp = `polygon(${poly.map(([x, y]) => `${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`).join(',')})`;
  return (
    <AbsoluteFill style={{background: color, clipPath: cp, opacity: o}}>
      {children}
    </AbsoluteFill>
  );
};

// 斜めの帯が右から左へ通り抜けて画面を塗る（k: 0→1 で覆う）。dir=-1 で左から右。
export function sweepPoly(k: number, slant = 0.18, dir: 1 | -1 = 1): [number, number][] {
  const e = lerp(1 + slant, -slant, k); // 左端の位置
  if (dir === 1) return [[e + slant, 0], [1.02, 0], [1.02, 1], [e, 1]];
  const r = lerp(-slant, 1 + slant, k);
  return [[-0.02, 0], [r, 0], [r - slant, 1], [-0.02, 1]];
}

export type ClipP = {
  file: string;
  g0: number; // カットの全体での開始秒
  t: number; // カットの頭からの秒
  start: number; // カットの頭からの秒
  end: number;
  from?: number; // 素材の何秒目から
  rate?: number;
  zoom?: [number, number];
  pan?: [number, number]; // 横の移動（px）
  reveal?: 'iris' | 'slats' | 'wipeL' | 'wipeU';
  hide?: 'iris' | 'slats' | 'wipeL' | 'wipeR' | 'fade';
  dur?: number;
  cx?: number; // iris の中心（%）
  cy?: number;
  filter?: string;
  veil?: string;
};

// 生成動画インサート。全面の主画面として見せ、マスクで入り・抜ける。
export const Clip: React.FC<ClipP> = ({file, g0, t, start, end, from = 0, rate = 1, zoom = [1.04, 1.12], pan = [0, 0], reveal = 'iris', hide = 'wipeL', dur = 0.55, cx = 72, cy = 50, filter, veil}) => {
  if (t < start - 0.05 || t > end + 0.05) return null;
  const kin = out3(prog(t, start, start + dur));
  const kout = inOut(prog(t, end - dur, end));
  const p = clamp((t - start) / (end - start));
  const sc = lerp(zoom[0], zoom[1], p);
  const dx = lerp(pan[0], pan[1], p);
  let clipPath: string | undefined;
  let mask: string | undefined;
  const slats = (k: number) => {
    const a = (k * 140).toFixed(1);
    return `repeating-linear-gradient(180deg, black 0px, black ${a}px, transparent ${a}px, transparent 135px)`;
  };
  if (kin < 0.999) {
    if (reveal === 'iris') clipPath = `circle(${(kin * 120).toFixed(2)}% at ${cx}% ${cy}%)`;
    else if (reveal === 'wipeL') clipPath = `inset(0 0 0 ${((1 - kin) * 100).toFixed(2)}%)`;
    else if (reveal === 'wipeU') clipPath = `inset(${((1 - kin) * 100).toFixed(2)}% 0 0 0)`;
    else mask = slats(kin);
  } else if (kout > 0.001) {
    if (hide === 'iris') clipPath = `circle(${((1 - kout) * 120).toFixed(2)}% at ${cx}% ${cy}%)`;
    else if (hide === 'wipeL') clipPath = `inset(0 ${(kout * 100).toFixed(2)}% 0 0)`;
    else if (hide === 'wipeR') clipPath = `inset(0 0 0 ${(kout * 100).toFixed(2)}%)`;
    else if (hide === 'slats') mask = slats(1 - kout);
  }
  const fromFrame = Math.round((g0 + start) * FPS);
  const durFrames = Math.ceil((end - start) * FPS) + 3;
  return (
    <Sequence from={fromFrame} durationInFrames={durFrames} layout="none">
      <AbsoluteFill style={{overflow: 'hidden', clipPath, WebkitMaskImage: mask, maskImage: mask, opacity: hide === 'fade' ? 1 - kout : 1}}>
        <OffthreadVideo
          src={staticFile(file)}
          muted
          playbackRate={rate}
          trimBefore={Math.round(from * FPS)}
          style={{width: '100%', height: '100%', objectFit: 'cover', transform: `translateX(${dx}px) scale(${sc.toFixed(4)})`, filter: filter ?? 'saturate(0.92) contrast(1.02)'}}
        />
        {veil ? <AbsoluteFill style={{background: veil}} /> : null}
      </AbsoluteFill>
    </Sequence>
  );
};

// 紙色のベール（左の語の下だけ明るくする）
const PP = '247,244,238';
export const VEIL_L = `linear-gradient(90deg, rgba(${PP},0.94) 0%, rgba(${PP},0.80) 34%, rgba(${PP},0.0) 56%)`;
export const VEIL_B = `linear-gradient(0deg, rgba(${PP},0.95) 0%, rgba(${PP},0.75) 28%, rgba(${PP},0.0) 50%)`;

// 机の目（淡い点の格子）を DOM で。カメラとは別に、層ごとの視差で流す。
export const Dots: React.FC<{dx?: number; dy?: number; o?: number; color?: string}> = ({dx = 0, dy = 0, o = 1, color = '#E2DCD0'}) => (
  <AbsoluteFill
    style={{
      opacity: o,
      backgroundImage: `radial-gradient(${color} 2.2px, transparent 2.6px)`,
      backgroundSize: '44px 44px',
      backgroundPosition: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`,
    }}
  />
);

export {C};

// 図のインサート（生成動画の代わりに three.js の場面を主画面として見せる）。出入りのマスクは Clip と同じ。
export const Insert: React.FC<{t: number; start: number; end: number; reveal?: ClipP['reveal']; hide?: ClipP['hide']; dur?: number; cx?: number; cy?: number; bg?: string; children: React.ReactNode}> = ({t, start, end, reveal = 'iris', hide = 'slats', dur = 0.55, cx = 70, cy = 50, bg = C.paper, children}) => {
  if (t < start - 0.05 || t > end + 0.05) return null;
  const kin = out3(prog(t, start, start + dur));
  const kout = inOut(prog(t, end - dur, end));
  let clipPath: string | undefined;
  let mask: string | undefined;
  const slats = (k: number) => {
    const a = (k * 140).toFixed(1);
    return `repeating-linear-gradient(180deg, black 0px, black ${a}px, transparent ${a}px, transparent 135px)`;
  };
  if (kin < 0.999) {
    if (reveal === 'iris') clipPath = `circle(${(kin * 120).toFixed(2)}% at ${cx}% ${cy}%)`;
    else if (reveal === 'wipeL') clipPath = `inset(0 0 0 ${((1 - kin) * 100).toFixed(2)}%)`;
    else if (reveal === 'wipeU') clipPath = `inset(${((1 - kin) * 100).toFixed(2)}% 0 0 0)`;
    else mask = slats(kin);
  } else if (kout > 0.001) {
    if (hide === 'iris') clipPath = `circle(${((1 - kout) * 120).toFixed(2)}% at ${cx}% ${cy}%)`;
    else if (hide === 'wipeL') clipPath = `inset(0 ${(kout * 100).toFixed(2)}% 0 0)`;
    else if (hide === 'wipeR') clipPath = `inset(0 0 0 ${(kout * 100).toFixed(2)}%)`;
    else if (hide === 'slats') mask = slats(1 - kout);
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden', clipPath, WebkitMaskImage: mask, maskImage: mask, opacity: hide === 'fade' ? 1 - kout : 1, background: bg}}>
      <AbsoluteFill style={{background: 'radial-gradient(110% 90% at 60% 35%, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 60%)'}} />
      {children}
    </AbsoluteFill>
  );
};
