import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { barabasiAlbert, bfsHops, mulberry32 } from '../lib/graph.js'

const N = 120
const LEAF = new THREE.Color('#4cb86b')
const ACCENT = new THREE.Color('#ff8a4c')
const IDLE = new THREE.Color('#c9b896')

// 120-node scale-free network; a "message" spreads by BFS, one hop every 600 ms.
export default function NetworkStars({ reduced = false }) {
  const group = useRef()
  const points = useRef()
  const { positions, lines, hops, maxHop } = useMemo(() => {
    const g = barabasiAlbert(N, 2, 42)
    const rnd = mulberry32(9)
    const pos = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      const r = 1.2 + rnd() * 2.2, th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1)
      pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.7, r * Math.cos(ph)], i * 3)
    }
    const seg = new Float32Array(g.edges.length * 6)
    g.edges.forEach(([a, b], k) => { seg.set(pos.subarray(a * 3, a * 3 + 3), k * 6); seg.set(pos.subarray(b * 3, b * 3 + 3), k * 6 + 3) })
    const h = bfsHops(N, g.edges, 0)
    return { positions: pos, lines: seg, hops: h, maxHop: Math.max(...h) }
  }, [])
  const colors = useMemo(() => new Float32Array(N * 3), [])
  const wave = useRef(reduced ? maxHop : 0)

  useEffect(() => {
    if (reduced) return
    const id = setInterval(() => { wave.current = wave.current >= maxHop + 3 ? 0 : wave.current + 1 }, 600)
    return () => clearInterval(id)
  }, [reduced, maxHop])

  useFrame((_, dt) => {
    if (group.current && !reduced) group.current.rotation.y += dt * 0.08
    const c = new THREE.Color()
    for (let i = 0; i < N; i++) {
      if (hops[i] <= wave.current) c.copy(LEAF).lerp(ACCENT, maxHop ? hops[i] / maxHop : 0)
      else c.copy(IDLE)
      colors.set([c.r, c.g, c.b], i * 3)
    }
    if (points.current) points.current.geometry.attributes.color.needsUpdate = true
  })

  return (
    <group ref={group}>
      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.14} vertexColors sizeAttenuation />
      </points>
      <lineSegments>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[lines, 3]} /></bufferGeometry>
        <lineBasicMaterial color="#8a6339" transparent opacity={0.32} />
      </lineSegments>
    </group>
  )
}
