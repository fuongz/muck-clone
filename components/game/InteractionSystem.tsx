'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useGameContext } from './GameContext'

interface InteractionSystemProps {
  terrainGroup?: THREE.Group
}

export default function InteractionSystem({ terrainGroup }: InteractionSystemProps) {
  const { camera } = useThree()
  const { addItem } = useGameContext()
  const raycaster = useRef(new THREE.Raycaster())
  const [targetBlock, setTargetBlock] = useState<THREE.Mesh | null>(null)
  const miningProgress = useRef(0)
  const isMining = useRef(false)

  useEffect(() => {
    const handleMouseDown = () => {
      isMining.current = true
      miningProgress.current = 0
    }

    const handleMouseUp = () => {
      isMining.current = false
      miningProgress.current = 0
    }

    window.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  useFrame(() => {
    // Raycast from camera
    const direction = new THREE.Vector3(0, 0, -1)
    direction.applyQuaternion(camera.quaternion)

    raycaster.current.set(camera.position, direction)

    if (terrainGroup) {
      const intersects = raycaster.current.intersectObjects(terrainGroup.children, true)

      if (intersects.length > 0) {
        const target = intersects[0].object as THREE.Mesh
        setTargetBlock(target)

        if (isMining.current) {
          const mineTime = 0.5 // seconds
          miningProgress.current += 0.016 / mineTime

          if (miningProgress.current >= 1) {
            // Block mined
            const pos = target.position
            const blockType = detectBlockType(target.material as THREE.MeshStandardMaterial)

            addItem(blockType, 1)
            target.visible = false
            isMining.current = false
            miningProgress.current = 0

            // Add visual feedback
            if (target.material instanceof THREE.Material) {
              target.material.opacity = 0.5
            }
          }

          // Visual feedback for mining
          if (target.material instanceof THREE.MeshStandardMaterial) {
            target.material.emissiveIntensity = miningProgress.current
          }
        }
      } else {
        setTargetBlock(null)
        if (targetBlock?.material instanceof THREE.MeshStandardMaterial) {
          targetBlock.material.emissiveIntensity = 0
        }
      }
    }
  })

  return null
}

function detectBlockType(material: THREE.MeshStandardMaterial): string {
  const color = material.color
  // This is a simplified version - in a real game you'd track block types differently
  if (color.r > color.g && color.g > color.b) return 'wood'
  if (color.r === color.g && color.g === color.b) return 'stone'
  if (color.r > color.g && color.g > color.b) return 'dirt'
  return 'stone'
}
