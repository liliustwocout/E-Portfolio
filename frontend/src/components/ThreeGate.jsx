import { Suspense, lazy, useRef } from 'react'
import useInView from '../hooks/useInView.js'
import useWebGL from '../hooks/useWebGL.js'
import MediaSlot from './MediaSlot.jsx'

const Canvas = lazy(() => import('@react-three/fiber').then((m) => ({ default: m.Canvas })))

// Mounts a WebGL canvas only while near the viewport; static fallback without WebGL.
export default function ThreeGate({ fallbackSlot, children, className = '', camera, dpr = [1, 2], style, ...canvas }) {
  const wrap = useRef(null)
  const near = useInView(wrap, { rootMargin: '50% 0px' })
  const gl = useWebGL()
  if (!gl) {
    return <div className={`three-gate ${className}`} style={style}><MediaSlot id={fallbackSlot} /></div>
  }
  return (
    <div ref={wrap} className={`three-gate ${className}`} style={style}>
      {near && (
        <Suspense fallback={<MediaSlot id={fallbackSlot} compact />}>
          <Canvas camera={camera} dpr={dpr} gl={{ antialias: true, alpha: true }} {...canvas}>
            {children}
          </Canvas>
        </Suspense>
      )}
    </div>
  )
}
