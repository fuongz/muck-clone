"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { Vector3 } from "three";
import { MobHealthBar } from "./../mob-common";

export interface VillagerData {
	id: string;
	position: Vector3;
	health: number;
	maxHealth: number;
	speed: number;
}

interface VillagerProps {
	data: VillagerData;
}

export function Villager({ data }: VillagerProps) {
	const groupRef = useRef<THREE.Group>(null);
	const bodyRef = useRef<THREE.Group>(null);
	const leftArmRef = useRef<THREE.Mesh>(null);
	const rightArmRef = useRef<THREE.Mesh>(null);
	const leftLegRef = useRef<THREE.Mesh>(null);
	const rightLegRef = useRef<THREE.Mesh>(null);
	const prevPositionRef = useRef(new Vector3());
	const walkCycleRef = useRef(0);

	useFrame((_state, delta) => {
		if (!groupRef.current || !bodyRef.current) return;

		// Update group position to match data
		groupRef.current.position.copy(data.position);

		// Calculate if villager is moving by comparing positions
		const movement = new Vector3().subVectors(
			data.position,
			prevPositionRef.current,
		);
		const isMoving = movement.length() > 0.001;

		// Rotate body to face movement direction
		if (isMoving) {
			const angle = Math.atan2(movement.x, movement.z);
			bodyRef.current.rotation.y = angle;
		}

		// Store current position for next frame
		prevPositionRef.current.copy(data.position);

		// Walking animation
		if (isMoving) {
			walkCycleRef.current += delta * 5;

			// Swing arms
			if (leftArmRef.current && rightArmRef.current) {
				leftArmRef.current.rotation.x = Math.sin(walkCycleRef.current) * 0.5;
				rightArmRef.current.rotation.x =
					Math.sin(walkCycleRef.current + Math.PI) * 0.5;
			}

			// Swing legs
			if (leftLegRef.current && rightLegRef.current) {
				leftLegRef.current.rotation.x = Math.sin(walkCycleRef.current) * 0.5;
				rightLegRef.current.rotation.x =
					Math.sin(walkCycleRef.current + Math.PI) * 0.5;
			}
		} else {
			// Reset limbs to idle position
			if (leftArmRef.current && rightArmRef.current) {
				leftArmRef.current.rotation.x = 0;
				rightArmRef.current.rotation.x = 0;
			}
			if (leftLegRef.current && rightLegRef.current) {
				leftLegRef.current.rotation.x = 0;
				rightLegRef.current.rotation.x = 0;
			}
		}
	});

	// Minecraft villager colors
	const skinColor = "#c5a584";
	const robeColor = "#8b5a3c";
	const noseColor = "#a67c52";

	return (
		<group ref={groupRef} position={data.position.toArray()}>
			{/* Mob detection/follow range circle on the ground */}
			<mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
				<ringGeometry args={[4.8, 5, 48]} />
				<meshBasicMaterial
					color="#ff8800"
					transparent
					opacity={0.5}
					depthTest={false}
				/>
			</mesh>

			<group ref={bodyRef} userData={{ spawnedEnemyId: data.id }}>
				{/* Head */}
				<mesh
					position={[0, 1.5, 0]}
					castShadow
					receiveShadow
					userData={{ spawnedEnemyId: data.id }}
				>
					<boxGeometry args={[0.5, 0.5, 0.5]} />
					<meshStandardMaterial color={skinColor} />
				</mesh>

				{/* Large nose (distinctive Minecraft villager feature) */}
				<mesh
					position={[0, 1.45, 0.3]}
					castShadow
					receiveShadow
					userData={{ spawnedEnemyId: data.id }}
				>
					<boxGeometry args={[0.15, 0.2, 0.2]} />
					<meshStandardMaterial color={noseColor} />
				</mesh>

				{/* Body */}
				<mesh
					position={[0, 0.9, 0]}
					castShadow
					receiveShadow
					userData={{ spawnedEnemyId: data.id }}
				>
					<boxGeometry args={[0.5, 0.7, 0.3]} />
					<meshStandardMaterial color={robeColor} />
				</mesh>

				{/* Left Arm */}
				<group position={[-0.35, 1.1, 0]}>
					<mesh
						ref={leftArmRef}
						position={[0, -0.25, 0]}
						castShadow
						receiveShadow
						userData={{ spawnedEnemyId: data.id }}
					>
						<boxGeometry args={[0.2, 0.6, 0.2]} />
						<meshStandardMaterial color={robeColor} />
					</mesh>
				</group>

				{/* Right Arm */}
				<group position={[0.35, 1.1, 0]}>
					<mesh
						ref={rightArmRef}
						position={[0, -0.25, 0]}
						castShadow
						receiveShadow
						userData={{ spawnedEnemyId: data.id }}
					>
						<boxGeometry args={[0.2, 0.6, 0.2]} />
						<meshStandardMaterial color={robeColor} />
					</mesh>
				</group>

				{/* Left Leg */}
				<group position={[-0.15, 0.5, 0]}>
					<mesh
						ref={leftLegRef}
						position={[0, -0.25, 0]}
						castShadow
						receiveShadow
						userData={{ spawnedEnemyId: data.id }}
					>
						<boxGeometry args={[0.2, 0.6, 0.2]} />
						<meshStandardMaterial color={robeColor} />
					</mesh>
				</group>

				{/* Right Leg */}
				<group position={[0.15, 0.5, 0]}>
					<mesh
						ref={rightLegRef}
						position={[0, -0.25, 0]}
						castShadow
						receiveShadow
						userData={{ spawnedEnemyId: data.id }}
					>
						<boxGeometry args={[0.2, 0.6, 0.2]} />
						<meshStandardMaterial color={robeColor} />
					</mesh>
				</group>
			</group>

			{/* Health bar */}
			<MobHealthBar
				health={data.health}
				maxHealth={data.maxHealth}
				position={[0, 2.2, 0]}
			/>
		</group>
	);
}
