"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Vector3 } from "three";

interface HeartItemProps {
	id: string;
	position: Vector3;
}

export function HeartItem({ position }: HeartItemProps) {
	const groupRef = useRef<THREE.Group>(null);

	// Make the heart bob up and down and rotate
	useFrame((state) => {
		if (!groupRef.current) return;
		const time = state.clock.elapsedTime;
		// Bob up and down
		groupRef.current.position.y = position.y + Math.sin(time * 2) * 0.1;
		// Rotate around Y axis
		groupRef.current.rotation.y = time * 2;
	});

	// Medical cross colors - bright lime
	const darkGreen = "#33CC33"; // Lime green outline
	const brightGreen = "#66FF66"; // Bright lime center
	const lightGreen = "#CCFFCC"; // Very light lime highlight

	return (
		<group ref={groupRef} position={[position.x, position.y, position.z]}>
			{/* Medical cross shape using cubes - pixel art style */}

			{/* Vertical bar - outline */}
			<mesh position={[0, 0, 0]} castShadow receiveShadow>
				<boxGeometry args={[0.15, 0.5, 0.1]} />
				<meshStandardMaterial color={darkGreen} />
			</mesh>
			{/* Vertical bar - center */}
			<mesh position={[0, 0, 0]} castShadow receiveShadow>
				<boxGeometry args={[0.1, 0.45, 0.08]} />
				<meshStandardMaterial color={brightGreen} />
			</mesh>
			{/* Vertical bar - highlight */}
			<mesh position={[0, 0.15, 0.04]} castShadow receiveShadow>
				<boxGeometry args={[0.08, 0.1, 0.01]} />
				<meshStandardMaterial color={lightGreen} />
			</mesh>

			{/* Horizontal bar - outline */}
			<mesh position={[0, 0, 0]} castShadow receiveShadow>
				<boxGeometry args={[0.5, 0.15, 0.1]} />
				<meshStandardMaterial color={darkGreen} />
			</mesh>
			{/* Horizontal bar - center */}
			<mesh position={[0, 0, 0]} castShadow receiveShadow>
				<boxGeometry args={[0.45, 0.1, 0.08]} />
				<meshStandardMaterial color={brightGreen} />
			</mesh>
			{/* Horizontal bar - highlight */}
			<mesh position={[-0.15, 0, 0.04]} castShadow receiveShadow>
				<boxGeometry args={[0.1, 0.08, 0.01]} />
				<meshStandardMaterial color={lightGreen} />
			</mesh>
		</group>
	);
}
