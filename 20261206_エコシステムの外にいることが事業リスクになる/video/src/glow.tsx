// 発光する網の部品（three.js）。点・線・線を流れる光の粒・衝撃の輪・奥行きの塵。
// すべてフレーム時刻から決まる値を props で受け取り、前フレームの状態を持たない。
// 夜の面では加算合成で光らせ、紙の面では通常合成の淡い暈にする（mode）。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {applyCam, type CamS, type V3} from './cam';
import {H, W, clamp, hash} from './kit';

export type Mode = 'add' | 'normal';

let _tex: THREE.Texture | null = null;
// 中心が明るく、外へなだらかに落ちる暈のテクスチャ（一度だけ作る）
export function glowTex() {
  if (_tex) return _tex;
  const n = 256;
  const cv = document.createElement('canvas');
  cv.width = n;
  cv.height = n;
  const g = cv.getContext('2d')!;
  const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.12, 'rgba(255,255,255,0.85)');
  gr.addColorStop(0.32, 'rgba(255,255,255,0.32)');
  gr.addColorStop(0.62, 'rgba(255,255,255,0.08)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, n, n);
  _tex = new THREE.CanvasTexture(cv);
  _tex.colorSpace = THREE.SRGBColorSpace;
  return _tex;
}

const blend = (m: Mode) => (m === 'add' ? THREE.AdditiveBlending : THREE.NormalBlending);

// 暈（板ポリのスプライト）
export const Halo: React.FC<{p: V3; size: number; color: string; o?: number; mode?: Mode}> = ({p, size, color, o = 1, mode = 'add'}) => {
  if (o <= 0.004 || size <= 0.001) return null;
  return (
    <sprite position={p} scale={[size, size, 1]}>
      <spriteMaterial map={glowTex()} color={color} transparent opacity={o} blending={blend(mode)} depthWrite={false} depthTest={mode !== 'add'} />
    </sprite>
  );
};

// 点: 芯の球 + 暈
export const Node: React.FC<{p: V3; r: number; color: string; core?: string; o?: number; glow?: number; mode?: Mode; halo?: string}> = ({p, r, color, core, o = 1, glow = 1, mode = 'add', halo}) => {
  if (o <= 0.004 || r <= 0.0005) return null;
  return (
    <group>
      <mesh position={p}>
        <sphereGeometry args={[r, 32, 20]} />
        <meshBasicMaterial color={core ?? color} transparent={o < 1} opacity={o} />
      </mesh>
      {glow > 0 ? <Halo p={p} size={r * 9 * glow} color={halo ?? color} o={o * (mode === 'add' ? 0.9 : 0.35)} mode={mode} /> : null}
    </group>
  );
};

const UP = new THREE.Vector3(0, 1, 0);
// 線: a から b へ、k（0..1）の位置まで伸びる。芯の円柱 + 太い暈の円柱
export const Beam: React.FC<{a: V3; b: V3; k?: number; w: number; color: string; core?: string; o?: number; glow?: number; mode?: Mode}> = ({a, b, k = 1, w, color, core, o = 1, glow = 1, mode = 'add'}) => {
  const kk = clamp(k);
  if (kk <= 0.002 || o <= 0.004) return null;
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const E = A.clone().lerp(B, kk);
  const d = E.clone().sub(A);
  const len = d.length();
  if (len < 1e-4) return null;
  const mid = A.clone().add(E).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  return (
    <group position={mid} quaternion={q}>
      <mesh>
        <cylinderGeometry args={[w, w, len, 10, 1, true]} />
        <meshBasicMaterial color={core ?? color} transparent={o < 1} opacity={o} />
      </mesh>
      {glow > 0 ? (
        <>
          <mesh>
            <cylinderGeometry args={[w * 3.2, w * 3.2, len, 12, 1, true]} />
            <meshBasicMaterial color={color} transparent opacity={o * 0.28 * glow} blending={blend(mode)} depthWrite={false} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[w * 7, w * 7, len, 12, 1, true]} />
            <meshBasicMaterial color={color} transparent opacity={o * 0.1 * glow} blending={blend(mode)} depthWrite={false} />
          </mesh>
        </>
      ) : null}
    </group>
  );
};

// 線を流れる光の粒: 時刻 t から位置が決まる（周期 period 秒で a→b）
export const Pulses: React.FC<{a: V3; b: V3; t: number; n?: number; period?: number; size: number; color: string; o?: number; seed?: number; mode?: Mode; reverse?: boolean}> = ({
  a, b, t, n = 3, period = 1.2, size, color, o = 1, seed = 0, mode = 'add', reverse,
}) => {
  if (o <= 0.004) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    let u = ((t / period + i / n + hash(seed * 13 + i) * 0.2) % 1 + 1) % 1;
    if (reverse) u = 1 - u;
    const fade = Math.sin(Math.PI * u);
    const p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    out.push(<Halo key={i} p={p} size={size * (0.7 + 0.5 * fade)} color={color} o={o * fade} mode={mode} />);
  }
  return <>{out}</>;
};

// 衝撃の輪: t0 から広がって消える（水平の輪。rx で傾ける）
export const Shock: React.FC<{p: V3; t: number; t0: number; r0?: number; r1: number; dur?: number; color: string; w?: number; rx?: number; mode?: Mode; o?: number}> = ({
  p, t, t0, r0 = 0.2, r1, dur = 0.9, color, w = 0.05, rx = -90, mode = 'add', o = 1,
}) => {
  const k = (t - t0) / dur;
  if (k <= 0 || k >= 1) return null;
  const e = 1 - Math.pow(1 - k, 3);
  const r = r0 + (r1 - r0) * e;
  const op = (1 - k) * (1 - k) * o;
  return (
    <mesh position={p} rotation={[(rx * Math.PI) / 180, 0, 0]}>
      <ringGeometry args={[Math.max(0.001, r - w * (1 + 2 * (1 - k))), r, 128]} />
      <meshBasicMaterial color={color} transparent opacity={op} blending={blend(mode)} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

// 奥行きの塵（固定の位置。カメラが動くと視差で流れる）
export const Dust: React.FC<{n?: number; spread?: V3; center?: V3; size?: number; color?: string; o?: number; seed?: number; mode?: Mode}> = ({
  n = 900, spread = [60, 30, 60], center = [0, 0, 0], size = 0.12, color = '#9fc8ff', o = 0.7, seed = 1, mode = 'add',
}) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = center[0] + (hash(i * 3.17 + seed) - 0.5) * spread[0];
      pos[i * 3 + 1] = center[1] + (hash(i * 7.31 + seed * 2) - 0.5) * spread[1];
      pos[i * 3 + 2] = center[2] + (hash(i * 1.93 + seed * 3) - 0.5) * spread[2];
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [n, seed, spread[0], spread[1], spread[2], center[0], center[1], center[2]]);
  if (o <= 0.004) return null;
  return (
    <points geometry={geo}>
      <pointsMaterial map={glowTex()} color={color} size={size} sizeAttenuation transparent opacity={o} blending={blend(mode)} depthWrite={false} />
    </points>
  );
};

// 点の群れ（大きな網の塊）: 中心のまわりの球殻に n 個。時刻で自転
export function cluster(seed: number, n: number, R: number, flat = 0.55): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const u = hash(seed + i * 1.37);
    const v = hash(seed * 2 + i * 2.71);
    const rr = R * Math.cbrt(0.15 + 0.85 * hash(seed * 3 + i * 0.91));
    const th = 2 * Math.PI * u;
    const ph = Math.acos(2 * v - 1);
    out.push([rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph) * flat, rr * Math.sin(ph) * Math.sin(th)]);
  }
  return out;
}
export const rotY = (p: V3, a: number): V3 => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const CamSync: React.FC<{cam: CamS}> = ({cam}) => {
  const {camera} = useThree();
  applyCam(camera as THREE.PerspectiveCamera, cam);
  return null;
};

// 発光の舞台（影なし・透明の地。地の色は DOM の面が受け持つ）
export const GlowStage: React.FC<{cam: CamS; fog?: [string, number, number]; style?: React.CSSProperties; children?: React.ReactNode}> = ({cam, fog, style, children}) => (
  <ThreeCanvas
    width={W}
    height={H}
    flat
    linear={false}
    gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}}
    camera={{fov: 34, near: 0.1, far: 500, position: [0, 3, 16]}}
    style={{position: 'absolute', left: 0, top: 0, ...style}}
  >
    <CamSync cam={cam} />
    {fog ? <fog attach="fog" args={fog} /> : null}
    <ambientLight intensity={0.9} />
    <directionalLight position={[cam.t[0] - 6, 12, cam.t[2] + 9]} intensity={1.6} />
    {children}
  </ThreeCanvas>
);

// 大きな網の塊: n 個の点（光の粒）と、近い点どうしを結ぶ細い線。reveal（0..1）で点が順に灯る
export const Cloud: React.FC<{center: V3; R: number; n: number; seed: number; spin: number; reveal?: number; color: string; size?: number; linkO?: number; o?: number; flat?: number}> = ({
  center, R, n, seed, spin, reveal = 1, color, size = 0.5, linkO = 0.35, o = 1, flat = 0.55,
}) => {
  const base = useMemo(() => cluster(seed, n, R, flat), [seed, n, R, flat]);
  // 結ぶ相手は固定（近い順の 2 点）
  const links = useMemo(() => {
    const out: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const d = base.map((q, j) => [j, (q[0] - base[i][0]) ** 2 + (q[1] - base[i][1]) ** 2 + (q[2] - base[i][2]) ** 2] as [number, number]).filter(([j]) => j > i).sort((a, b) => a[1] - b[1]);
      for (const [j] of d.slice(0, 2)) out.push([i, j]);
    }
    return out;
  }, [base, n]);
  const shown = Math.floor(clamp(reveal) * n);
  const pts = base.map((q) => add3(rotY(q, spin), center));
  const pGeo = useMemo(() => new THREE.BufferGeometry(), []);
  const lGeo = useMemo(() => new THREE.BufferGeometry(), []);
  const pp = new Float32Array(Math.max(1, shown) * 3);
  for (let i = 0; i < shown; i++) pp.set(pts[i], i * 3);
  pGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  pGeo.setDrawRange(0, shown);
  const ls = links.filter(([a, b]) => a < shown && b < shown);
  const lp = new Float32Array(Math.max(1, ls.length) * 6);
  ls.forEach(([a, b], k) => {
    lp.set(pts[a], k * 6);
    lp.set(pts[b], k * 6 + 3);
  });
  lGeo.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  lGeo.setDrawRange(0, ls.length * 2);
  if (o <= 0.004 || shown === 0) return null;
  return (
    <group>
      <lineSegments geometry={lGeo}>
        <lineBasicMaterial color={color} transparent opacity={linkO * o} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <points geometry={pGeo}>
        <pointsMaterial map={glowTex()} color={color} size={size} sizeAttenuation transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>
    </group>
  );
};
