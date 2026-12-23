import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { HOME, LOOK_Y, buildStreet, frameStreet } from './street.js'

const REST = 7, SWING = 4.5 // seconds the view stays, then glides
const TURNS = [0, -0.85, 0.5] // views around the house, radians from the first one
const ease = (t) => t * t * (3 - 2 * t)

// EstateSmart's street model. Drag to turn it; left alone it glides between three views. `home` changes to go back to the first.
export default function HouseModel({ reduced = false, night = false, home = 0 }) {
  const house = useGLTF('/media/models/nha-ong.glb').scene
  const props = useGLTF('/media/models/props.glb').scene
  const shop = useGLTF('/media/models/shops/tap_hoa.glb').scene
  const street = useMemo(() => buildStreet({ house, props, shop }), [house, props, shop])
  const { camera, size, gl } = useThree()
  const dark = useRef(night ? 1 : 0)
  const view = useRef({ at: 0, idle: 0, held: false, from: null, t: 0 })

  useLayoutEffect(() => {
    const f = frameStreet(size.width, size.height, camera.fov)
    camera.zoom = f.zoom
    camera.setViewOffset(size.width, size.height, f.x, f.y, size.width, size.height)
  }, [camera, size])
  // A finger sliding up or down scrolls the page; sideways turns the model.
  useEffect(() => { gl.domElement.style.touchAction = 'pan-y' }, [gl])

  const glide = (at) => Object.assign(view.current, { at, idle: 0, t: 0, from: Math.atan2(camera.position.x, camera.position.z), fromY: camera.position.y })
  useEffect(() => { if (home) glide(0) }, [home]) // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1), v = view.current
    dark.current += ((night ? 1 : 0) - dark.current) * (reduced ? 1 : 1 - Math.exp(-dt * 3))
    street.setNight(dark.current)
    street.step(reduced ? 0 : dt)
    if (v.held) return
    if (v.from === null) {
      v.idle += dt
      if (!reduced && v.idle > REST) glide((v.at + 1) % TURNS.length)
      return
    }
    v.t = reduced ? 1 : Math.min(1, v.t + dt / SWING)
    const to = Math.atan2(HOME.x, HOME.z) + TURNS[v.at], e = ease(v.t), r = Math.hypot(HOME.x, HOME.z)
    const a = v.from + Math.atan2(Math.sin(to - v.from), Math.cos(to - v.from)) * e
    camera.position.set(Math.sin(a) * r, v.fromY + (HOME.y - v.fromY) * e, Math.cos(a) * r)
    if (v.t === 1) v.from = null
  })

  return (
    <>
      <primitive object={street.root} />
      <OrbitControls target={[0, LOOK_Y, 0]} enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2 - 0.05}
        onStart={() => Object.assign(view.current, { held: true, from: null })} onEnd={() => Object.assign(view.current, { held: false, idle: 0 })} />
    </>
  )
}
