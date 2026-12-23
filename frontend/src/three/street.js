import * as THREE from 'three'

// The street model of EstateSmart's site report, rebuilt from the project's own scene and Blender files:
// a one-storey grocery (5 m wide, 12 m deep) between faint neighbours, with trees, traffic and people. Units are metres.
const FLOOR = 3.3, W = 5, D = 12, FILE_D = 15 // the house in the Blender file is 5 m x 15 m
const WALK = 2.4, ROAD = 4, NEXT_W = 4.5 // pavement, road, width of a neighbour
const FRONT = D / 2, SIDE = W / 2 + NEXT_W + 1.5, BACK = -D / 2 - 1.5, EDGE = FRONT + WALK + ROAD
const SPEED = 2.4 // traffic, metres per second

export const LOOK_Y = FLOOR * 0.42
export const RADIUS = Math.hypot(W, D, FLOOR) / 2
export const DIST = (RADIUS / Math.sin(THREE.MathUtils.degToRad(16))) * 1.22
export const HOME = new THREE.Vector3(DIST * 0.4, DIST * 0.23 + LOOK_Y, DIST * 0.88)

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const flat = (color, roughness = 0.9, more) => new THREE.MeshStandardMaterial({ color, roughness, ...more })

// Points the picture must always hold, whichever way the model is turned.
const CORNERS = [[SIDE, -0.4, 0.2, BACK, EDGE], [W / 2 + NEXT_W, 0, FLOOR + 3, -D / 2, FRONT + 0.9], [SIDE - 0.3, 0, 4.2, FRONT, FRONT + WALK]]
  .flatMap(([x, y0, y1, z0, z1]) => [-x, x].flatMap((px) => [y0, y1].flatMap((y) => [z0, z1].map((z) => new THREE.Vector3(px, y, z)))))

// Zoom and shift (px) that keep the whole model in a w x h picture at every turn.
export function frameStreet(w, h, fov) {
  const probe = new THREE.PerspectiveCamera(fov, w / h, 0.1, 500), at = new THREE.Vector3(), mid = new THREE.Vector3(0, LOOK_Y, 0)
  const r = Math.hypot(HOME.x, HOME.z)
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    probe.position.set(Math.sin(a) * r, HOME.y, Math.cos(a) * r)
    probe.lookAt(mid)
    probe.updateMatrixWorld()
    for (const p of CORNERS) {
      at.copy(p).project(probe)
      const x = (at.x * w) / 2, y = (-at.y * h) / 2
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
    }
  }
  const pad = 14
  const zoom = Math.min((w - pad * 2) / (x1 - x0), (h - pad * 2) / (y1 - y0))
  return { zoom, x: ((x0 + x1) / 2) * zoom, y: ((y0 + y1) / 2) * zoom }
}

// `house`, `props` and `shop` are the loaded Blender scenes; they are copied, never changed in shape.
export function buildStreet({ house, props, shop }) {
  const root = new THREE.Group()
  const line = new THREE.LineBasicMaterial({ color: 0x3b4148 })
  const lamp = flat(0xffffff, 0.9, { emissive: 0xffe2a8, emissiveIntensity: 0 })
  const head = flat(0xfafafa, 0.9, { emissive: 0xfff3c4, emissiveIntensity: 0 })
  const glass = new Set(), glow = new Set()

  const box = (w, h, d, x, y, z, mat, edge) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    m.position.set(x, y, z)
    m.receiveShadow = true
    if (edge) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 25), edge))
    root.add(m)
  }
  // Shadows on; lamps, car paint, windows and signs get materials the night can light up.
  const dress = (o, paint) => {
    o.traverse((m) => {
      if (!m.isMesh) return
      m.castShadow = m.receiveShadow = true
      const { name } = m.material
      if (name === 'LampGlow') m.material = lamp
      else if (name === 'Headlight') m.material = head
      else if (name === 'CarPaint' && paint) m.material = paint
      else if (name === 'Glass') { m.material.emissive = new THREE.Color(0xffc46b); m.material.depthWrite = false; glass.add(m.material) }
      else if (name.startsWith('Glow_')) { m.material.emissive = m.material.color.clone(); glow.add(m.material) }
    })
    return o
  }
  const find = (from, prefix) => { let hit; from.traverse((o) => { if (!hit && o.name.startsWith(prefix)) hit = o }); return hit }
  const copy = (from, name, paint) => { const o = find(from, name); return o ? dress(o.clone(true), paint) : new THREE.Group() }
  const put = (o, x, y, z) => { o.position.set(x, y, z); root.add(o); return o }

  // The house: grocery front, its goods, and the flat roof with its stair tower.
  const ground = put(copy(shop, 'Floor_Ground__'), 0, 0, 0), roof = put(copy(house, 'Roof'), 0, FLOOR, 0)
  ground.scale.set(1, 1, D / FILE_D); roof.scale.set(1, 1, D / FILE_D)
  const goods = put(copy(shop, 'Decor__'), 0, 0, FRONT)
  goods.rotation.set(0, 0, 0); goods.scale.set(1, 1, 1)
  for (const c of goods.children) if (c.position.z < 0) c.position.z *= D / FILE_D

  // Base, pavement, road, the two neighbours.
  const white = flat(0xffffff), ghost = flat(0xffffff, 0.95, { transparent: true, opacity: 0.15, depthWrite: false })
  const ghostLine = new THREE.LineBasicMaterial({ color: 0xb4bcc4, transparent: true, opacity: 0.45 })
  box(SIDE * 2, 0.4, EDGE - BACK, 0, -0.2, (EDGE + BACK) / 2, white)
  box(SIDE * 2, 0.12, WALK, 0, 0.06, FRONT + WALK / 2, white)
  box(SIDE * 2, 0.02, ROAD, 0, 0.01, FRONT + WALK + ROAD / 2, flat(0xe4e8ec, 1))
  for (const s of [-1, 1]) {
    box(NEXT_W, FLOOR * 0.75, D * 0.92, s * (W / 2 + NEXT_W / 2 + 0.04), FLOOR * 0.375, -D * 0.04, ghost, ghostLine)
    put(copy(props, 'Planter'), s * (W / 2 + NEXT_W / 2), 0.12, FRONT - D * 0.08 + 0.28)
  }
  const trees = [[-(W / 2 + NEXT_W * 0.55), 1.1], [W / 2 + NEXT_W * 0.5, 0.9], [-(SIDE - 1.1), 0.95], [SIDE - 1.1, 1.05]]
  trees.forEach(([x, s], i) => {
    const t = put(copy(props, i % 2 ? 'Tree_B' : 'Tree_A'), x, 0.12, FRONT + WALK * 0.55)
    t.scale.setScalar(s * 0.85); t.rotation.y = x
  })
  const lampX = W / 2 + 0.6, lampZ = FRONT + WALK - 0.3
  put(copy(props, 'StreetLamp'), lampX, 0.12, lampZ)
  const lampLight = put(new THREE.PointLight(0xffd79a, 0, 16, 1.6), lampX, 5.6, lampZ + 1.35)

  // One lane, one speed, even gaps: nothing ever drives through anything.
  const paint = (c) => flat(c, 0.5, { metalness: 0.1 })
  const traffic = [['Car', 0x2c6ab0], ['Bike', 0xe07b3c], ['Bike', 0x2e7d5b]].map(([name, c], i, all) => {
    const g = new THREE.Group()
    g.add(copy(props, name, paint(c)))
    return put(g, -SIDE + (2 * SIDE * (i + 0.5)) / all.length, 0.02, FRONT + WALK + ROAD / 2)
  })

  // People on the pavement, built from small blocks with joints at hip and shoulder.
  const part = (g, w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    m.position.set(x, y, z); m.castShadow = true
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), line))
    g.add(m)
  }
  const ball = (g, r, x, y, z, mat, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat)
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true
    g.add(m)
    return m
  }
  const limb = (g, w, len, d, x, y, z, mat) => {
    const joint = new THREE.Group()
    joint.position.set(x, y, z)
    part(joint, w, len, d, 0, -len / 2, 0, mat)
    g.add(joint)
    return joint
  }
  const skin = paint(0xf1d2b6), pants = paint(0x3b4148), fur = paint(0xc9935f), leaf = flat(0x6fae7a, 0.85)
  const person = (shirt) => {
    const g = new THREE.Group()
    const legs = [0.1, -0.1].map((z) => limb(g, 0.14, 0.82, 0.16, 0, 0.88, z, pants))
    part(g, 0.26, 0.62, 0.42, 0, 1.18, 0, shirt)
    const arms = [0.27, -0.27].map((z) => limb(g, 0.11, 0.6, 0.11, 0, 1.46, z, shirt))
    ball(g, 0.14, 0, 1.66, 0, skin)
    return { g, legs, arms }
  }
  const walker = person(paint(0x2c6ab0)), owner = person(paint(0xe07b3c))

  const dog = new THREE.Group()
  part(dog, 0.6, 0.26, 0.24, 0, 0.38, 0, fur); part(dog, 0.24, 0.22, 0.2, 0.36, 0.55, 0, fur); part(dog, 0.1, 0.1, 0.12, 0.52, 0.5, 0, fur)
  const tail = limb(dog, 0.05, 0.25, 0.05, -0.3, 0.48, 0, fur)
  tail.rotation.z = -0.9
  const paws = [[0.22, 0.09], [0.22, -0.09], [-0.22, 0.09], [-0.22, -0.09]].map(([x, z]) => limb(dog, 0.07, 0.26, 0.07, x, 0.27, z, fur))
  dog.position.set(1.1, 0, 0.35)
  owner.g.add(dog, new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.1, 0.9, 0.3), new THREE.Vector3(1.4, 0.55, 0.35)]), line))

  // "Mầm", the model's own mascot: a round white sprout with a mint scarf.
  const sprout = new THREE.Group(), body = new THREE.Group(), fluff = flat(0xffffff, 0.7)
  sprout.add(body)
  ball(body, 0.32, 0, 0.34, 0, fluff, 1, 0.92, 1)
  for (const s of [1, -1]) {
    ball(body, 0.035, 0.29, 0.4, s * 0.1, flat(0x1d232a, 0.4))
    ball(body, 0.05, 0.25, 0.32, s * 0.19, flat(0xf5a3b5, 0.8), 0.4, 0.7, 1)
    ball(body, 0.07, s > 0 ? 0.07 : -0.03, 0.8, s * 0.05, leaf, 1.4, 0.35, 0.8)
  }
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 24), paint(0x7fd1b9))
  scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.2
  body.add(scarf)
  part(body, 0.03, 0.16, 0.03, 0.02, 0.7, 0, flat(0x9a7b5f))
  const feet = [0.1, -0.1].map((z) => ball(sprout, 0.08, 0.05, 0.05, z, fluff, 1.3, 0.6, 1))

  const strollers = [
    { g: walker.g, dir: -1, speed: 0.95, x: SIDE * 0.4, z: 1.85, step(t) {
      const a = Math.sin(t * 5.4) * 0.5
      walker.legs[0].rotation.z = a; walker.legs[1].rotation.z = -a
      walker.arms[0].rotation.z = -a * 0.8; walker.arms[1].rotation.z = a * 0.8
    } },
    { g: owner.g, dir: 1, speed: 0.8, x: -SIDE * 0.5, z: 1.15, step(t) {
      const a = Math.sin(t * 4.6) * 0.45, b = Math.sin(t * 10) * 0.6
      owner.legs[0].rotation.z = a; owner.legs[1].rotation.z = -a
      owner.arms[1].rotation.z = a * 0.7; owner.arms[0].rotation.z = 0.5
      paws.forEach((p, i) => { p.rotation.z = i === 0 || i === 3 ? b : -b })
      tail.rotation.x = Math.sin(t * 11) * 0.6
    } },
    { g: sprout, dir: 1, speed: 0.55, x: SIDE * 0.1, z: 2.15, step(t) {
      body.position.y = Math.abs(Math.sin(t * 6)) * 0.08
      feet.forEach((f, i) => { f.position.x = 0.05 + (i ? -1 : 1) * Math.sin(t * 6) * 0.07 })
    } },
  ]
  for (const s of strollers) { put(s.g, s.x, 0.12, FRONT + s.z); s.g.rotation.y = s.dir > 0 ? 0 : Math.PI }

  // Sun and sky, sliding between day and night.
  const sky = put(new THREE.HemisphereLight(0xffffff, 0xdfe6ee, 2.2), 0, 1, 0), sun = put(new THREE.DirectionalLight(0xffffff, 1.6), EDGE * 1.2, EDGE * 2, EDGE * 1.5)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -EDGE * 1.5, right: EDGE * 1.5, top: EDGE * 1.5, bottom: -EDGE * 1.5, far: EDGE * 8 })
  const mix = (light, day, night, t) => light.set(day).lerp(new THREE.Color(night), t)

  let time = 0
  return {
    root,
    setNight(t) {
      mix(sky.color, 0xffffff, 0x51618a, t); mix(sky.groundColor, 0xdfe6ee, 0x141c2b, t); mix(sun.color, 0xffffff, 0x9fb5ff, t)
      sky.intensity = 2.2 - 1.5 * t
      sun.intensity = 1.6 - 1.3 * t
      for (const m of glass) m.emissiveIntensity = 1.1 * t
      for (const m of glow) m.emissiveIntensity = 0.35 + 1.4 * t
      lamp.emissiveIntensity = 2 * t
      head.emissiveIntensity = 2.5 * t
      lampLight.intensity = 40 * t
    },
    // Everyone shrinks away at the edge of the base and grows back at the other end.
    step(dt) {
      time += dt
      for (const g of traffic) {
        g.position.x += SPEED * dt
        if (g.position.x > SIDE) g.position.x -= 2 * SIDE
        g.scale.setScalar(clamp01((SIDE - Math.abs(g.position.x)) / 2.5))
      }
      for (const { g, dir, speed, step } of strollers) {
        g.position.x += dir * speed * dt
        if (Math.abs(g.position.x) > SIDE && g.position.x * dir > 0) g.position.x = -dir * SIDE
        step(time)
        g.scale.setScalar(clamp01((SIDE - Math.abs(g.position.x) - 1) / 1.5))
      }
    },
  }
}
