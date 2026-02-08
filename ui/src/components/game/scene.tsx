"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { Euler, Quaternion, Vector2, Vector3 } from "three";
import type { PlayerLevel } from "./hooks";
import { damagePlayer, type PlayerStats } from "./states";
import {
	Clouds,
	DamageText,
	type DamageTextData,
	Dog,
	type DogData,
	FirstPersonHand,
	GroundDecoration,
	Villager,
	type VillagerData,
} from "./textures";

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
	stats: PlayerStats;
	setStats: (stats: PlayerStats | ((prev: PlayerStats) => PlayerStats)) => void;
	playerLevel: PlayerLevel;
	addXP: (amount: number) => void;
}

const GROUND_Y = 0;
const MAP_SIZE = 100;

export default function GameScene({
	playerPos: _playerPos,
	setPlayerPos,
	setPlayerStats,
	stamina,
	stats: _playerStats,
	setStats,
	playerLevel,
	addXP,
}: GameSceneProps) {
	const { camera, raycaster, scene } = useThree();
	const playerRef = useRef({
		pos: new Vector3(0, 1.6, 0),
		vel: new Vector3(0, 0, 0),
		knockbackVel: new Vector3(0, 0, 0),
	});
	const keysPressed = useRef<Record<string, boolean>>({});
	const eulerRef = useRef({ x: 0, y: 0 });
	const isGroundedRef = useRef(true);
	const [spawnedEnemies, setSpawnedEnemies] = useState<
		Array<{
			id: string;
			position: Vector3;
			rotation: number;
			health: number;
			maxHealth: number;
			isFollowing: boolean;
			type: "villager" | "dog";
			lastAttackTime: number;
		}>
	>([]);
	const maxEnemies = 10;
	const [treePositions, setTreePositions] = useState<
		Array<{ x: number; z: number; radius: number }>
	>([]);
	const [damageTexts, setDamageTexts] = useState<DamageTextData[]>([]);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			keysPressed.current[e.key.toLowerCase()] = true;

			// Spawn villager or dog mob on G key press
			if (e.key.toLowerCase() === "g" && spawnedEnemies.length < maxEnemies) {
				const angle = Math.random() * Math.PI * 2;
				const distance = 10 + Math.random() * 10;
				let x = playerRef.current.pos.x + Math.cos(angle) * distance;
				let z = playerRef.current.pos.z + Math.sin(angle) * distance;

				// Clamp to map bounds (with wall thickness)
				const mapHalf = MAP_SIZE / 2 - 2;
				x = Math.max(-mapHalf, Math.min(mapHalf, x));
				z = Math.max(-mapHalf, Math.min(mapHalf, z));

				// Randomly choose between villager and dog
				const mobType: "villager" | "dog" =
					Math.random() < 0.5 ? "villager" : "dog";
				const mobHealth = mobType === "villager" ? 100 : 50;

				setSpawnedEnemies((prev) => [
					...prev,
					{
						id: `${Date.now()}-${Math.random()}`,
						position: new Vector3(x, GROUND_Y, z),
						rotation: 0,
						health: mobHealth,
						maxHealth: mobHealth,
						isFollowing: false,
						type: mobType,
						lastAttackTime: 0,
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
			scene.traverse((obj: any) => {
				if (obj.userData?.spawnedEnemyId) {
					allEnemyObjects.push(obj);
				}
			});

			if (allEnemyObjects.length > 0) {
				const intersects = raycaster.intersectObjects(allEnemyObjects, true);

				if (intersects.length > 0) {
					const distance = intersects[0].distance;
					if (distance < 3.5) {
						// Find which enemy was hit
						let hitObject = intersects[0].object;
						while (hitObject.parent && !hitObject.userData?.spawnedEnemyId) {
							hitObject = hitObject.parent as any;
						}

						const enemyId = hitObject.userData?.spawnedEnemyId;
						if (enemyId) {
							// Calculate damage with level bonus
							const baseDamage = 10;
							const totalDamage =
								baseDamage + playerLevel.bonusStats.damageBonus;

							// Damage the enemy, apply knockback, spawn damage text, and award XP if killed
							setSpawnedEnemies((prev) => {
								const updatedEnemies = prev.map((e) => {
									if (e.id === enemyId) {
										const newHealth = Math.max(0, e.health - totalDamage);

										// Apply knockback
										const knockbackDirection = new Vector3()
											.subVectors(e.position, playerRef.current.pos)
											.normalize();
										const knockbackDistance = 2; // Push back 2 units
										const newPosition = e.position.clone();
										newPosition.x += knockbackDirection.x * knockbackDistance;
										newPosition.z += knockbackDirection.z * knockbackDistance;

										// Spawn damage text
										setDamageTexts((texts) => [
											...texts,
											{
												id: `damage-${Date.now()}-${Math.random()}`,
												damage: totalDamage,
												position: e.position.clone(),
												createdAt: Date.now(),
											},
										]);

										// Award XP if enemy died
										if (e.health > 0 && newHealth === 0) {
											addXP(25); // 25 XP per kill
										}

										return { ...e, health: newHealth, position: newPosition };
									}
									return e;
								});
								return updatedEnemies.filter((e) => e.health > 0);
							});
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
	}, [
		camera,
		raycaster,
		scene,
		spawnedEnemies.length,
		stamina,
		playerLevel.bonusStats.damageBonus,
		addXP,
	]);

	// Auto-spawn mobs every 5 seconds
	useEffect(() => {
		const spawnInterval = setInterval(() => {
			setSpawnedEnemies((prev) => {
				// Only spawn if below max
				if (prev.length >= maxEnemies) {
					return prev;
				}

				const angle = Math.random() * Math.PI * 2;
				const distance = 10 + Math.random() * 10;
				let x = playerRef.current.pos.x + Math.cos(angle) * distance;
				let z = playerRef.current.pos.z + Math.sin(angle) * distance;

				// Clamp to map bounds (with wall thickness)
				const mapHalf = MAP_SIZE / 2 - 2;
				x = Math.max(-mapHalf, Math.min(mapHalf, x));
				z = Math.max(-mapHalf, Math.min(mapHalf, z));

				// Randomly choose between villager and dog
				const mobType: "villager" | "dog" =
					Math.random() < 0.5 ? "villager" : "dog";
				const mobHealth = mobType === "villager" ? 100 : 50;

				return [
					...prev,
					{
						id: `${Date.now()}-${Math.random()}`,
						position: new Vector3(x, GROUND_Y, z),
						rotation: 0,
						health: mobHealth,
						maxHealth: mobHealth,
						isFollowing: false,
						type: mobType,
						lastAttackTime: 0,
					},
				];
			});
		}, 5000); // Every 5 seconds

		return () => clearInterval(spawnInterval);
	}, []);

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
		const ENEMY_DETECTION_RANGE = 5.0; // Start following when player within 5 steps
		const ENEMY_LOSE_RANGE = 15.0; // Stop following when player beyond 15 steps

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

		// Update spawned enemy positions to follow player and attack
		const currentTime = Date.now();
		setSpawnedEnemies((prevEnemies) =>
			prevEnemies.map((enemy) => {
				const direction = new Vector3()
					.subVectors(playerRef.current.pos, enemy.position)
					.normalize();
				const distance = enemy.position.distanceTo(playerRef.current.pos);

				// Update following state based on distance
				let isFollowing = enemy.isFollowing;
				if (!isFollowing && distance <= ENEMY_DETECTION_RANGE) {
					isFollowing = true; // Start following when within 5 steps
				} else if (isFollowing && distance >= ENEMY_LOSE_RANGE) {
					isFollowing = false; // Stop following when beyond 15 steps
				}

				// Calculate rotation to face player when following
				const rotation = isFollowing
					? Math.atan2(direction.x, direction.z)
					: enemy.rotation;

				// Attack logic: if close enough and enough time passed since last attack
				const ATTACK_RANGE = 2.5;
				const ATTACK_COOLDOWN = 1500; // 1.5 seconds between attacks
				if (
					isFollowing &&
					distance <= ATTACK_RANGE &&
					currentTime - enemy.lastAttackTime >= ATTACK_COOLDOWN
				) {
					// Deal damage based on mob type
					const damage = enemy.type === "villager" ? 10 : 5;
					setStats((prevStats: PlayerStats) => damagePlayer(prevStats, damage));

					// Apply knockback to player
					const knockbackDirection = new Vector3()
						.subVectors(playerRef.current.pos, enemy.position)
						.normalize();
					knockbackDirection.y = 0; // Only horizontal knockback
					const knockbackStrength = 0.4; // Knockback force
					playerRef.current.knockbackVel.set(
						knockbackDirection.x * knockbackStrength,
						0,
						knockbackDirection.z * knockbackStrength,
					);

					return {
						...enemy,
						rotation,
						isFollowing,
						lastAttackTime: currentTime,
					};
				}

				// Only move if following and not too close to player
				if (isFollowing && distance > ENEMY_FOLLOW_DISTANCE) {
					const newPosition = enemy.position.clone();
					newPosition.x += direction.x * ENEMY_SPEED;
					newPosition.z += direction.z * ENEMY_SPEED;
					// Keep enemy at ground level
					newPosition.y = GROUND_Y;

					return { ...enemy, position: newPosition, rotation, isFollowing };
				}

				return { ...enemy, rotation, isFollowing };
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

		// Apply knockback velocity and decay it
		playerRef.current.vel.x += playerRef.current.knockbackVel.x;
		playerRef.current.vel.z += playerRef.current.knockbackVel.z;
		playerRef.current.knockbackVel.multiplyScalar(0.85); // Decay knockback over time

		// Limit horizontal speed
		const hSpeed = Math.sqrt(
			playerRef.current.vel.x ** 2 + playerRef.current.vel.z ** 2,
		);
		if (hSpeed > MOVE_SPEED) {
			const scale = MOVE_SPEED / hSpeed;
			playerRef.current.vel.x *= scale;
			playerRef.current.vel.z *= scale;
		}

		// Calculate new position
		const newPos = playerRef.current.pos.clone().add(playerRef.current.vel);

		// Check collision with trees
		const playerRadius = 0.5;

		for (const tree of treePositions) {
			const dx = newPos.x - tree.x;
			const dz = newPos.z - tree.z;
			const distance = Math.sqrt(dx * dx + dz * dz);

			if (distance < tree.radius + playerRadius) {
				// Collision detected - push player out
				const angle = Math.atan2(dz, dx);
				const minDist = tree.radius + playerRadius;
				newPos.x = tree.x + Math.cos(angle) * minDist;
				newPos.z = tree.z + Math.sin(angle) * minDist;
			}
		}

		// Apply position (with or without tree collision adjustment)
		playerRef.current.pos.copy(newPos);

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
			<mesh
				position={[0, GROUND_Y - 0.01, 0]}
				rotation={[-Math.PI / 2, 0, 0]}
				receiveShadow
			>
				<planeGeometry args={[MAP_SIZE * 2, MAP_SIZE * 2]} />
				<meshStandardMaterial color="#4a7c2c" />
			</mesh>

			{/* Player attack range indicator circle */}
			<mesh
				position={[
					playerRef.current.pos.x,
					GROUND_Y + 0.1,
					playerRef.current.pos.z,
				]}
				rotation={[-Math.PI / 2, 0, 0]}
			>
				<ringGeometry args={[3.3, 3.5, 64]} />
				<meshBasicMaterial
					color="#ff0000"
					transparent
					opacity={0.5}
					depthTest={false}
				/>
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
			<GroundDecoration onTreePositionsUpdate={setTreePositions} />

			{/* First-person hand and sword */}
			<FirstPersonHand />

			{/* Spawned mobs (villagers and dogs) - Minecraft-style mobs! */}
			{spawnedEnemies.map((enemy) => {
				if (enemy.type === "villager") {
					const villagerData: VillagerData = {
						id: enemy.id,
						position: enemy.position,
						health: enemy.health,
						maxHealth: enemy.maxHealth,
						speed: 0.03,
					};
					return <Villager key={enemy.id} data={villagerData} />;
				} else {
					const dogData: DogData = {
						id: enemy.id,
						position: enemy.position,
						health: enemy.health,
						maxHealth: enemy.maxHealth,
						speed: 0.03,
					};
					return <Dog key={enemy.id} data={dogData} />;
				}
			})}

			{/* Floating damage text */}
			{damageTexts.map((damageText) => (
				<DamageText
					key={damageText.id}
					data={damageText}
					onComplete={(id) => {
						setDamageTexts((prev) => prev.filter((dt) => dt.id !== id));
					}}
				/>
			))}
		</>
	);
}
