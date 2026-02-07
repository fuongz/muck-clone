'use client'

import { useMemo } from 'react'
import { Vector3 } from 'three'
import TerrainChunk, { type VoxelType } from './TerrainChunk'

interface Voxel {
  x: number
  y: number
  z: number
  type: VoxelType
}

interface TerrainGeneratorProps {
  playerPos: Vector3
}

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

function generateVoxelChunk(
  chunkX: number,
  chunkZ: number,
  chunkSize: number = 32
): Voxel[] {
  const voxels: Voxel[] = []
  const maxHeight = 64

  for (let x = 0; x < chunkSize; x++) {
    for (let z = 0; z < chunkSize; z++) {
      const worldX = chunkX * chunkSize + x
      const worldZ = chunkZ * chunkSize + z

      // Generate height using multiple noise layers for better terrain
      const height1 = perlinNoise(worldX * 0.05, 0, worldZ * 0.05, 1) * 25
      const height2 = perlinNoise(worldX * 0.1, 0, worldZ * 0.1, 2) * 15
      const height3 = perlinNoise(worldX * 0.02, 0, worldZ * 0.02, 3) * 5
      const height = Math.floor(height1 + height2 + height3 + 15)

      // Fill voxels from bottom up
      for (let y = 0; y < Math.min(height, maxHeight); y++) {
        let type: VoxelType = 'stone'

        if (y === height - 1) {
          type = 'grass'
        } else if (y > height - 4) {
          type = 'dirt'
        } else {
          type = 'stone'
        }

        voxels.push({ x: worldX, y, z: worldZ, type })
      }

      // Add trees on grass blocks
      if (height > 15 && seededRandom(worldX + worldZ * 73) > 0.975) {
        const treeHeight = 4 + Math.floor(seededRandom(worldX * 2 + worldZ * 2) * 2)
        for (let i = 1; i <= treeHeight; i++) {
          voxels.push({ x: worldX, y: height + i - 1, z: worldZ, type: 'wood' })
        }
      }
    }
  }

  return voxels
}

export default function TerrainGenerator({ playerPos }: TerrainGeneratorProps) {
  const chunkSize = 32
  const renderDistance = 3

  const chunks = useMemo(() => {
    const chunkMap = new Map<string, Voxel[]>()

    const playerChunkX = Math.floor(playerPos.x / chunkSize)
    const playerChunkZ = Math.floor(playerPos.z / chunkSize)

    for (let cx = playerChunkX - renderDistance; cx <= playerChunkX + renderDistance; cx++) {
      for (let cz = playerChunkZ - renderDistance; cz <= playerChunkZ + renderDistance; cz++) {
        const key = `${cx},${cz}`
        if (!chunkMap.has(key)) {
          chunkMap.set(key, generateVoxelChunk(cx, cz, chunkSize))
        }
      }
    }

    return Array.from(chunkMap.entries())
  }, [Math.floor(playerPos.x / chunkSize), Math.floor(playerPos.z / chunkSize)])

  return (
    <group>
      {chunks.map(([key, voxels]) => {
        const [chunkX, chunkZ] = key.split(',').map(Number)
        return <TerrainChunk key={key} chunkX={chunkX} chunkZ={chunkZ} voxels={voxels} />
      })}
    </group>
  )
}
