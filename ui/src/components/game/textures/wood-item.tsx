"use client";

import type { Vector3 } from "three";

interface WoodItemProps {
	id: string;
	position: Vector3;
}

export function WoodItem({ position }: WoodItemProps) {
	// Minecraft-style pixel art wood colors
	const woodBrown = "#8B4513"; // Main wood color
	const darkBrown = "#654321"; // End cap color
	const barkBrown = "#6B3410"; // Bark color

	return (
		<group position={[position.x, position.y, position.z]}>
			{/* Main wood log body - horizontal blocky log */}
			<mesh castShadow receiveShadow>
				<boxGeometry args={[0.5, 0.2, 0.2]} />
				<meshStandardMaterial color={woodBrown} />
			</mesh>

			{/* Left end cap (tree ring) */}
			<mesh position={[-0.25, 0, 0]} castShadow receiveShadow>
				<boxGeometry args={[0.05, 0.22, 0.22]} />
				<meshStandardMaterial color={darkBrown} />
			</mesh>
			{/* Inner ring detail - left */}
			<mesh position={[-0.25, 0, 0]} castShadow receiveShadow>
				<boxGeometry args={[0.06, 0.08, 0.08]} />
				<meshStandardMaterial color={woodBrown} />
			</mesh>

			{/* Right end cap (tree ring) */}
			<mesh position={[0.25, 0, 0]} castShadow receiveShadow>
				<boxGeometry args={[0.05, 0.22, 0.22]} />
				<meshStandardMaterial color={darkBrown} />
			</mesh>
			{/* Inner ring detail - right */}
			<mesh position={[0.25, 0, 0]} castShadow receiveShadow>
				<boxGeometry args={[0.06, 0.08, 0.08]} />
				<meshStandardMaterial color={woodBrown} />
			</mesh>

			{/* Bark texture details on top and bottom */}
			<mesh position={[0, 0.11, 0]} castShadow receiveShadow>
				<boxGeometry args={[0.5, 0.02, 0.2]} />
				<meshStandardMaterial color={barkBrown} />
			</mesh>
			<mesh position={[0, -0.11, 0]} castShadow receiveShadow>
				<boxGeometry args={[0.5, 0.02, 0.2]} />
				<meshStandardMaterial color={barkBrown} />
			</mesh>
		</group>
	);
}
