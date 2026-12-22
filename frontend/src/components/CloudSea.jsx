import { useEffect, useRef } from 'react'
import useGlCanvas from '../hooks/useGlCanvas.js'
import useInView from '../hooks/useInView.js'
import useWebGL from '../hooks/useWebGL.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { coverBox } from '../lib/clouds.js'
import MediaSlot from './MediaSlot.jsx'

const VERT = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'
// The painting itself flows: every point of cloud is dragged along, two copies half a turn apart take over from
// each other while the other one jumps back, so there is no loop to see. The mask keeps hills and horizon still.
const FRAG = `
precision highp float;
uniform sampler2D art, mask; uniform vec2 size; uniform vec4 box; uniform float time;
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec2 uv = box.xy + vec2(gl_FragCoord.x / size.x, 1. - gl_FragCoord.y / size.y) * box.zw;
  float m = texture2D(mask, uv).r;
  float near = smoothstep(.36, .95, uv.y), sky = step(uv.y, .34);
  vec2 q = uv * vec2(5., 9.);
  // Mostly sideways, winding a little; close clouds cover more ground than far ones.
  vec2 way = vec2(1., (noise(q + time * .02) - .5) * .7) * mix(mix(.011, .034, near), .003, sky) * m;
  float t = time / 13. + noise(q * .5) * .8;
  float a = fract(t), b = fract(t + .5);
  vec2 roll = (vec2(noise(q * 1.7 + time * .09), noise(q * 1.7 + 9. - time * .08)) - .5) * .009 * m * (.4 + near);
  vec3 one = texture2D(art, uv + roll - way * (a - .5)).rgb, two = texture2D(art, uv + roll - way * (b - .5)).rgb;
  gl_FragColor = vec4(mix(one, two, abs(2. * a - 1.)), 1.);
}`

const load = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src })

function start(canvas, images) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
  if (!gl) return null
  const prog = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a')
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0)
  images.forEach((im, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  })
  const u = (k) => gl.getUniformLocation(prog, k)
  gl.uniform1i(u('art'), 0); gl.uniform1i(u('mask'), 1)
  const [size, box, time] = [u('size'), u('box'), u('time')]
  let cw = 0, ch = 0
  return (now) => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (w !== cw || h !== ch) {
      cw = w; ch = h
      const b = coverBox(w, h, images[0].width / images[0].height, w <= 640 ? 0.58 : 0.62)
      // No point in more pixels than the painting has.
      const k = Math.min(window.devicePixelRatio || 1, (images[0].width * b[2]) / w)
      canvas.width = Math.round(w * k); canvas.height = Math.round(h * k)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(size, canvas.width, canvas.height); gl.uniform4f(box, ...b)
    }
    gl.uniform1f(time, now / 1000)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

// Sky, far ranges and the sea of clouds between them. The still painting stays underneath for reduced motion or no WebGL.
export default function CloudSea() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const gl = useWebGL()
  const visible = useInView(ref, { rootMargin: '0px' })
  const key = useGlCanvas(ref)
  const draw = useRef(null)
  useEffect(() => { draw.current = null }, [key])
  useEffect(() => {
    if (reduced || !visible || !gl) return
    let raf = 0, off = false
    const loop = (now) => { draw.current(now); raf = requestAnimationFrame(loop) }
    const go = async () => {
      draw.current ||= start(ref.current, await Promise.all(['sea-1920', 'sea-flow'].map((n) => load(`/media/img/G2/${n}.webp`))))
      if (off || !draw.current) return
      loop(performance.now())
      ref.current.classList.add('is-live')
    }
    go().catch(() => {})
    return () => { off = true; cancelAnimationFrame(raf) }
  }, [reduced, visible, key, gl])
  return (
    <div className="sea">
      <MediaSlot id="G2.sky" compact />
      <MediaSlot id="G2.far" compact />
      <canvas key={key} ref={ref} aria-hidden="true" />
    </div>
  )
}
