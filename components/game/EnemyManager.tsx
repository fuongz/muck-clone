'use client'

import { useFrame } from '@react-three/fiber'
import { useRef, useState, useEffect } from 'react'
import { Vector3 } from 'three'
import Enemy, { type EnemyData } from './Enemy'

interface EnemyManagerProps {
  playerPos: Vector3
  timeOfDay: number
  onPlayerDamage?: (damage: number) => void
}

export default function EnemyManager({ playerPos, timeOfDay, onPlayerDamage }: EnemyManagerProps) {
  const [enemies, setEnemies] = useState<EnemyData[]>([])
  const spawnTimerRef = useRef(0)
  const isNight = timeOfDay > 0.5

  useFrame(() => {
    if (isNight) {
      spawnTimerRef.current += 0.016

      // Spawn enemies at night
      if (spawnTimerRef.current > 2 && enemies.length < 10) {
        const angle = Math.random() * Math.PI * 2
        const distance = 30 + Math.random() * 20
        const x = playerPos.x + Math.cos(angle) * distance
        const z = playerPos.z + Math.sin(angle) * distance

        const newEnemy: EnemyData = {
          id: `${Date.now()}-${Math.random()}`,
          position: new Vector3(x, 15, z),
          health: 20,
          maxHealth: 20,
          speed: 0.05 + Math.random() * 0.05,
        }

        setEnemies((prev) => [...prev, newEnemy])
        spawnTimerRef.current = 0
      }
    } else {
      // Clear enemies during day
      if (enemies.length > 0) {
        setEnemies([])
      }
      spawnTimerRef.current = 0
    }
  })

  const handleEnemyDamage = (enemyId: string, damage: number) => {
    setEnemies((prev) =>
      prev
        .map((e) => (e.id === enemyId ? { ...e, health: Math.max(0, e.health - damage) } : e))
        .filter((e) => e.health > 0)
    )
  }

  return (
    <group>
      {enemies.map((enemy) => (
        <Enemy
          key={enemy.id}
          data={enemy}
          playerPos={playerPos}
          onDamage={(damage) => {
            handleEnemyDamage(enemy.id, damage)
            onPlayerDamage?.(damage * 0.5) // Enemies deal less damage when attacked
          }}
        />
      ))}
    </group>
  )
}
