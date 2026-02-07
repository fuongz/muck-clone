'use client'

import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Group, Vector3 } from 'three'
import { useGameContext } from './GameContext'
import SwordModel from './weapons/SwordModel'
import PickaxeModel from './weapons/PickaxeModel'
import AxeModel from './weapons/AxeModel'

export default function FirstPersonHand() {
  const { camera } = useThree()
  const { equippedWeapon } = useGameContext()
  const handGroupRef = useRef<Group>(null)
  const swingRef = useRef(0)
  const attackAnimRef = useRef(0)
  const isAttackingRef = useRef(false)

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (document.pointerLockElement && e.button === 0) {
        // Trigger attack animation
        isAttackingRef.current = true
        attackAnimRef.current = 0
      }
    }

    window.addEventListener('mousedown', handleMouseDown)
    return () => {
      window.removeEventListener('mousedown', handleMouseDown)
    }
  }, [])

  useFrame(() => {
    if (!handGroupRef.current) return

    // Position hand in front of camera (bottom right of screen in first person)
    let offsetX = 0.4
    let offsetY = -0.5
    let offsetZ = -0.8

    // Attack animation
    if (isAttackingRef.current) {
      attackAnimRef.current += 0.15
      const progress = Math.min(attackAnimRef.current, 1)

      // Swing from right to left
      offsetX = 0.4 - progress * 0.8
      offsetY = -0.5 + Math.sin(progress * Math.PI) * 0.3
      offsetZ = -0.8 + Math.sin(progress * Math.PI) * 0.2

      if (attackAnimRef.current >= 1) {
        isAttackingRef.current = false
        attackAnimRef.current = 0
      }
    }

    const offset = new Vector3(offsetX, offsetY, offsetZ)
    offset.applyQuaternion(camera.quaternion)
    handGroupRef.current.position.copy(camera.position).add(offset)

    // Align hand with camera
    handGroupRef.current.quaternion.copy(camera.quaternion)

    // Add attack rotation
    if (isAttackingRef.current) {
      const rotationAmount = attackAnimRef.current * Math.PI * 0.5
      handGroupRef.current.rotateZ(-rotationAmount)
    }

    // Slight bobbing animation when moving (only if not attacking)
    if (!isAttackingRef.current) {
      swingRef.current += 0.02
      const bobAmount = Math.sin(swingRef.current) * 0.02
      handGroupRef.current.position.y += bobAmount
    }
  })

  return (
    <group ref={handGroupRef}>
      {/* Hand (simple box) */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.15, 0.3, 0.15]} />
        <meshStandardMaterial color="#f4a460" /> {/* Sandy skin tone */}
      </mesh>

      {/* Weapon - switches based on equipped weapon */}
      {equippedWeapon === 'sword' && <SwordModel />}
      {equippedWeapon === 'pickaxe' && <PickaxeModel />}
      {equippedWeapon === 'axe' && <AxeModel />}
    </group>
  )
}
