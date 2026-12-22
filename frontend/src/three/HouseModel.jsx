import { Suspense } from 'react'
import { Bounds, Center, OrbitControls, useGLTF } from '@react-three/drei'

function Models() {
  const house = useGLTF('/media/models/nha-ong.glb')
  const props = useGLTF('/media/models/props.glb')
  return (
    <Center>
      <primitive object={house.scene} />
      <primitive object={props.scene} />
    </Center>
  )
}

// EstateSmart tube house: rotate around Y only, slow auto-spin.
export default function HouseModel({ reduced = false }) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 8, 5]} intensity={1.4} />
      <Suspense fallback={null}><Bounds fit clip observe margin={0.8}><Models /></Bounds></Suspense>
      <OrbitControls makeDefault enableZoom={false} enablePan={false} autoRotate={!reduced} autoRotateSpeed={0.6}
        minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 3} />
    </>
  )
}
