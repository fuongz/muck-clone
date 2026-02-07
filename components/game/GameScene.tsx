"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { Euler, Quaternion, Vector2, Vector3 } from "three";
import * as THREE from "three";
import Clouds from "./Clouds";
import FirstPersonHand from "./FirstPersonHand";
import GroundDecoration from "./GroundDecoration";

interface GameSceneProps {
	playerPos: number[];
	setPlayerPos: (pos: number[]) => void;
	setPlayerStats: (stats: {
		moveSpeed: number;
		attackSpeed: number;
		jumpHeight: number;
	}) => void;
	stamina: {
		canSprint: () => boolean;
		canJump: () => boolean;
		canAttack: () => boolean;
		useSprint: () => boolean;
		useJump: () => boolean;
		useAttack: () => boolean;
		updateStamina: () => void;
		isExhausted: boolean;
	};
	stats: any;
	setStats: any;
}

const GROUND_Y = 0;
const MAP_SIZE = 100;

export default function GameScene({
	playerPos,
	setPlayerPos,
	setPlayerStats,
	stamina,
	stats,
	setStats,
}: GameSceneProps) {
	const { camera, raycaster, scene } = useThree();
	const playerRef = useRef({
		pos: new Vector3(0, 1.6, 0),
		vel: new Vector3(0, 0, 0),
	});
	const keysPressed = useRef<Record<string, boolean>>({});
	const eulerRef = useRef({ x: 0, y: 0 });
	const isGroundedRef = useRef(true);
	const [spawnedEnemies, setSpawnedEnemies] = useState<
		Array<{ id: string; position: Vector3; rotation: number; health: number; maxHealth: number }>
	>([]);
	const maxEnemies = 5;


	// Load slime texture for enemies
	const slimeTexture = useMemo(() => {
		const loader = new THREE.TextureLoader();
		const texture = loader.load('/Slime.png');
		texture.magFilter = THREE.NearestFilter;
		texture.minFilter = THREE.NearestFilter;
		return texture;
	}, []);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			keysPressed.current[e.key.toLowerCase()] = true;

			// Spawn enemy on G key press
			if (e.key.toLowerCase() === "g" && spawnedEnemies.length < maxEnemies) {
				const angle = Math.random() * Math.PI * 2;
				const distance = 10 + Math.random() * 10;
				const x = playerRef.current.pos.x + Math.cos(angle) * distance;
				const z = playerRef.current.pos.z + Math.sin(angle) * distance;

				setSpawnedEnemies((prev) => [
					...prev,
					{
						id: `${Date.now()}-${Math.random()}`,
						position: new Vector3(x, GROUND_Y, z),
						rotation: 0,
						health: 30,
						maxHealth: 30,
					},
				]);
			}
		};

		const handleKeyUp = (e: KeyboardEvent) => {
			keysPressed.current[e.key.toLowerCase()] = false;
		};

		const handleMouseMove = (e: MouseEvent) => {
			if (document.pointerLockElement === document.documentElement) {
				const sensitivity = 0.003;
				eulerRef.current.y -= e.movementX * sensitivity;
				eulerRef.current.x -= e.movementY * sensitivity;
				eulerRef.current.x = Math.max(
					-Math.PI / 2,
					Math.min(Math.PI / 2, eulerRef.current.x),
				);
			}
		};

		const handleClick = () => {
			if (!document.pointerLockElement) {
				document.documentElement.requestPointerLock();
			} else {
				// Perform attack when pointer is locked
				handleAttack();
			}
		};

		const handleAttack = () => {
			// Check stamina first
			const attackAction = stamina.useAttack;
			const canAttack = attackAction();

			if (!canAttack) {
				// Not enough stamina to attack
				return;
			}

			// Raycast from center of screen to detect enemy
			raycaster.setFromCamera(new Vector2(0, 0), camera);

			// Check for spawned enemies
			const allEnemyObjects: any[] = [];
			scene.traverse((obj) => {
				if (obj.userData?.spawnedEnemyId) {
					allEnemyObjects.push(obj);
				}
			});

			if (allEnemyObjects.length > 0) {
				const intersects = raycaster.intersectObjects(allEnemyObjects, true);

				if (intersects.length > 0) {
					const distance = intersects[0].distance;
					if (distance < 10) {
						// Find which enemy was hit
						let hitObject = intersects[0].object;
						while (hitObject.parent && !hitObject.userData?.spawnedEnemyId) {
							hitObject = hitObject.parent as any;
						}

						const enemyId = hitObject.userData?.spawnedEnemyId;
						if (enemyId) {
							// Damage the enemy
							setSpawnedEnemies((prev) =>
								prev
									.map((e) =>
										e.id === enemyId
											? { ...e, health: Math.max(0, e.health - 10) }
											: e,
									)
									.filter((e) => e.health > 0),
							);
						}
					}
				}
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		window.addEventListener("keyup", handleKeyUp);
		window.addEventListener("mousemove", handleMouseMove);
		window.addEventListener("click", handleClick);

		return () => {
			window.removeEventListener("keydown", handleKeyDown);
			window.removeEventListener("keyup", handleKeyUp);
			window.removeEventListener("mousemove", handleMouseMove);
			window.removeEventListener("click", handleClick);
		};
	}, [camera, raycaster, scene, spawnedEnemies.length, stamina]);

	// Update stats once on mount
	useEffect(() => {
		setPlayerStats({
			moveSpeed: 5.0, // Default move speed = 5
			attackSpeed: 1.0, // Attacks per second (1s cooldown)
			jumpHeight: 5.0, // Jump height = 5
		});
	}, [setPlayerStats]);

	useFrame(() => {
		// Update stamina regeneration
		stamina.updateStamina();

		const BASE_MOVE_SPEED = 0.25; // Default move speed = 5
		const SPRINT_MULTIPLIER = 2.0; // Sprint speed = 2x move speed
		const ACCELERATION = 0.12;
		const FRICTION = 0.82;
		const GRAVITY = 0.008;
		const JUMP_FORCE = 0.24; // Increased for jump height = 5
		const ENEMY_SPEED = 0.03; // Enemy movement speed
		const ENEMY_FOLLOW_DISTANCE = 2.0; // Stop following when this close

		// Input
		const forward = keysPressed.current.w;
		const backward = keysPressed.current.s;
		const left = keysPressed.current.a;
		const right = keysPressed.current.d;
		const jump = keysPressed.current[" "];
		const sprint = keysPressed.current.shift;

		// Calculate current move speed based on sprint with stamina
		const isTryingToSprint = sprint && (forward || backward || left || right);
		let canActuallySprint = false;

		// Consume stamina for sprinting if trying to sprint
		if (isTryingToSprint) {
			const sprintAction = stamina.useSprint;
			canActuallySprint = sprintAction();
		}

		const MOVE_SPEED = canActuallySprint
			? BASE_MOVE_SPEED * SPRINT_MULTIPLIER
			: BASE_MOVE_SPEED;

		// Update spawned enemy positions to follow player
		setSpawnedEnemies((prevEnemies) =>
			prevEnemies.map((enemy) => {
				const direction = new Vector3()
					.subVectors(playerRef.current.pos, enemy.position)
					.normalize();
				const distance = enemy.position.distanceTo(playerRef.current.pos);

				// Calculate rotation to face player
				const rotation = Math.atan2(direction.x, direction.z);

				// Only move if not too close to player
				if (distance > ENEMY_FOLLOW_DISTANCE) {
					const newPosition = enemy.position.clone();
					newPosition.x += direction.x * ENEMY_SPEED;
					newPosition.z += direction.z * ENEMY_SPEED;
					// Keep enemy at ground level
					newPosition.y = GROUND_Y;

					return { ...enemy, position: newPosition, rotation };
				}

				return { ...enemy, rotation };
			}),
		);

		// Get camera direction
		const cameraDir = new Vector3(0, 0, -1);
		const quat = new Quaternion();
		quat.setFromEuler(new Euler(0, eulerRef.current.y, 0, "YXZ"));
		cameraDir.applyQuaternion(quat);
		cameraDir.y = 0;
		cameraDir.normalize();

		const cameraRight = new Vector3();
		cameraRight.crossVectors(cameraDir, new Vector3(0, 1, 0)).normalize();

		// Accumulate movement
		if (forward) playerRef.current.vel.addScaledVector(cameraDir, ACCELERATION);
		if (backward)
			playerRef.current.vel.addScaledVector(cameraDir, -ACCELERATION);
		if (left) playerRef.current.vel.addScaledVector(cameraRight, -ACCELERATION);
		if (right) playerRef.current.vel.addScaledVector(cameraRight, ACCELERATION);

		// Apply gravity
		if (!isGroundedRef.current) {
			playerRef.current.vel.y -= GRAVITY;
		}

		// Apply friction
		playerRef.current.vel.x *= FRICTION;
		playerRef.current.vel.z *= FRICTION;

		// Limit horizontal speed
		const hSpeed = Math.sqrt(
			playerRef.current.vel.x ** 2 + playerRef.current.vel.z ** 2,
		);
		if (hSpeed > MOVE_SPEED) {
			const scale = MOVE_SPEED / hSpeed;
			playerRef.current.vel.x *= scale;
			playerRef.current.vel.z *= scale;
		}

		// Update position
		playerRef.current.pos.add(playerRef.current.vel);

		// Clamp to map bounds (with wall thickness)
		const mapHalf = MAP_SIZE / 2 - 1.5; // Subtract wall thickness and player radius
		playerRef.current.pos.x = Math.max(
			-mapHalf,
			Math.min(mapHalf, playerRef.current.pos.x),
		);
		playerRef.current.pos.z = Math.max(
			-mapHalf,
			Math.min(mapHalf, playerRef.current.pos.z),
		);

		// Ground collision (flat ground at y = 0)
		isGroundedRef.current = false;
		if (playerRef.current.pos.y <= GROUND_Y + 1.6) {
			playerRef.current.pos.y = GROUND_Y + 1.6;
			playerRef.current.vel.y = 0;
			isGroundedRef.current = true;

			// Jump with stamina check
			if (jump) {
				const jumpAction = stamina.useJump;
				const canJump = jumpAction();
				if (canJump) {
					playerRef.current.vel.y = JUMP_FORCE;
					isGroundedRef.current = false;
				}
			}
		}

		// Update camera position
		camera.position.copy(playerRef.current.pos);

		// Update camera rotation
		camera.quaternion.setFromEuler(
			new Euler(eulerRef.current.x, eulerRef.current.y, 0, "YXZ"),
		);

		setPlayerPos([
			playerRef.current.pos.x,
			playerRef.current.pos.y,
			playerRef.current.pos.z,
		]);
	});

	return (
		<>
			{/* Ground - Green base for grass carpet */}
			<mesh position={[0, GROUND_Y - 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[MAP_SIZE * 2, MAP_SIZE * 2]} />
				<meshStandardMaterial color="#4a7c2c" />
			</mesh>

			{/* Boundary walls */}
			<mesh position={[MAP_SIZE / 2 + 0.5, 3, 0]} receiveShadow>
				<boxGeometry args={[1, 6, MAP_SIZE * 2]} />
				<meshStandardMaterial color="#555" />
			</mesh>
			<mesh position={[-MAP_SIZE / 2 - 0.5, 3, 0]} receiveShadow>
				<boxGeometry args={[1, 6, MAP_SIZE * 2]} />
				<meshStandardMaterial color="#555" />
			</mesh>
			<mesh position={[0, 3, MAP_SIZE / 2 + 0.5]} receiveShadow>
				<boxGeometry args={[MAP_SIZE * 2, 6, 1]} />
				<meshStandardMaterial color="#555" />
			</mesh>
			<mesh position={[0, 3, -MAP_SIZE / 2 - 0.5]} receiveShadow>
				<boxGeometry args={[MAP_SIZE * 2, 6, 1]} />
				<meshStandardMaterial color="#555" />
			</mesh>

			{/* Lighting */}
			<ambientLight intensity={0.8} />
			<directionalLight
				position={[50, 50, 50]}
				intensity={0.8}
				castShadow
				shadow-mapSize-width={2048}
				shadow-mapSize-height={2048}
				shadow-camera-far={200}
			/>

			{/* Sky clouds */}
			<Clouds />

			{/* Ground decorations (grass and flowers) */}
			<GroundDecoration />

			{/* First-person hand and sword */}
			<FirstPersonHand />

			{/* Spawned enemies (summoned with G key) - Now with Slime sprites! */}
			{spawnedEnemies.map((enemy) => (
				<group
					key={enemy.id}
					position={enemy.position}
					rotation={[0, enemy.rotation, 0]}
					userData={{ spawnedEnemyId: enemy.id }}
				>
					{/* Slime sprite - billboard effect to always face camera */}
					<mesh
						position={[0, 1, 0]}
						userData={{ spawnedEnemyId: enemy.id }}
						onUpdate={(self) => {
							// Make sprite face camera (billboard)
							self.lookAt(camera.position);
						}}
					>
						<planeGeometry args={[2, 2]} />
						<meshBasicMaterial
							map={slimeTexture}
							transparent
							side={THREE.DoubleSide}
							alphaTest={0.5}
						/>
					</mesh>

					{/* Health bar */}
					<group position={[0, 2.2, 0]}>
						{/* Health bar background (black border) */}
						<mesh position={[0, 0, -0.001]}>
							<planeGeometry args={[1.28, 0.23]} />
							<meshBasicMaterial color="#000000" />
						</mesh>
						{/* Health bar dark background */}
						<mesh position={[0, 0, 0]}>
							<planeGeometry args={[1.2, 0.15]} />
							<meshBasicMaterial color="#330000" />
						</mesh>
						{/* Health bar foreground (red) */}
						<mesh
							position={[
								-0.6 + (0.6 * enemy.health) / enemy.maxHealth,
								0,
								0.01,
							]}
						>
							<planeGeometry
								args={[(1.2 * enemy.health) / enemy.maxHealth, 0.12]}
							/>
							<meshBasicMaterial color="#CC0000" />
						</mesh>
					</group>
				</group>
			))}
		</>
	);
}
