// 吹き出しの部品（three.js）。厚みのある紙の吹き出しが、紙の壁の手前に浮かび、壁へ柔らかい影を落とす。
// 壁そのものは描かず（影だけを受ける面）、紙色は DOM の地が透けて見える。カンバスごとに独立してぼかせる。
// 吹き出しの中の語は DOM。吹き出しの面の点を投影した位置と大きさに置き、正面のまま読ませる。
import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {applyCam, camAt, project, type CamKey, type CamS} from './cam';
import {C, H, W} from './kit';

export type Tail = {at?: number; dx?: number; len?: number; base?: number};
export type Bub = {
  x: number;
  y: number;
  z?: number;
  w: number;
  h: number;
  r?: number;
  tail?: Tail | null;
  rx?: number;
  ry?: number;
  rz?: number;
  s?: number;
  sx?: number; // 着地のつぶれ（横）
  sy?: number;
  fill?: string;
  rim?: string;
  o?: number;
  depth?: number;
};

const DEG = Math.PI / 180;
const RIM = 0.075;

// 角丸の四角＋下辺のしっぽ。e は外側へのふくらみ（縁の分）
function bubbleShape(w: number, h: number, r: number, tail: Tail | null | undefined, e: number) {
  const W2 = w / 2 + e;
  const H2 = h / 2 + e;
  const R = Math.min(r + e, W2, H2);
  const s = new THREE.Shape();
  s.moveTo(-W2 + R, H2);
  s.lineTo(W2 - R, H2);
  s.quadraticCurveTo(W2, H2, W2, H2 - R);
  s.lineTo(W2, -H2 + R);
  s.quadraticCurveTo(W2, -H2, W2 - R, -H2);
  if (tail) {
    const at = (tail.at ?? 0) * (w / 2 - r - (tail.base ?? 0.5));
    const b = (tail.base ?? 0.5) + e * 0.9;
    const len = (tail.len ?? 0.9) + e * 1.6;
    const dx = tail.dx ?? 0;
    s.lineTo(at + b, -H2);
    s.lineTo(at + dx + (dx > 0 ? e * 0.6 : dx < 0 ? -e * 0.6 : 0), -H2 - len);
    s.lineTo(at - b, -H2);
  }
  s.lineTo(-W2 + R, -H2);
  s.quadraticCurveTo(-W2, -H2, -W2, -H2 + R);
  s.lineTo(-W2, H2 - R);
  s.quadraticCurveTo(-W2, H2, -W2 + R, H2);
  return s;
}

const q = (n: number) => Math.round(n * 100) / 100;
const geoCache = new Map<string, THREE.ExtrudeGeometry>();
function geo(w: number, h: number, r: number, tail: Tail | null | undefined, e: number, depth: number) {
  const key = [q(w), q(h), q(r), tail ? [q(tail.at ?? 0), q(tail.dx ?? 0), q(tail.len ?? 0.9), q(tail.base ?? 0.5)].join('/') : '-', q(e), q(depth)].join('|');
  let g = geoCache.get(key);
  if (!g) {
    g = new THREE.ExtrudeGeometry(bubbleShape(q(w), q(h), q(r), tail, e), {depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 10});
    geoCache.set(key, g);
  }
  return g;
}

export const BubbleMesh: React.FC<{b: Bub}> = ({b}) => {
  const o = b.o ?? 1;
  const s = b.s ?? 1;
  if (o <= 0.003 || s <= 0.003) return null;
  const r = b.r ?? Math.min(0.55, b.h * 0.18);
  const d = b.depth ?? 0.22;
  const tr = o < 1;
  return (
    <group position={[b.x, b.y, b.z ?? 0]} rotation={[(b.rx ?? 0) * DEG, (b.ry ?? 0) * DEG, (b.rz ?? 0) * DEG]} scale={[s * (b.sx ?? 1), s * (b.sy ?? 1), s]}>
      <mesh geometry={geo(b.w, b.h, r, b.tail, 0, d)} castShadow receiveShadow position={[0, 0, 0.012]}>
        <meshStandardMaterial color={b.fill ?? C.white} roughness={0.75} metalness={0} emissive={b.fill ?? C.white} emissiveIntensity={0.42} transparent={tr} opacity={o} />
      </mesh>
      <mesh geometry={geo(b.w, b.h, r, b.tail, RIM, d)} castShadow position={[0, 0, 0]}>
        <meshStandardMaterial color={b.rim ?? C.ink} roughness={0.55} metalness={0} transparent={tr} opacity={o} />
      </mesh>
    </group>
  );
};

const CamSync: React.FC<{cam: CamS}> = ({cam}) => {
  const {camera} = useThree();
  applyCam(camera as THREE.PerspectiveCamera, cam);
  return null;
};

// 影だけを受ける紙の壁（z = wallZ）。光は左上の手前から。
export const BubbleStage: React.FC<{cam: CamS; bubbles: Bub[]; wallZ?: number; shadowO?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({cam, bubbles, wallZ = -1.4, shadowO = 0.2, style, children}) => (
  <ThreeCanvas
    width={W}
    height={H}
    shadows
    flat
    linear={false}
    gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}}
    camera={{fov: 34, near: 0.3, far: 400, position: [0, 0, 14]}}
    style={{position: 'absolute', left: 0, top: 0, ...style}}
  >
    <CamSync cam={cam} />
    <hemisphereLight args={['#ffffff', '#d9cfbf', 1.05]} />
    <directionalLight
      position={[cam.t[0] - 5, cam.t[1] + 7, 9]}
      intensity={1.5}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-16}
      shadow-camera-right={16}
      shadow-camera-top={12}
      shadow-camera-bottom={-12}
      shadow-camera-near={1}
      shadow-camera-far={40}
      shadow-bias={-0.0008}
      shadow-radius={6}
    >
      <object3D attach="target" position={[cam.t[0], cam.t[1], wallZ]} />
    </directionalLight>
    <mesh position={[cam.t[0], cam.t[1], wallZ]} receiveShadow>
      <planeGeometry args={[80, 60]} />
      <shadowMaterial transparent opacity={shadowO} />
    </mesh>
    {bubbles.map((b, i) => (
      <BubbleMesh key={i} b={b} />
    ))}
    {children}
  </ThreeCanvas>
);

export const cam = (T: number, keys: CamKey[], breathe = 0.7) => camAt(T, keys, breathe);

const m4 = new THREE.Matrix4();
const qt = new THREE.Quaternion();
const eu = new THREE.Euler();
const v3 = new THREE.Vector3();
// 吹き出しの面（手前）の点 (u, v)（吹き出しの中心からの単位）→ 画面 px と、単位あたりの px
export function onBubble(c: CamS, b: Bub, u = 0, v = 0) {
  const s = b.s ?? 1;
  eu.set((b.rx ?? 0) * DEG, (b.ry ?? 0) * DEG, (b.rz ?? 0) * DEG);
  qt.setFromEuler(eu);
  m4.compose(new THREE.Vector3(b.x, b.y, b.z ?? 0), qt, new THREE.Vector3(s * (b.sx ?? 1), s * (b.sy ?? 1), s));
  const front = (b.depth ?? 0.22) + 0.05;
  v3.set(u, v, front).applyMatrix4(m4);
  const p = project(c, v3.x, v3.y, v3.z);
  v3.set(u + 1, v, front).applyMatrix4(m4);
  const p2 = project(c, v3.x, v3.y, v3.z);
  return {x: p.x, y: p.y, k: Math.hypot(p2.x - p.x, p2.y - p.y), w: p.w};
}

// 吹き出しの画面上の外接矩形（文字の検査用。しっぽを含む）
export function bubbleRect(c: CamS, b: Bub) {
  const xs: number[] = [];
  const ys: number[] = [];
  const pts: [number, number][] = [
    [-b.w / 2 - RIM, b.h / 2 + RIM],
    [b.w / 2 + RIM, b.h / 2 + RIM],
    [b.w / 2 + RIM, -b.h / 2 - RIM],
    [-b.w / 2 - RIM, -b.h / 2 - RIM],
  ];
  for (const [u, v] of pts) {
    const p = onBubble(c, b, u, v);
    xs.push(p.x);
    ys.push(p.y);
  }
  return {l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys)};
}

export const BubbleProxies: React.FC<{cam: CamS; bubbles: Bub[]}> = ({cam: c, bubbles}) => (
  <>
    {bubbles
      .filter((b) => (b.o ?? 1) > 0.3 && (b.s ?? 1) > 0.2)
      .map((b, i) => {
        const r = bubbleRect(c, b);
        return <div key={i} data-fig="1" style={{position: 'absolute', left: r.l, top: r.t, width: Math.max(1, r.r - r.l), height: Math.max(1, r.b - r.t), pointerEvents: 'none'}} />;
      })}
  </>
);

// 吹き出しの中の語。size は吹き出しの単位（1 単位あたりの px を掛けて画面の大きさにする）。
// 語の塊のまま打ち込む（t0 から dur 秒で、大きく・奥から収まる）。字形は崩さない。
export const InBubble: React.FC<{
  t: number;
  c: CamS;
  b: Bub;
  text: string;
  t0: number;
  size: number;
  u?: number;
  v?: number;
  color?: string;
  weight?: number;
  t1?: number;
  dur?: number;
  ls?: number;
  font?: string;
}> = ({t, c, b, text, t0, size, u = 0, v = 0, color = C.ink, weight = 900, t1 = 1e9, dur = 0.42, ls = 0}) => {
  if (t < t0 || t > t1 + 0.3 || (b.o ?? 1) < 0.05) return null;
  const p = onBubble(c, b, u, v);
  const k = 1 - Math.pow(1 - Math.min(1, (t - t0) / dur), 4);
  const ko = t > t1 ? Math.min(1, (t - t1) / 0.25) : 0;
  const px = 100;
  const R = bubbleRect(c, b);
  const pad = p.k * 0.22;
  const inb = `${(R.l + pad).toFixed(0)},${(R.t + pad).toFixed(0)},${(R.r - pad).toFixed(0)},${(R.b - pad).toFixed(0)}`;
  const sc = ((size * p.k) / px) * (1.9 - 0.9 * k) * (1 - 0.3 * ko);
  return (
    <div
      data-mv={k < 0.8 || ko > 0 ? '1' : undefined}
      data-inb={inb}
      style={{
        position: 'absolute',
        left: p.x,
        top: p.y,
        transform: `translate(-50%, -50%) scale(${sc.toFixed(4)})`,
        whiteSpace: 'nowrap',
        lineHeight: 1,
        fontFamily: 'NotoSansJPv',
        fontFeatureSettings: '"palt" 1',
        fontSize: px,
        fontWeight: weight,
        color,
        letterSpacing: `${ls}em`,
        opacity: Math.min(1, (t - t0) / 0.06) * (1 - ko) * (b.o ?? 1),
      }}
    >
      {Array.from(text).map((ch, i) => (
        <span key={i} data-ch="box" style={{display: 'inline-block'}}>
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </div>
  );
};

export {C};
