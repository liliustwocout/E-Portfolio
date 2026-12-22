import { useEffect, useRef } from 'react'
import useGlCanvas, { TRIES } from '../hooks/useGlCanvas.js'
import useWebGL from '../hooks/useWebGL.js'
import useReducedMotion from '../hooks/useReducedMotion.js'
import { CUTS, cutEdge, cutSpan } from '../lib/cuts.js'
import { mistAt, mistReach, mistTint } from '../lib/mist.js'
import { paintMist } from '../lib/mistPaint.js'

const VERT = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'
const FRAG = `
precision highp float;
uniform vec2 size, at; uniform float time, seam, reach, flow, mode; uniform vec3 light, shade;
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; }
  return v;
}
void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = gl_FragCoord.xy / size.y * 2.3 + vec2(time * .05, -flow);
  vec2 warp = vec2(fbm(p + time * .04), fbm(p + 5.2 - time * .03));
  float n = smoothstep(.2, .8, fbm(p + warp * 1.5));
  float up = smoothstep(.2, .8, fbm(p + warp * 1.5 + vec2(-.12, .2)));
  vec2 q = vec2(uv.x, 1. - uv.y); float wide = size.x / size.y;
  float d = mode < .5 ? abs(q.y - seam)
    : mode < 1.5 ? abs(length((q - at) * vec2(wide, 1.)) - seam)
    : mode < 2.5 ? abs(abs(q.x - .5) * wide - seam)
    : mode < 3.5 ? abs(q.x * wide - seam)
    : abs(abs(q.y - .5) - seam);
  // Billows: the noise pushes the bank in and out, so its edge never follows a straight line.
  d = d / max(reach, .001) - (warp.x - .42) * 1.9 - (warp.y - .5) * .8;
  float a = smoothstep(0., .5, 1.45 - d * 1.3 - n * .95);
  float l = clamp(.62 + (n - up) * 1.1 - n * .28 + warp.y * .25, 0., 1.);
  l = mix(l, floor(l * 5. + .5) / 5., .3);
  gl_FragColor = vec4(mix(shade, light, l) * a, a);
}`

function createMist(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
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
  const u = Object.fromEntries(['size', 'at', 'mode', 'time', 'seam', 'reach', 'flow', 'light', 'shade'].map((k) => [k, gl.getUniformLocation(prog, k)]))
  return ({ time, mode = 0, at = [0.5, 0.5], seam, reach, flow, light, shade }) => {
    // Half resolution is plenty: mist has no sharp edges.
    const w = Math.ceil(window.innerWidth / 2), h = Math.ceil(window.innerHeight / 2)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h) }
    gl.uniform2f(u.size, w, h)
    gl.uniform1f(u.mode, mode); gl.uniform2f(u.at, at[0], at[1])
    gl.uniform1f(u.time, time); gl.uniform1f(u.seam, seam); gl.uniform1f(u.reach, reach); gl.uniform1f(u.flow, flow)
    gl.uniform3fv(u.light, light); gl.uniform3fv(u.shade, shade)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

// Without WebGL: the same mist, painted small and stretched.
function createSoftMist(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  let img = null, last = 0
  return (m) => {
    if (m.time - last < 0.024 && m.time > last) return
    last = m.time
    const h = 84, w = Math.round((h * window.innerWidth) / window.innerHeight)
    if (!img || img.width !== w) { canvas.width = w; canvas.height = h; img = ctx.createImageData(w, h) }
    paintMist(img.data, w, h, m)
    ctx.putImageData(img, 0, 0)
  }
}

// The edge to draw right now: that of the scene that is opening, or a plain seam where two scenes just follow each other.
function mistOf(ids) {
  const w = window.innerWidth, h = window.innerHeight
  const tops = []
  for (const id of ids.slice(1)) {
    const el = document.getElementById(id)
    const top = el?.getBoundingClientRect().top ?? -1
    if (!el?.classList.contains('cut')) { tops.push({ id, top }); continue }
    const open = -top / (cutSpan(el).in || h)
    if (open <= 0 || open >= 1) continue
    const edge = cutEdge(CUTS[id], open, w, h)
    return edge && { id, mode: edge.mode, at: edge.at, seam: edge.rad, reach: mistReach(open, CUTS[id].shape), flow: open * 0.9 }
  }
  const m = mistAt(tops.map((t) => t.top), h)
  return m && { id: tops[m.index].id, seam: m.y, reach: m.reach, flow: (1 - m.y) * 0.9 }
}

// Drifting mist along the edge between two scenes. Only draws while one is opening over the other.
export default function SceneMist({ ids }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const lost = useGlCanvas(ref)
  const gl = useWebGL() && lost < TRIES
  const key = `${lost}${gl}`
  useEffect(() => {
    const canvas = ref.current
    if (reduced) return
    const draw = gl ? createMist(canvas) : createSoftMist(canvas)
    if (!draw) return
    let raf = 0
    const frame = (now) => {
      const m = mistOf(ids)
      canvas.style.visibility = m ? 'visible' : 'hidden'
      raf = 0
      if (!m) return
      draw({ time: now / 1000, ...m, ...mistTint(m.id) })
      raf = requestAnimationFrame(frame)
    }
    const wake = () => { raf ||= requestAnimationFrame(frame) }
    wake()
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
    }
  }, [ids, reduced, gl, key])
  return <canvas key={key} ref={ref} className="scene-mist" aria-hidden="true" />
}
