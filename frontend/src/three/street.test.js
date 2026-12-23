import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { buildStreet, frameStreet } from './street.js'

// Stand-ins for the Blender files: one named box per part.
const scene = (...parts) => {
  const g = new THREE.Group()
  for (const [name, material] of parts) {
    const o = new THREE.Group(); o.name = name
    o.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ name: material })))
    g.add(o)
  }
  return g
}
const files = () => ({
  house: scene(['Roof', 'Wall']),
  props: scene(['Tree_A', 'Leaf'], ['Tree_B', 'Leaf'], ['Planter', 'Leaf'], ['Car', 'CarPaint'], ['Bike', 'CarPaint'], ['StreetLamp', 'LampGlow']),
  shop: scene(['Floor_Ground__tap_hoa', 'Glass'], ['Decor__tap_hoa', 'Glow_Sign']),
})
const all = (root, name) => { const out = []; root.traverse((o) => { if (o.name === name) out.push(o) }); return out }

describe('street model', () => {
  it('has the grocery, four trees, a car and two motorbikes', () => {
    const { root } = buildStreet(files())
    const count = (n) => all(root, n).length
    expect(['Floor_Ground__tap_hoa', 'Decor__tap_hoa', 'Roof', 'Tree_A', 'Tree_B', 'Car', 'Bike', 'StreetLamp'].map(count)).toEqual([1, 1, 1, 2, 2, 1, 2, 1])
  })
  it('keeps traffic and people on the base, however long it runs', () => {
    const { root, step } = buildStreet(files())
    const car = all(root, 'Car')[0].parent, from = car.position.x
    step(0.1)
    expect(car.position.x).toBeGreaterThan(from)
    for (let i = 0; i < 2000; i++) step(0.1)
    for (const o of root.children.filter((x) => !x.isLight)) expect(Math.abs(o.position.x)).toBeLessThan(9)
  })
  it('lights windows, sign and lamp at night only', () => {
    const { root, setNight } = buildStreet(files())
    const lamp = root.children.find((o) => o.isPointLight), pane = all(root, 'Floor_Ground__tap_hoa')[0].children[0].material
    setNight(0)
    expect([lamp.intensity, pane.emissiveIntensity]).toEqual([0, 0])
    setNight(1)
    expect(lamp.intensity).toBeGreaterThan(0)
    expect(pane.emissiveIntensity).toBeGreaterThan(0)
  })
  it('zooms out on a narrow screen', () => {
    expect(frameStreet(340, 340, 32).zoom).toBeLessThan(frameStreet(1000, 460, 32).zoom * 1.5)
    expect(frameStreet(340, 700, 32).zoom).toBeLessThan(frameStreet(700, 700, 32).zoom)
  })
})
