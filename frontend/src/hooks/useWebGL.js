import { useEffect, useState } from 'react'
import { hasWebGL } from '../lib/webgl.js'

// Whether WebGL can be used now. While it cannot, asks again now and then.
export default function useWebGL() {
  const [on, setOn] = useState(() => hasWebGL())
  useEffect(() => {
    if (on) return
    const id = setInterval(() => { if (hasWebGL()) setOn(true) }, 8000)
    return () => clearInterval(id)
  }, [on])
  return on
}
