export function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Preferential attachment: start from m connected nodes, each new node links to m distinct existing nodes.
export function barabasiAlbert(n, m, seed = 1) {
  const rnd = mulberry32(seed)
  const edges = []
  const pool = [] // node repeated once per degree
  for (let i = 1; i < m; i++) { edges.push([i - 1, i]); pool.push(i - 1, i) }
  for (let v = m; v < n; v++) {
    const targets = new Set()
    while (targets.size < m) targets.add(pool.length ? pool[Math.floor(rnd() * pool.length)] : Math.floor(rnd() * v))
    for (const u of targets) { edges.push([v, u]); pool.push(v, u) }
  }
  return { n, edges }
}

export function bfsHops(n, edges, source) {
  const adj = Array.from({ length: n }, () => [])
  for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a) }
  const hops = new Array(n).fill(-1)
  hops[source] = 0
  const q = [source]
  while (q.length) {
    const v = q.shift()
    for (const u of adj[v]) if (hops[u] < 0) { hops[u] = hops[v] + 1; q.push(u) }
  }
  return hops
}
