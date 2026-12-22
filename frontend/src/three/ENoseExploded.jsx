import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html, OrbitControls, RoundedBox } from '@react-three/drei'
import { explodeProgress, layerY } from '../lib/explode.js'

const Mat = ({ c, r = 0.75, m = 0 }) => <meshStandardMaterial color={c} roughness={r} metalness={m} />
const Box = ({ at = [0, 0, 0], size, c, m, r }) => <mesh position={at}><boxGeometry args={size} /><Mat c={c} m={m} r={r} /></mesh>
const Label = ({ at, children }) => <Html position={at} center zIndexRange={[5, 0]} pointerEvents="none"><span className="enose-tag">{children}</span></Html>

function Board({ size, c }) {
  const [w, d] = size
  return (
    <>
      <RoundedBox args={[w, 0.06, d]} radius={0.03}><Mat c={c} /></RoundedBox>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x * (w / 2 - 0.1), 0.035, z * (d / 2 - 0.1)]}><cylinderGeometry args={[0.05, 0.05, 0.02, 16]} /><Mat c="#ffd98a" m={0.5} r={0.4} /></mesh>
      ))}
    </>
  )
}

// MQ-series style sensor: metal mesh cap on a ceramic base.
function Sensor({ x, z, c }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.2, 0.2, 0.12, 28]} /><Mat c={c} /></mesh>
      <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.16, 0.17, 0.2, 28]} /><Mat c="#c8ced6" m={0.7} r={0.35} /></mesh>
      <mesh position={[0, 0.345, 0]}><cylinderGeometry args={[0.11, 0.11, 0.015, 28]} /><Mat c="#8a939f" m={0.6} r={0.6} /></mesh>
    </group>
  )
}

// Schematic E-nose built from primitives (not a CAD copy of the device); opens as it scrolls to mid-screen.
export default function ENoseExploded({ reduced = false }) {
  const layers = useRef({})
  const value = useRef(reduced ? 1 : 0)
  const { gl, camera, size } = useThree()
  // Step back on narrow stages so the labels stay in frame.
  useLayoutEffect(() => { camera.position.setLength(5.8 * Math.max(1, 1.25 / (size.width / size.height))) }, [camera, size])
  const set = (name) => (el) => { layers.current[name] = el }

  useFrame((_, dt) => {
    const target = reduced ? 1 : explodeProgress(gl.domElement.getBoundingClientRect(), window.innerHeight)
    value.current += (target - value.current) * Math.min(1, dt * 5)
    for (const [name, el] of Object.entries(layers.current)) if (el) el.position.y = layerY(name, value.current)
  })

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 7, 5]} intensity={2} color="#fff1d8" />
      <directionalLight position={[-5, 2, -3]} intensity={0.6} color="#bfe6ff" />
      <group rotation={[0, -0.5, 0]}>
        <group ref={set('lid')}>
          <RoundedBox args={[2.5, 0.16, 1.8]} radius={0.07} position={[0, 0.42, 0]}><Mat c="#fff4dc" /></RoundedBox>
          {[-0.5, -0.25, 0, 0.25, 0.5].map((x) => <Box key={x} at={[x, 0.505, 0]} size={[0.1, 0.012, 0.9]} c="#7a5434" />)}
        </group>
        <group ref={set('sensors')}>
          <Board size={[2.1, 1.4]} c="#3f9b5b" />
          <Sensor x={-0.65} z={-0.25} c="#ff8a4c" /><Sensor x={0} z={-0.25} c="#fff4dc" />
          <Box at={[0.65, 0.14, -0.2]} size={[0.42, 0.22, 0.42]} c="#ffd98a" />
          <Box at={[0.35, 0.14, 0.42]} size={[0.3, 0.2, 0.2]} c="#fffdf6" />
          <Label at={[-1.5, 0.15, 0.6]}>ZE03-H₂S · MQ135 · MQ136 · DHT22</Label>
        </group>
        <group ref={set('esp32')}>
          <Board size={[1.5, 0.8]} c="#2b3f55" />
          <Box at={[-0.35, 0.08, 0]} size={[0.5, 0.1, 0.46]} c="#c8ced6" m={0.6} r={0.4} />
          <Box at={[0.68, 0.08, 0]} size={[0.16, 0.1, 0.24]} c="#dfe4ea" m={0.6} r={0.4} />
          <Label at={[1.35, 0.1, 0.3]}>ESP32</Label>
        </group>
        <group ref={set('pi')}>
          <Board size={[2.1, 1.4]} c="#4cb86b" />
          <Box at={[-0.2, 0.08, 0]} size={[0.42, 0.09, 0.42]} c="#5b6672" />
          {[-0.45, 0, 0.45].map((z) => <Box key={z} at={[0.92, 0.15, z]} size={[0.34, 0.24, 0.32]} c="#dfe4ea" m={0.6} r={0.4} />)}
          <Box at={[-0.2, 0.08, -0.6]} size={[1.3, 0.12, 0.1]} c="#1f2a37" />
          <Label at={[-1.45, 0.1, 0.5]}>Raspberry Pi</Label>
        </group>
        <group ref={set('base')}>
          <RoundedBox args={[2.5, 0.16, 1.8]} radius={0.07} position={[0, -0.25, 0]}><Mat c="#f1d9ae" /></RoundedBox>
          <Box at={[0, -0.08, 0.86]} size={[2.4, 0.22, 0.06]} c="#e9d3ab" /><Box at={[0, -0.08, -0.86]} size={[2.4, 0.22, 0.06]} c="#e9d3ab" />
          <Box at={[1.2, -0.08, 0]} size={[0.06, 0.22, 1.7]} c="#e9d3ab" /><Box at={[-1.2, -0.08, 0]} size={[0.06, 0.22, 1.7]} c="#e9d3ab" />
        </group>
      </group>
      <OrbitControls makeDefault enableZoom={false} enablePan={false} autoRotate={!reduced} autoRotateSpeed={0.5} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 2.4} />
    </>
  )
}
