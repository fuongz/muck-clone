"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { Vector3 } from "three";
import MobHealthBar from "./MobHealthBar";

export interface DogData {
	id: string;
	position: Vector3;
	health: number;
	maxHealth: number;
	speed: number;
}

interface DogProps {
	data: DogData;
}

export default function Dog({ data }: DogProps) {
	const groupRef = useRef<THREE.Group>(null);
	const bodyRef = useRef<THREE.Group>(null);
	const frontLeftLegRef = useRef<THREE.Mesh>(null);
	const frontRightLegRef = useRef<THREE.Mesh>(null);
	const backLeftLegRef = useRef<THREE.Mesh>(null);
	const backRightLegRef = useRef<THREE.Mesh>(null);
	const tailRef = useRef<THREE.Mesh>(null);
	const prevPositionRef = useRef(new Vector3());
	const walkCycleRef = useRef(0);

	useFrame((_state, delta) => {
		if (!groupRef.current || !bodyRef.current) return;

		// Update group position to match data
		groupRef.current.position.copy(data.position);

		// Calculate if dog is moving by comparing positions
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
			walkCycleRef.current += delta * 8; // Faster walk cycle for dog

			// Swing legs
			if (
				frontLeftLegRef.current &&
				frontRightLegRef.current &&
				backLeftLegRef.current &&
				backRightLegRef.current
			) {
				frontLeftLegRef.current.rotation.x =
					Math.sin(walkCycleRef.current) * 0.6;
				frontRightLegRef.current.rotation.x =
					Math.sin(walkCycleRef.current + Math.PI) * 0.6;
				backLeftLegRef.current.rotation.x =
					Math.sin(walkCycleRef.current + Math.PI) * 0.6;
				backRightLegRef.current.rotation.x =
					Math.sin(walkCycleRef.current) * 0.6;
			}

			// Wag tail when moving
			if (tailRef.current) {
				tailRef.current.rotation.z = Math.sin(walkCycleRef.current * 2) * 0.4;
			}
		} else {
			// Reset limbs to idle position
			if (
				frontLeftLegRef.current &&
				frontRightLegRef.current &&
				backLeftLegRef.current &&
				backRightLegRef.current
			) {
				frontLeftLegRef.current.rotation.x = 0;
				frontRightLegRef.current.rotation.x = 0;
				backLeftLegRef.current.rotation.x = 0;
				backRightLegRef.current.rotation.x = 0;
			}
			if (tailRef.current) {
				tailRef.current.rotation.z = 0;
			}
		}
	});

	// Dog colors - brown/tan
	const furColor = "#8b6f47";
	const noseColor = "#2d2d2d";
	const earColor = "#6b5435";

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
				{/* Body (horizontal) */}
				<mesh
					position={[0, 0.6, 0]}
					castShadow
					receiveShadow
					userData={{ spawnedEnemyId: data.id }}
				>
					<boxGeometry args={[0.4, 0.4, 0.7]} />
					<meshStandardMaterial color={furColor} />
				</mesh>

				{/* Head */}
				<mesh
					position={[0, 0.7, 0.5]}
					castShadow
					receiveShadow
					userData={{ spawnedEnemyId: data.id }}
				>
					<boxGeometry args={[0.35, 0.35, 0.4]} />
					<meshStandardMaterial color={furColor} />
				</mesh>

				{/* Snout/Nose */}
				<mesh
					position={[0, 0.65, 0.75]}
					castShadow
					receiveShadow
					userData={{ spawnedEnemyId: data.id }}
				>
					<boxGeometry args={[0.2, 0.2, 0.15]} />
					<meshStandardMaterial color={noseColor} />
				</mesh>

				{/* Left Ear */}
				<mesh
					position={[-0.12, 0.9, 0.5]}
					castShadow
					receiveShadow
					userData={{ spawnedEnemyId: data.id }}
				>
					<boxGeometry args={[0.15, 0.25, 0.1]} />
					<meshStandardMaterial color={earColor} />
				</mesh>

				{/* Right Ear */}
				<mesh
					position={[0.12, 0.9, 0.5]}
					castShadow
					receiveShadow
					userData={{ spawnedEnemyId: data.id }}
				>
					<boxGeometry args={[0.15, 0.25, 0.1]} />
					<meshStandardMaterial color={earColor} />
				</mesh>

				{/* Front Left Leg */}
				<group position={[-0.15, 0.4, 0.25]}>
					<mesh
						ref={frontLeftLegRef}
						position={[0, -0.2, 0]}
						castShadow
						receiveShadow
						userData={{ spawnedEnemyId: data.id }}
					>
						<boxGeometry args={[0.12, 0.4, 0.12]} />
						<meshStandardMaterial color={furColor} />
					</mesh>
				</group>

				{/* Front Right Leg */}
				<group position={[0.15, 0.4, 0.25]}>
					<mesh
						ref={frontRightLegRef}
						position={[0, -0.2, 0]}
						castShadow
						receiveShadow
						userData={{ spawnedEnemyId: data.id }}
					>
						<boxGeometry args={[0.12, 0.4, 0.12]} />
						<meshStandardMaterial color={furColor} />
					</mesh>
				</group>

				{/* Back Left Leg */}
				<group position={[-0.15, 0.4, -0.25]}>
					<mesh
						ref={backLeftLegRef}
						position={[0, -0.2, 0]}
						castShadow
						receiveShadow
						userData={{ spawnedEnemyId: data.id }}
					>
						<boxGeometry args={[0.12, 0.4, 0.12]} />
						<meshStandardMaterial color={furColor} />
					</mesh>
				</group>

				{/* Back Right Leg */}
				<group position={[0.15, 0.4, -0.25]}>
					<mesh
						ref={backRightLegRef}
						position={[0, -0.2, 0]}
						castShadow
						receiveShadow
						userData={{ spawnedEnemyId: data.id }}
					>
						<boxGeometry args={[0.12, 0.4, 0.12]} />
						<meshStandardMaterial color={furColor} />
					</mesh>
				</group>

				{/* Tail */}
				<group position={[0, 0.7, -0.35]}>
					<mesh
						ref={tailRef}
						position={[0, 0, -0.15]}
						castShadow
						receiveShadow
						userData={{ spawnedEnemyId: data.id }}
					>
						<boxGeometry args={[0.1, 0.1, 0.3]} />
						<meshStandardMaterial color={earColor} />
					</mesh>
				</group>
			</group>

			{/* Health bar */}
			<MobHealthBar
				health={data.health}
				maxHealth={data.maxHealth}
				position={[0, 1.8, 0]}
			/>
		</group>
	);
}
