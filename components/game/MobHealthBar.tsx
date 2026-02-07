'use client'

import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface MobHealthBarProps {
  health: number
  maxHealth: number
  position?: [number, number, number]
  width?: number
  height?: number
}

export default function MobHealthBar({
  health,
  maxHealth,
  position = [0, 2.5, 0],
  width = 1.5,
  height = 0.25
}: MobHealthBarProps) {
  const { camera } = useThree()
  const groupRef = useRef<THREE.Group>(null)
  const healthBarRef = useRef<THREE.Mesh>(null)
  const textureRef = useRef<THREE.CanvasTexture | null>(null)
  const textMeshRef = useRef<THREE.Mesh>(null)

  const healthPercent = Math.max(0, Math.min(1, health / maxHealth))

  // Create canvas texture for health text
  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 64
    const context = canvas.getContext('2d')!

    // Enable pixelated rendering
    context.imageSmoothingEnabled = false

    const texture = new THREE.CanvasTexture(canvas)
    texture.minFilter = THREE.NearestFilter
    texture.magFilter = THREE.NearestFilter
    textureRef.current = texture

    return () => {
      texture.dispose()
    }
  }, [])

  // Update health text
  useEffect(() => {
    if (!textureRef.current) return

    const canvas = textureRef.current.image as HTMLCanvasElement
    const context = canvas.getContext('2d')!

    // Clear canvas
    context.clearRect(0, 0, canvas.width, canvas.height)

    // Set pixelated font style
    context.font = 'bold 32px monospace'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.imageSmoothingEnabled = false

    // Draw text with black outline
    const healthText = `${Math.ceil(health)}/${maxHealth}`

    // Black outline (stroke)
    context.strokeStyle = '#000000'
    context.lineWidth = 4
    context.strokeText(healthText, canvas.width / 2, canvas.height / 2)

    // White fill
    context.fillStyle = '#FFFFFF'
    context.fillText(healthText, canvas.width / 2, canvas.height / 2)

    textureRef.current.needsUpdate = true
  }, [health, maxHealth])

  // Billboard effect - make health bar always face camera
  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.lookAt(camera.position)
    }

    // Update health bar scale based on health percentage
    if (healthBarRef.current) {
      healthBarRef.current.scale.x = healthPercent
      // Anchor left side - adjust position to keep left edge fixed
      healthBarRef.current.position.x = (-width / 2) * (1 - healthPercent)
    }
  })

  return (
    <group ref={groupRef} position={position}>
      {/* Black border/background (slightly larger than inner bars) */}
      <mesh position={[0, 0, -0.001]}>
        <planeGeometry args={[width + 0.08, height + 0.08]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Dark red/gray background bar */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color="#330000" />
      </mesh>

      {/* Red health bar (foreground) */}
      <mesh ref={healthBarRef} position={[0, 0, 0.001]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color="#CC0000" />
      </mesh>

      {/* Health text */}
      {textureRef.current && (
        <mesh ref={textMeshRef} position={[0, 0, 0.002]}>
          <planeGeometry args={[width * 0.9, height * 2]} />
          <meshBasicMaterial
            map={textureRef.current}
            transparent
            opacity={1}
            depthTest={false}
          />
        </mesh>
      )}
    </group>
  )
}
