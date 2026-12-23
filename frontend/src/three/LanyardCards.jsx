import { useLayoutEffect, useMemo, useRef } from 'react'
import { extend, useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from '@react-three/rapier'
import { MeshLineGeometry, MeshLineMaterial } from 'meshline'
import * as THREE from 'three'
import useCardFonts from '../hooks/useCardFonts.js'
import { CARD_H, CARD_W, drawCardFace } from '../lib/cardFace.js'
import { CARD_STEP, VISIBLE, hookPoint, slideSteps, stringWidth } from '../lib/layout.js'

extend({ MeshLineGeometry, MeshLineMaterial })

const CW = 1.25, CH = CW * (CARD_H / CARD_W)
const TEX_SCALE = 1.5 // card texture pixels per design pixel
const ROPE_TOP = 0.15 // where the lantern string starts, as a share of the stage height
const CORD = 0.05 // one of the three cord segments, same unit

function useCardTextures(award, lang) {
  const fonts = useCardFonts(award, lang)
  return useMemo(() => {
    const make = (side) => {
      const c = document.createElement('canvas'); c.width = CARD_W * TEX_SCALE; c.height = CARD_H * TEX_SCALE
      const ctx = c.getContext('2d')
      ctx.scale(TEX_SCALE, TEX_SCALE)
      drawCardFace(ctx, award, lang, side)
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
      return tex
    }
    return { front: make('front'), back: make('back') }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- painted again when the letters arrive
  }, [award, lang, fonts])
}

const DYNAMIC = 0, KINEMATIC = 2 // rapier body types
const REACH = 1.15 // how far past its cord a card can be pulled, in card widths

function Lanyard({ award, x, y, seg, index, lang, speed, held }) {
  const fixed = useRef(), j1 = useRef(), j2 = useRef(), j3 = useRef(), card = useRef(), band = useRef(), face = useRef()
  const curve = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), [])
  const flip = useRef({ target: 0, value: 0 })
  const { front, back } = useCardTextures(award, lang)
  const { size, gl, camera } = useThree()
  const pull = useRef(null) // while a card is held: { dx, dy } from the pointer to its middle, last place and speed

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], seg])
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], seg])
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], seg])
  useSphericalJoint(j3, card, [[0, 0, 0], [0, CH / 2 + 0.04, 0]])

  useFrame((state, dt) => {
    if (!card.current) return
    if (pull.current) {
      const q = pull.current, at = pointerAt(q.px, q.py)
      // The cord gives a little, then holds.
      const cx = x, cy = y, tx = at.x + q.dx - cx, ty = at.y + q.dy - cy, len = Math.hypot(tx, ty) || 1
      const rest = seg * 3 + CH / 2, k = len > rest ? (rest + REACH * CW * (1 - Math.exp(-(len - rest) / (REACH * CW)))) / len : 1
      const nx = q.x + (cx + tx * k - q.x) * Math.min(1, dt * 22), ny = q.y + (cy + ty * k - q.y) * Math.min(1, dt * 22)
      q.vx += ((nx - q.x) / Math.max(dt, 0.008) - q.vx) * 0.35; q.vy += ((ny - q.y) / Math.max(dt, 0.008) - q.vy) * 0.35
      q.x = nx; q.y = ny
      card.current.setNextKinematicTranslation({ x: nx, y: ny, z: 0.25 })
      const lean = Math.atan2(nx - x, y - ny) * 0.6 - THREE.MathUtils.clamp(q.vx * 0.05, -0.5, 0.5)
      card.current.setNextKinematicRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, lean)))
      for (const j of [j1, j2, j3]) j.current.wakeUp()
    }
    // idle sway, plus a swing that lags behind when the row slides
    const tt = state.clock.elapsedTime
    const push = THREE.MathUtils.clamp(speed.current * 0.0008, -0.004, 0.004)
    if (!pull.current) card.current.applyImpulse({ x: Math.sin(tt * 0.9 + index * 1.3) * 0.0005 - push, y: 0, z: Math.cos(tt * 0.7 + index) * 0.0003 }, true)
    curve.points[0].copy(j3.current.translation())
    curve.points[1].copy(j2.current.translation())
    curve.points[2].copy(j1.current.translation())
    curve.points[3].copy(fixed.current.translation())
    band.current?.geometry.setPoints(curve.getPoints(24))
    // keep the card facing the camera-ish, damp spin
    const av = card.current.angvel(), rot = card.current.rotation()
    if (!pull.current) card.current.setAngvel({ x: av.x, y: av.y - rot.y * 0.25, z: av.z })
    // flip animation (450 ms)
    const f = flip.current
    f.value += (f.target - f.value) * Math.min(1, dt * 9)
    if (face.current) face.current.rotation.y = f.value
  })

  // Pointer in page pixels → the plane the cards hang in.
  const pointerAt = (px, py) => {
    const r = gl.domElement.getBoundingClientRect(), h = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    return { x: camera.position.x + ((px - r.left) / r.width - 0.5) * h * (r.width / r.height), y: camera.position.y - ((py - r.top) / r.height - 0.5) * h }
  }
  // Take hold of the card: it follows the pointer on its stretching cord, and swings back when let go.
  const onPointerDown = (e) => {
    if (e.button) return
    e.stopPropagation()
    held.current = true
    const c = card.current.translation(), at = pointerAt(e.clientX, e.clientY)
    const q = { px: e.clientX, py: e.clientY, dx: c.x - at.x, dy: c.y - at.y, x: c.x, y: c.y, vx: 0, vy: 0 }
    const move = (ev) => {
      q.px = ev.clientX; q.py = ev.clientY
      if (pull.current || Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 6) return
      pull.current = q
      card.current.setBodyType(KINEMATIC, true)
      document.body.style.cursor = 'grabbing'
    }
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
      held.current = false
      document.body.style.cursor = ''
      if (!pull.current) return
      pull.current = null
      if (!card.current) return
      card.current.setBodyType(DYNAMIC, true)
      card.current.setLinvel({ x: THREE.MathUtils.clamp(q.vx, -14, 14), y: THREE.MathUtils.clamp(q.vy, -14, 14), z: 0 }, true)
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }

  // A press that travelled was a pull, not a click.
  const onClick = (e) => {
    e.stopPropagation()
    if (e.delta < 6) flip.current.target = flip.current.target ? 0 : Math.PI
  }

  return (
    <>
      <group position={[x, y, 0]}>
        <RigidBody ref={fixed} type="fixed" />
        <RigidBody ref={j1} position={[0, -seg, 0]} angularDamping={2} linearDamping={2} colliders={false}><BallCollider args={[0.05]} /></RigidBody>
        <RigidBody ref={j2} position={[0, -seg * 2, 0]} angularDamping={2} linearDamping={2} colliders={false}><BallCollider args={[0.05]} /></RigidBody>
        <RigidBody ref={j3} position={[0, -seg * 3, 0]} angularDamping={2} linearDamping={2} colliders={false}><BallCollider args={[0.05]} /></RigidBody>
        <RigidBody ref={card} position={[0, -seg * 3 - CH / 2, 0]} angularDamping={3} linearDamping={3} colliders={false}>
          <CuboidCollider args={[CW / 2, CH / 2, 0.01]} />
          <group ref={face} onClick={onClick} onPointerDown={onPointerDown} onPointerOver={() => { if (!held.current) document.body.style.cursor = 'grab' }} onPointerOut={() => { if (!held.current) document.body.style.cursor = '' }}>
            <mesh position={[0, 0, 0.006]}>
              <planeGeometry args={[CW, CH]} />
              <meshBasicMaterial map={front} toneMapped={false} transparent />
            </mesh>
            <mesh position={[0, 0, -0.006]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[CW, CH]} />
              <meshBasicMaterial map={back} toneMapped={false} transparent />
            </mesh>
            <mesh position={[0, CH / 2 + 0.03, 0]}><boxGeometry args={[0.16, 0.06, 0.03]} /><meshStandardMaterial color="#c9d1d9" metalness={0.8} roughness={0.25} /></mesh>
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial color="#7a5434" resolution={[size.width, size.height]} lineWidth={0.022} depthTest={false} />
      </mesh>
    </>
  )
}

function LanternString({ src, width, top, count }) {
  const map = useTexture(src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8 })
  const h = width * (map.image.height / map.image.width)
  return Array.from({ length: count + 1 }, (_, i) => (
    <mesh key={i} position={[(i - 1 + 0.5) * width, top - h / 2, -0.02]} renderOrder={-1}>
      <planeGeometry args={[width, h]} />
      <meshBasicMaterial map={map} toneMapped={false} transparent depthWrite={false} />
    </mesh>
  ))
}

// Award cards hanging from the lantern string, three on screen at a time.
// `progress` (ref, 0–1) slides the camera along the row; pull a card to swing it, click it to flip it.
// `held` (ref) is true while a card is in hand, so the row knows to stay put.
export default function LanyardCards({ awards, lang, progress, lanterns, held }) {
  const { size, camera } = useThree()
  const aspect = size.width / size.height
  // Stage size in world units: cards take half the height, or a quarter of the width when that is tighter.
  const H = Math.round(Math.max(CH / 0.5, CW / (0.25 * aspect)) * 50) / 50
  const W = H * aspect
  const top = H * (0.5 - ROPE_TOP)
  const seg = H * CORD
  const hooks = awards.map((_, i) => hookPoint(i, W))
  const from = hooks[0].x + (W * CARD_STEP * (Math.min(VISIBLE, awards.length) - 1)) / 2 + W * 0.02
  const travel = W * CARD_STEP * slideSteps(awards.length)
  const speed = useRef(0)

  useLayoutEffect(() => {
    camera.position.set(from + progress.current * travel, 0, H / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
    camera.updateProjectionMatrix()
  }, [camera, from, travel, H, progress])

  useFrame((_, dt) => {
    const x = from + progress.current * travel
    speed.current = (x - camera.position.x) / Math.max(dt, 0.008)
    camera.position.x = x
  })

  return (
    <>
      <ambientLight intensity={1.2} />
      <directionalLight position={[from + 3, 5, 6]} intensity={1.6} />
      {lanterns && <LanternString src={lanterns} width={stringWidth(W)} top={top} count={Math.ceil((from + travel + W) / stringWidth(W))} />}
      <Physics gravity={[0, -20, 0]} timeStep={1 / 60} interpolate>
        {awards.map((a, i) => <Lanyard key={`${a.id}-${W.toFixed(1)}-${H}`} award={a} x={hooks[i].x} y={top - hooks[i].y} seg={seg} index={i} lang={lang} speed={speed} held={held} />)}
      </Physics>
    </>
  )
}
