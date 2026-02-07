'use client'

export default function SwordModel() {
  return (
    <group position={[0.1, -0.15, 0]}>
      {/* Blade */}
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.08, 1.2, 0.02]} />
        <meshStandardMaterial
          color="#c0c0c0"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Crossguard */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.25, 0.08, 0.08]} />
        <meshStandardMaterial color="#8b4513" />
      </mesh>

      {/* Handle */}
      <mesh position={[0, -0.25, 0]}>
        <boxGeometry args={[0.06, 0.4, 0.06]} />
        <meshStandardMaterial color="#654321" />
      </mesh>

      {/* Pommel */}
      <mesh position={[0, -0.45, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#8b4513" />
      </mesh>
    </group>
  )
}
