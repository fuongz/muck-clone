'use client'

import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { Raycaster, Vector3 } from 'three'

interface CombatManagerProps {
  onEnemyHit?: (damage: number) => void
}

export default function CombatManager({ onEnemyHit }: CombatManagerProps) {
  const { camera, scene } = useThree()
  const raycasterRef = useRef(new Raycaster())
  const lastAttackTimeRef = useRef(0)
  const ATTACK_COOLDOWN = 500 // ms

  useEffect(() => {
    const handleClick = () => {
      const now = Date.now()
      if (now - lastAttackTimeRef.current < ATTACK_COOLDOWN) return

      lastAttackTimeRef.current = now

      // Cast ray from camera center
      const direction = new Vector3(0, 0, -1)
      direction.applyQuaternion(camera.quaternion)
      raycasterRef.current.set(camera.position, direction)

      // Check for intersections
      const intersects = raycasterRef.current.intersectObjects(scene.children, true)

      for (const intersection of intersects) {
        // Check if we hit an enemy (by checking if parent is our SampleEnemy group)
        let parent = intersection.object.parent
        while (parent) {
          // If we hit something that's a valid target, deal damage
          if (parent.userData?.isEnemy || intersection.object.userData?.isEnemy) {
            onEnemyHit?.(1)
            break
          }
          parent = parent.parent
        }
      }
    }

    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [camera, scene, onEnemyHit])

  return null
}
