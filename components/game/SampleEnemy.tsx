'use client'

import { useRef, useState, useEffect, forwardRef, useImperativeHandle, useCallback } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import * as THREE from 'three'
import MobHealthBar from './MobHealthBar'

interface SampleEnemyProps {
  onDamage?: (damage: number) => void
  playerPosition: Vector3
}

const SampleEnemy = forwardRef<any, SampleEnemyProps>(({ onDamage, playerPosition }, ref) => {
  const groupRef = useRef<any>(null)
  const spriteRef = useRef<any>(null)
  const [health, setHealth] = useState(100)
  const [lastHitTime, setLastHitTime] = useState(0)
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

  // Handle damage
  const takeDamage = useCallback((damage: number) => {
    const now = Date.now()
    // Prevent damage spam (cooldown between hits)
    if (now - lastHitTime < 500) return

    setLastHitTime(now)
    const newHealth = Math.max(0, health - damage)
    setHealth(newHealth)
    onDamage?.(damage)

    // Knockback effect
    if (groupRef.current) {
      groupRef.current.position.z -= 0.5
    }
  }, [health, lastHitTime, onDamage])

  // Expose takeDamage function via ref
  useImperativeHandle(ref, () => groupRef.current)

  // Store takeDamage in userData for raycasting
  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.userData.takeDamage = takeDamage
    }
  }, [takeDamage])

  // Handle clicks on enemy (fallback for non-pointer-lock mode)
  const handlePointerDown = () => {
    takeDamage(10) // Sword damage = 10
  }

  useFrame(() => {
    // Follow player AI
    if (groupRef.current && playerPosition) {
      const enemyPos = new Vector3(
        groupRef.current.position.x,
        groupRef.current.position.y,
        groupRef.current.position.z
      )

      // Calculate direction to player
      const direction = new Vector3()
      direction.subVectors(playerPosition, enemyPos)
      direction.y = 0 // Keep movement on horizontal plane

      const distance = direction.length()

      // Only move if player is farther than 2 units (attack range)
      if (distance > 2) {
        direction.normalize()

        // Move towards player
        const moveSpeed = 0.03
        groupRef.current.position.x += direction.x * moveSpeed
        groupRef.current.position.z += direction.z * moveSpeed

        // Make enemy face the player
        const angle = Math.atan2(direction.x, direction.z)
        groupRef.current.rotation.y = angle
      }
    }

    // Billboard effect - make sprite always face camera
    if (spriteRef.current && camera) {
      spriteRef.current.lookAt(camera.position)
    }
  })

  if (health <= 0) {
    return null // Enemy is dead
  }

  return (
    <group ref={groupRef} position={[0, 1, -5]}>
      {/* Slime sprite */}
      {texture ? (
        <mesh ref={spriteRef} onPointerDown={handlePointerDown} userData={{ isEnemy: true }}>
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
        <mesh onPointerDown={handlePointerDown} userData={{ isEnemy: true }}>
          <boxGeometry args={[1, 2, 1]} />
          <meshStandardMaterial color="#ff6b6b" />
        </mesh>
      )}

      {/* Pixelated retro health bar */}
      <MobHealthBar health={health} maxHealth={100} position={[0, 1.5, 0]} />
    </group>
  )
})

SampleEnemy.displayName = 'SampleEnemy'

export default SampleEnemy
