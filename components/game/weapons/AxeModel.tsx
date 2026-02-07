'use client'

export default function AxeModel() {
  return (
    <group position={[0.1, -0.15, 0]}>
      {/* Handle */}
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[0.06, 1.2, 0.06]} />
        <meshStandardMaterial color="#654321" />
      </mesh>

      {/* Axe head - blade */}
      <mesh position={[0.25, 0.85, 0]}>
        <boxGeometry args={[0.5, 0.4, 0.08]} />
        <meshStandardMaterial color="#808080" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Axe head - cutting edge (darker) */}
      <mesh position={[0.5, 0.85, 0]}>
        <boxGeometry args={[0.02, 0.4, 0.08]} />
        <meshStandardMaterial color="#404040" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Axe head - mounting piece */}
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[0.12, 0.2, 0.1]} />
        <meshStandardMaterial color="#404040" />
      </mesh>
    </group>
  )
}
