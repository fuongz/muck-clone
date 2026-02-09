"use client";

import { useFrame, useLoader } from "@react-three/fiber";
import { useRef } from "react";
import type { Vector3 } from "three";
import { FBXLoader } from "three-stdlib";

interface HeartItemProps {
	id: string;
	position: Vector3;
}

export function HeartItem({ position }: HeartItemProps) {
	const groupRef = useRef<THREE.Group>(null);
	const fbx = useLoader(FBXLoader, "/assets/rpg/Heart.fbx");

	// Make the heart bob up and down and rotate
	useFrame((state) => {
		if (!groupRef.current) return;
		const time = state.clock.elapsedTime;
		// Bob up and down
		groupRef.current.position.y = position.y + Math.sin(time * 2) * 0.1;
		// Rotate around Y axis
		groupRef.current.rotation.y = time * 2;
	});

	return (
		<group ref={groupRef} position={[position.x, position.y, position.z]}>
			<primitive object={fbx.clone()} scale={0.01} castShadow receiveShadow />
		</group>
	);
}
