'use client'

// Simplex-like noise using seeded random
function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function smoothstep(t: number) {
  return t * t * (3 - 2 * t)
}

function interpolate(a: number, b: number, t: number) {
  return a + (b - a) * smoothstep(t)
}

function perlinNoise(x: number, y: number, z: number, seed: number = 42): number {
  const xi = Math.floor(x) & 255
  const yi = Math.floor(y) & 255
  const zi = Math.floor(z) & 255

  const xf = x - Math.floor(x)
  const yf = y - Math.floor(y)
  const zf = z - Math.floor(z)

  const u = smoothstep(xf)
  const v = smoothstep(yf)
  const w = smoothstep(zf)

  const r000 = seededRandom(xi + yi * 73 + zi * 5381 + seed)
  const r100 = seededRandom(xi + 1 + yi * 73 + zi * 5381 + seed)
  const r010 = seededRandom(xi + (yi + 1) * 73 + zi * 5381 + seed)
  const r110 = seededRandom(xi + 1 + (yi + 1) * 73 + zi * 5381 + seed)
  const r001 = seededRandom(xi + yi * 73 + (zi + 1) * 5381 + seed)
  const r101 = seededRandom(xi + 1 + yi * 73 + (zi + 1) * 5381 + seed)
  const r011 = seededRandom(xi + (yi + 1) * 73 + (zi + 1) * 5381 + seed)
  const r111 = seededRandom(xi + 1 + (yi + 1) * 73 + (zi + 1) * 5381 + seed)

  const r00 = interpolate(r000, r100, u)
  const r10 = interpolate(r010, r110, u)
  const r01 = interpolate(r001, r101, u)
  const r11 = interpolate(r011, r111, u)

  const r0 = interpolate(r00, r10, v)
  const r1 = interpolate(r01, r11, v)

  return interpolate(r0, r1, w)
}

export function getTerrainHeight(worldX: number, worldZ: number): number {
  // Generate height using the same formula as the terrain generator
  const height1 = perlinNoise(worldX * 0.05, 0, worldZ * 0.05, 1) * 25
  const height2 = perlinNoise(worldX * 0.1, 0, worldZ * 0.1, 2) * 15
  const height3 = perlinNoise(worldX * 0.02, 0, worldZ * 0.02, 3) * 5
  return Math.floor(height1 + height2 + height3 + 15)
}
