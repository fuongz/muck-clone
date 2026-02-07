'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useRef, useState, useEffect } from 'react'
import { Vector3 } from 'three'
import * as THREE from 'three'
import MobHealthBar from './MobHealthBar'

export interface EnemyData {
  id: string
  position: Vector3
  health: number
  maxHealth: number
  speed: number
}

interface EnemyProps {
  data: EnemyData
  playerPos: Vector3
  onDamage?: (damage: number) => void
}

export default function Enemy({ data, playerPos, onDamage }: EnemyProps) {
  const meshRef = useRef<THREE.Group>(null)
  const spriteRef = useRef<THREE.Mesh>(null)
  const velocityRef = useRef(new Vector3())
  const targetRef = useRef(new Vector3())
  const { camera } = useThree()

  // Load slime texture
  const [texture, setTexture] = useState<THREE.Texture | null>(null)

  useEffect(() => {
    const loader = new THREE.TextureLoader()
    loader.load('/Slime.png', (loadedTexture) => {
      loadedTexture.magFilter = THREE.NearestFilter
      loadedTexture.minFilter = THREE.NearestFilter
      setTexture(loadedTexture)
    })
  }, [])

  // Distance to player
  const distToPlayer = data.position.distanceTo(playerPos)
  const canSeePlayer = distToPlayer < 50

  useFrame(() => {
    if (!meshRef.current) return

    // AI behavior
    if (canSeePlayer) {
      // Chase player
      targetRef.current.copy(playerPos)
      const direction = new Vector3().subVectors(targetRef.current, data.position).normalize()
      data.position.addScaledVector(direction, data.speed * 0.016)

      // Deal damage if close
      if (distToPlayer < 2) {
        onDamage?.(0.5)
      }
    } else {
      // Random wandering
      if (Math.random() < 0.01) {
        targetRef.current.set(
          data.position.x + (Math.random() - 0.5) * 20,
          data.position.y,
          data.position.z + (Math.random() - 0.5) * 20
        )
      }
      const direction = new Vector3().subVectors(targetRef.current, data.position).normalize()
      data.position.addScaledVector(direction, data.speed * 0.016 * 0.5)
    }

    // Keep above ground
    if (data.position.y < 1) {
      data.position.y = 1
    }

    // Update mesh position
    meshRef.current.position.copy(data.position)

    // Billboard effect - make sprite always face camera
    if (spriteRef.current && camera) {
      spriteRef.current.lookAt(camera.position)
    }
  })

  return (
    <group ref={meshRef} position={data.position.toArray()}>
      {/* Slime sprite */}
      {texture ? (
        <mesh ref={spriteRef} position={[0, 1, 0]} userData={{ isEnemy: true }}>
          <planeGeometry args={[2, 2]} />
          <meshBasicMaterial
            map={texture}
            transparent
            side={THREE.DoubleSide}
            alphaTest={0.5}
          />
        </mesh>
      ) : (
        // Fallback while texture loads
        <mesh position={[0, 1, 0]} userData={{ isEnemy: true }}>
          <boxGeometry args={[1, 2, 1]} />
          <meshStandardMaterial color={0x333333} />
        </mesh>
      )}

      {/* Pixelated retro health bar */}
      <MobHealthBar health={data.health} maxHealth={data.maxHealth} position={[0, 2, 0]} />
    </group>
  )
}
