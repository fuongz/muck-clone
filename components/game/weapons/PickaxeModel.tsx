'use client'

export default function PickaxeModel() {
  return (
    <group position={[0.1, -0.15, 0]}>
      {/* Handle */}
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[0.06, 1.2, 0.06]} />
        <meshStandardMaterial color="#654321" />
      </mesh>

      {/* Pickaxe head - left spike */}
      <mesh position={[-0.3, 0.9, 0]} rotation={[0, 0, Math.PI / 6]}>
        <boxGeometry args={[0.5, 0.08, 0.08]} />
        <meshStandardMaterial color="#808080" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Pickaxe head - right spike */}
      <mesh position={[0.3, 0.9, 0]} rotation={[0, 0, -Math.PI / 6]}>
        <boxGeometry args={[0.5, 0.08, 0.08]} />
        <meshStandardMaterial color="#808080" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Pickaxe head - center */}
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[0.15, 0.12, 0.12]} />
        <meshStandardMaterial color="#606060" />
      </mesh>
    </group>
  )
}
