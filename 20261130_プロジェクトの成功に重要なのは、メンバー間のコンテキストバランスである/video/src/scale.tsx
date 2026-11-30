// 天秤（three.js）。竿は支点のまわりに回り、皿は鎖で吊られて常に水平。積み木は上から皿へ落ちて止まる。
// 傾きは「重い側が下がる」向きだけをとり、着地のあと減衰しながら落ち着く。すべてフレーム時刻から決まる。
import React from 'react';
import * as THREE from 'three';
import {C} from './kit';

const BRASS = '#B08A3E';
const DEG = Math.PI / 180;

export const SCALE = {post: 3.0, arm: 1.75, chain: 1.55, panR: 0.72, block: 0.52};

// 減衰しながら目標角へ（度）。t0 で from から to へ動き出す
export function settle(t: number, t0: number, from: number, to: number, k = 2.6, w = 7.5) {
  if (t <= t0) return from;
  const u = t - t0;
  return to + (from - to) * Math.exp(-k * u) * Math.cos(w * u * 0.55);
}

// 積み木が上から落ちてきて、皿に当たって止まる高さ（皿の上面からの高さ）
export function drop(t: number, tLand: number, h0 = 2.4) {
  if (t >= tLand) return 0;
  const fall = 0.55;
  const k = Math.max(0, (tLand - t) / fall);
  return h0 * Math.min(1, k * k);
}

const Rod: React.FC<{a: THREE.Vector3; b: THREE.Vector3; r: number; color: string}> = ({a, b, r, color}) => {
  const d = new THREE.Vector3().subVectors(b, a);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const m = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
  return (
    <mesh position={m} quaternion={q} castShadow>
      <cylinderGeometry args={[r, r, len, 8]} />
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.55} />
    </mesh>
  );
};

export type ScaleBlock = {side: -1 | 1; lift: number; color?: string; o?: number};

// x: 台座の中心。angle: 度（正で右が下がる）
export const ScaleModel: React.FC<{x: number; z?: number; angle: number; blocks: ScaleBlock[]}> = ({x, z = 0, angle, blocks}) => {
  const {post, arm, chain, panR, block} = SCALE;
  const piv = new THREE.Vector3(x, post, z);
  const a = -angle * DEG;
  const end = (s: number) => new THREE.Vector3(x + s * arm * Math.cos(a), post + s * arm * Math.sin(a), z);
  const pans = [-1, 1].map((s) => {
    const e = end(s);
    return {s, e, c: new THREE.Vector3(e.x, e.y - chain, z)};
  });
  return (
    <group>
      {/* 台座と柱 */}
      <mesh position={[x, 0.07, z]} castShadow receiveShadow>
        <cylinderGeometry args={[0.85, 0.95, 0.14, 40]} />
        <meshStandardMaterial color={BRASS} roughness={0.35} metalness={0.55} />
      </mesh>
      <Rod a={new THREE.Vector3(x, 0.1, z)} b={new THREE.Vector3(x, post + 0.35, z)} r={0.055} color={BRASS} />
      <mesh position={[x, post + 0.42, z]} castShadow>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshStandardMaterial color={BRASS} roughness={0.35} metalness={0.55} />
      </mesh>
      {/* 竿 */}
      <mesh position={piv} rotation={[0, 0, a]} castShadow>
        <boxGeometry args={[arm * 2 + 0.1, 0.07, 0.1]} />
        <meshStandardMaterial color={BRASS} roughness={0.35} metalness={0.55} />
      </mesh>
      <mesh position={piv} castShadow>
        <sphereGeometry args={[0.1, 16, 12]} />
        <meshStandardMaterial color={BRASS} roughness={0.35} metalness={0.55} />
      </mesh>
      {/* 鎖（3 本）と皿 */}
      {pans.map(({s, e, c}) => (
        <group key={s}>
          {[0, 1, 2].map((i) => {
            const th = (i / 3) * Math.PI * 2 + 0.4;
            const rim = new THREE.Vector3(c.x + Math.cos(th) * panR * 0.92, c.y + 0.04, c.z + Math.sin(th) * panR * 0.92);
            return <Rod key={i} a={e} b={rim} r={0.012} color="#8A6A2C" />;
          })}
          <mesh position={c} castShadow receiveShadow>
            <cylinderGeometry args={[panR, panR * 0.82, 0.08, 40]} />
            <meshStandardMaterial color={BRASS} roughness={0.32} metalness={0.6} />
          </mesh>
        </group>
      ))}
      {/* 積み木 */}
      {blocks.map((b, i) => {
        const p = pans.find((q) => q.s === b.side)!;
        if ((b.o ?? 1) <= 0.01) return null;
        return (
          <mesh key={i} position={[p.c.x, p.c.y + 0.04 + block / 2 + b.lift, z]} castShadow receiveShadow>
            <boxGeometry args={[block, block, block]} />
            <meshStandardMaterial color={b.color ?? C.amber} roughness={0.55} transparent={(b.o ?? 1) < 1} opacity={b.o ?? 1} />
          </mesh>
        );
      })}
    </group>
  );
};
