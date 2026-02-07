'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export type VoxelType = 'grass' | 'stone' | 'dirt' | 'water' | 'wood'

interface Voxel {
  x: number
  y: number
  z: number
  type: VoxelType
}

interface TerrainChunkProps {
  chunkX: number
  chunkZ: number
  voxels: Voxel[]
  onVoxelClick?: (voxel: Voxel) => void
}

const voxelColors: Record<VoxelType, number> = {
  grass: 0x4caf50,
  dirt: 0x8b7355,
  stone: 0x808080,
  wood: 0x654321,
  water: 0x4db8ff,
}

function createChunkGeometry(voxels: Voxel[]) {
  const geometry = new THREE.BufferGeometry()
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  let vertexIndex = 0

  const voxelMap = new Map<string, Voxel>()
  voxels.forEach((v) => {
    voxelMap.set(`${v.x},${v.y},${v.z}`, v)
  })

  voxels.forEach((voxel) => {
    const key = `${voxel.x},${voxel.y},${voxel.z}`
    const color = new THREE.Color(voxelColors[voxel.type])

    // Check which faces are exposed
    const faces = [
      { dir: [1, 0, 0], normal: [1, 0, 0], vertices: [[0, 1, 1], [0, 0, 1], [0, 1, 0], [0, 0, 0]] }, // Right
      { dir: [-1, 0, 0], normal: [-1, 0, 0], vertices: [[1, 1, 0], [1, 0, 0], [1, 1, 1], [1, 0, 1]] }, // Left
      { dir: [0, 1, 0], normal: [0, 1, 0], vertices: [[0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 1]] }, // Top
      { dir: [0, -1, 0], normal: [0, -1, 0], vertices: [[0, 0, 1], [1, 0, 1], [0, 0, 0], [1, 0, 0]] }, // Bottom
      { dir: [0, 0, 1], normal: [0, 0, 1], vertices: [[0, 1, 0], [0, 0, 0], [1, 1, 0], [1, 0, 0]] }, // Back
      { dir: [0, 0, -1], normal: [0, 0, -1], vertices: [[1, 1, 1], [1, 0, 1], [0, 1, 1], [0, 0, 1]] }, // Front
    ]

    faces.forEach((face) => {
      const neighborKey = `${voxel.x + face.dir[0]},${voxel.y + face.dir[1]},${voxel.z + face.dir[2]}`
      if (!voxelMap.has(neighborKey)) {
        // Add face
        const faceVertices = face.vertices.map(([x, y, z]) => [
          voxel.x + x,
          voxel.y + y,
          voxel.z + z,
        ])

        faceVertices.forEach(([x, y, z]) => {
          positions.push(x as number, y as number, z as number)
          colors.push(color.r, color.g, color.b)
        })

        // Add indices
        const i = vertexIndex
        indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
        vertexIndex += 4
      }
    })
  })

  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors), 3))
  geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1))

  return geometry
}

export default function TerrainChunk({ chunkX, chunkZ, voxels }: TerrainChunkProps) {
  const meshRef = useRef<THREE.Mesh>(null)

  const geometry = useMemo(() => createChunkGeometry(voxels), [voxels])

  return (
    <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial vertexColors emissive={0x000000} />
    </mesh>
  )
}
