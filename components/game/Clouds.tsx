'use client'

import { useRef, useMemo, useEffect } from 'react'
import * as THREE from 'three'

export default function Clouds() {
  const cloudInstancedMeshRef = useRef<THREE.InstancedMesh>(null)

  // Pre-compute all cloud transformations
  const { cloudCount, cloudTransforms } = useMemo(() => {
    const cloudCount = 15
    const cloudTransforms = []

    for (let i = 0; i < cloudCount; i++) {
      const matrix = new THREE.Matrix4()
      const position = new THREE.Vector3(
        (Math.random() - 0.5) * 200,
        30 + Math.random() * 20,
        (Math.random() - 0.5) * 200
      )
      const scale = 0.8 + Math.random() * 0.6
      const scaleVec = new THREE.Vector3(scale, scale * 0.6, scale)
      matrix.compose(position, new THREE.Quaternion(), scaleVec)
      cloudTransforms.push(matrix)
    }

    return { cloudCount, cloudTransforms }
  }, [])

  // Set instance matrices on mount
  useEffect(() => {
    if (cloudInstancedMeshRef.current) {
      cloudTransforms.forEach((matrix, i) => {
        if (cloudInstancedMeshRef.current) {
          cloudInstancedMeshRef.current.setMatrixAt(i, matrix)
        }
      })
      cloudInstancedMeshRef.current.instanceMatrix.needsUpdate = true
    }
  }, [cloudTransforms])

  return (
    <group>
      {/* Instanced clouds - single draw call for all clouds */}
      <instancedMesh ref={cloudInstancedMeshRef} args={[undefined, undefined, cloudCount]}>
        <sphereGeometry args={[2, 6, 6]} />
        <meshStandardMaterial color="#ffffff" />
      </instancedMesh>
    </group>
  )
}
