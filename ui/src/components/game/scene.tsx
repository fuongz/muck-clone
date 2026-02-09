"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { Euler, Quaternion, Vector2, Vector3 } from "three";
import type { ENEMY_TYPES } from "./config/enemy-config";
import { useGameContext } from "./context";
import {
	type PerformanceMetrics,
	type PlayerLevel,
	useFrustumCulling,
	usePerformanceMetrics,
} from "./hooks";
import { damagePlayer, healPlayer, type PlayerStats } from "./states";
import { DISTANCE_CAN_CUT_TREE } from "./states/common";
import { WEAPONS } from "./states/weapon";
import {
	Clouds,
	DamageText,
	type DamageTextData,
	Dog,
	FirstPersonHand,
	GroundDecoration,
	HeartItem,
	type TreeData,
	Villager,
	WoodItem,
} from "./textures";

interface DevMode {
	unlimitedStamina: boolean;
}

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
		updateStamina: (isMoving?: boolean) => void;
		isExhausted: boolean;
	};
	stats: PlayerStats;
	setStats: (stats: PlayerStats | ((prev: PlayerStats) => PlayerStats)) => void;
	playerLevel: PlayerLevel;
	addXP: (amount: number) => void;
	isPaused: boolean;
	devMode: DevMode;
	setDevMode: (devMode: DevMode | ((prev: DevMode) => DevMode)) => void;
	onPerformanceMetricsUpdate?: (metrics: PerformanceMetrics) => void;
}

const GROUND_Y = 0;
const MAP_SIZE = 1000;

export default function GameScene({
	playerPos: _playerPos,
	setPlayerPos,
	setPlayerStats,
	stamina,
	stats: _playerStats,
	setStats,
	playerLevel,
	addXP,
	isPaused,
	devMode,
	setDevMode,
	onPerformanceMetricsUpdate,
}: GameSceneProps) {
	const { camera, raycaster, scene } = useThree();
	const { isInventoryOpen, equippedWeapon, inventorySlots, setInventorySlots } =
		useGameContext();

	// Frustum culling hook - only render objects within 150 units of camera
	const { shouldRenderObject } = useFrustumCulling({
		maxDistance: 150, // Render distance
		useFrustumCheck: true, // Enable true frustum culling
	});

	// Performance metrics hook
	const performanceMetrics = usePerformanceMetrics();

	// Update parent with performance metrics
	useEffect(() => {
		if (onPerformanceMetricsUpdate) {
			onPerformanceMetricsUpdate(performanceMetrics);
		}
	}, [performanceMetrics, onPerformanceMetricsUpdate]);
	const playerRef = useRef({
		pos: new Vector3(0, 1.6, 0),
		vel: new Vector3(0, 0, 0),
		knockbackVel: new Vector3(0, 0, 0),
	});
	const keysPressed = useRef<Record<string, boolean>>({});
	const eulerRef = useRef({ x: 0, y: 0 });
	const isGroundedRef = useRef(true);
	const lastPlayerAttackTimeRef = useRef(0);
	const [spawnedEnemies, setSpawnedEnemies] = useState<
		Array<{
			id: string;
			position: Vector3;
			rotation: number;
			health: number;
			maxHealth: number;
			isFollowing: boolean;
			type: ENEMY_TYPES;
			lastAttackTime: number;
		}>
	>([]);
	const maxEnemies = 10;
	const [treePositions, setTreePositions] = useState<
		Array<{ x: number; z: number; radius: number }>
	>([]);
	const [trees, setTrees] = useState<TreeData[]>([]);
	const [damageTexts, setDamageTexts] = useState<DamageTextData[]>([]);
	const [droppedWoods, setDroppedWoods] = useState<
		Array<{ id: string; position: Vector3 }>
	>([]);
	const [droppedHearts, setDroppedHearts] = useState<
		Array<{ id: string; position: Vector3 }>
	>([]);
	const [targetedTreeId, setTargetedTreeId] = useState<string | null>(null);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			// Dev mode keys (work even when inventory is open or paused)
			if (e.key.toLowerCase() === "h") {
				setDevMode((prev) => {
					const newUnlimitedStamina = !prev.unlimitedStamina;
					console.log(
						`[DEV MODE] Unlimited stamina ${newUnlimitedStamina ? "ENABLED" : "DISABLED"}`,
					);
					return {
						...prev,
						unlimitedStamina: newUnlimitedStamina,
					};
				});
				return;
			}

			if (e.key.toLowerCase() === "l") {
				addXP(100); // Add 100 XP (should level up)
				console.log("[DEV MODE] Level up! +100 XP");
				return;
			}

			// Ignore game inputs when inventory is open or game is paused
			if (isInventoryOpen || isPaused) return;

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

				// Randomly choose from all enemy types
				const enemyTypes: Array<ENEMY_TYPES> = ["villager", "dog"];
				const mobType =
					enemyTypes[Math.floor(Math.random() * enemyTypes.length)];

				// Set health based on enemy type
				const mobHealth = (() => {
					switch (mobType) {
						case "villager":
							return 100;
						case "dog":
							return 50;
						default:
							return 100;
					}
				})();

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
			// Ignore game inputs when inventory is open or game is paused
			if (isInventoryOpen || isPaused) return;

			keysPressed.current[e.key.toLowerCase()] = false;
		};

		const handleMouseMove = (e: MouseEvent) => {
			// Ignore mouse movement when inventory is open or game is paused
			if (isInventoryOpen || isPaused) return;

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
			// Ignore clicks when inventory is open
			if (isInventoryOpen) return;

			if (!document.pointerLockElement) {
				document.documentElement.requestPointerLock();
			} else if (!isPaused) {
				// Perform attack when pointer is locked and game is not paused
				handleAttack();
			}
		};

		const handleAttack = () => {
			console.log(
				"[ATTACK] Attack triggered, equipped weapon:",
				equippedWeapon,
			);

			// Attack cooldown system (independent of stamina)
			const currentTime = Date.now();
			const ATTACK_COOLDOWN = 600; // 600ms cooldown between attacks (slower for more realistic combat)

			if (currentTime - lastPlayerAttackTimeRef.current < ATTACK_COOLDOWN) {
				console.log("[ATTACK] Attack on cooldown");
				return;
			}

			lastPlayerAttackTimeRef.current = currentTime;

			// Raycast from center of screen to detect enemy or tree
			raycaster.setFromCamera(new Vector2(0, 0), camera);

			// Check for trees first (if using Axe)
			if (equippedWeapon === "axe") {
				console.log("[TREE] Checking for trees with axe...");
				const allTreeObjects: any[] = [];
				scene.traverse((obj: any) => {
					if (obj.userData?.treeId) {
						allTreeObjects.push(obj);
					}
				});

				console.log(
					"[TREE] Found",
					allTreeObjects.length,
					"tree objects in scene",
				);

				if (allTreeObjects.length > 0) {
					const treeIntersects = raycaster.intersectObjects(
						allTreeObjects,
						true,
					);

					console.log(
						"[TREE] Raycast hit",
						treeIntersects.length,
						"tree objects",
					);

					if (treeIntersects.length > 0) {
						const distance = treeIntersects[0].distance;
						console.log("[TREE] Closest tree at distance:", distance);
						if (distance < DISTANCE_CAN_CUT_TREE) {
							// Find which tree was hit
							let hitObject = treeIntersects[0].object;
							while (hitObject.parent && !hitObject.userData?.treeId) {
								hitObject = hitObject.parent as any;
							}

							const treeId = hitObject.userData?.treeId;
							if (treeId) {
								console.log("[TREE] Hit tree with ID:", treeId);
								// Calculate damage with equipped weapon and level bonus
								const weaponConfig = WEAPONS[equippedWeapon];
								const baseDamage = weaponConfig.damage;
								const totalDamage =
									baseDamage + playerLevel.bonusStats.damageBonus;
								console.log("[TREE] Dealing", totalDamage, "damage to tree");

								// Damage the tree
								setTrees((prev) => {
									const updatedTrees = prev.map((tree) => {
										if (tree.id === treeId) {
											const newHealth = Math.max(0, tree.health - totalDamage);

											// Spawn damage text
											setDamageTexts((texts) => [
												...texts,
												{
													id: `damage-${Date.now()}-${Math.random()}`,
													damage: totalDamage,
													position: new Vector3(tree.x, 2, tree.z),
													createdAt: Date.now(),
												},
											]);

											// If tree is destroyed, drop wood
											if (tree.health > 0 && newHealth === 0) {
												// Tree destroyed - drop 8-12 woods
												const woodCount = 8 + Math.floor(Math.random() * 5);
												const newWoods: Array<{
													id: string;
													position: Vector3;
												}> = [];

												for (let i = 0; i < woodCount; i++) {
													// Random position around the tree (higher than grass)
													const angle = Math.random() * Math.PI * 2;
													const distance = 1 + Math.random() * 2;
													const woodPos = new Vector3(
														tree.x + Math.cos(angle) * distance,
														0.5, // Higher than grass (grass is at y=0)
														tree.z + Math.sin(angle) * distance,
													);
													newWoods.push({
														id: `wood-${Date.now()}-${i}-${Math.random()}`,
														position: woodPos,
													});
												}

												setDroppedWoods((prev) => [...prev, ...newWoods]);
											}

											return {
												...tree,
												health: newHealth,
												lastDamageTime: Date.now(),
											};
										}
										return tree;
									});
									// Remove destroyed trees
									return updatedTrees.filter((tree) => tree.health > 0);
								});

								// Don't check for enemies if we hit a tree
								return;
							}
						}
					}
				}
			}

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
							// Calculate damage with equipped weapon and level bonus
							const weaponConfig = WEAPONS[equippedWeapon];
							const baseDamage = weaponConfig.damage;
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

											// 20% chance to drop a heart
											if (Math.random() < 0.2) {
												const heartPos = e.position.clone();
												heartPos.y = 0.5; // Same height as wood items
												setDroppedHearts((prev) => [
													...prev,
													{
														id: `heart-${Date.now()}-${Math.random()}`,
														position: heartPos,
													},
												]);
											}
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
		playerLevel.bonusStats.damageBonus,
		addXP,
		isInventoryOpen,
		equippedWeapon,
		isPaused,
		setDevMode,
	]);

	// Auto-spawn trees every 10 seconds at random locations
	useEffect(() => {
		const treeSpawnInterval = setInterval(() => {
			setTrees((prev) => {
				// Generate random position on the map
				const mapSize = 900;
				const x = (Math.random() - 0.5) * mapSize;
				const z = (Math.random() - 0.5) * mapSize;

				// Create new tree with random properties
				const modelIndex = Math.floor(Math.random() * 9); // Random variant from 0-8
				const position = new Vector3(x, 0, z);
				const rotation = new Euler(0, Math.random() * Math.PI * 2, 0);
				const scale = 0.8 + Math.random() * 0.4; // 0.8 to 1.2

				const newTree: TreeData = {
					id: `tree-${Date.now()}-${Math.random()}`,
					x,
					z,
					radius: 2.5,
					health: 50,
					maxHealth: 50,
					position,
					scale,
					rotation,
					modelIndex,
				};

				return [...prev, newTree];
			});
		}, 10000); // Every 10 seconds

		return () => clearInterval(treeSpawnInterval);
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
		// Pause game when inventory is open or game is paused
		if (isInventoryOpen || isPaused) return;

		// Check if player is moving (any movement key pressed)
		const isMoving =
			keysPressed.current.w ||
			keysPressed.current.a ||
			keysPressed.current.s ||
			keysPressed.current.d;

		// Update stamina regeneration with movement state
		stamina.updateStamina(isMoving);

		// Check for targeted tree when axe is equipped
		if (equippedWeapon === "axe") {
			raycaster.setFromCamera(new Vector2(0, 0), camera);
			const allTreeObjects: any[] = [];
			scene.traverse((obj: any) => {
				if (obj.userData?.treeId) {
					allTreeObjects.push(obj);
				}
			});

			if (allTreeObjects.length > 0) {
				const treeIntersects = raycaster.intersectObjects(allTreeObjects, true);

				if (treeIntersects.length > 0 && treeIntersects[0].distance < 3.5) {
					// Find which tree was hit
					let hitObject = treeIntersects[0].object;
					while (hitObject.parent && !hitObject.userData?.treeId) {
						hitObject = hitObject.parent as any;
					}

					const treeId = hitObject.userData?.treeId;
					if (treeId) {
						setTargetedTreeId(treeId);
					} else {
						setTargetedTreeId(null);
					}
				} else {
					setTargetedTreeId(null);
				}
			} else {
				setTargetedTreeId(null);
			}
		} else {
			setTargetedTreeId(null);
		}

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

		// Consume stamina for sprinting if trying to sprint (unless unlimited stamina is enabled)
		if (isTryingToSprint) {
			if (devMode.unlimitedStamina) {
				canActuallySprint = true; // Always allow sprint in dev mode
			} else {
				const sprintAction = stamina.useSprint;
				canActuallySprint = sprintAction();
			}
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
					const damage = (() => {
						switch (enemy.type) {
							case "villager":
								return 10;
							case "dog":
								return 5;
							default:
								return 10;
						}
					})();
					setStats((prevStats: PlayerStats) => damagePlayer(prevStats, damage));

					// Apply knockback to player
					const knockbackDirection = new Vector3()
						.subVectors(playerRef.current.pos, enemy.position)
						.normalize();
					knockbackDirection.y = 0;
					const knockbackStrength = 0.4;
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

		// Check for wood item collection
		const WOOD_COLLECT_RADIUS = 1.0;
		setDroppedWoods((prev) => {
			const woodsToCollect: string[] = [];

			prev.forEach((wood) => {
				const dx = newPos.x - wood.position.x;
				const dz = newPos.z - wood.position.z;
				const distance = Math.sqrt(dx * dx + dz * dz);

				if (distance < WOOD_COLLECT_RADIUS) {
					woodsToCollect.push(wood.id);
				}
			});

			// Add wood items to inventory
			if (woodsToCollect.length > 0) {
				// Find first empty slot or wood slot to stack
				const newSlots = [...inventorySlots];
				let woodsRemaining = woodsToCollect.length;

				// Try to stack with existing wood items first
				for (let i = 0; i < newSlots.length && woodsRemaining > 0; i++) {
					const currentItem = newSlots[i].item;
					if (currentItem?.type === "wood") {
						newSlots[i] = {
							...newSlots[i],
							item: {
								...currentItem,
								quantity: currentItem.quantity + woodsRemaining,
							},
						};
						woodsRemaining = 0;
						break;
					}
				}

				// If still have woods, add to first empty slot
				if (woodsRemaining > 0) {
					for (let i = 0; i < newSlots.length && woodsRemaining > 0; i++) {
						if (!newSlots[i].item) {
							newSlots[i] = {
								...newSlots[i],
								item: {
									id: `wood-${Date.now()}`,
									type: "wood",
									name: "Wood",
									icon: "🪵",
									quantity: woodsRemaining,
								},
							};
							woodsRemaining = 0;
							break;
						}
					}
				}

				setInventorySlots(newSlots);
			}

			// Remove collected woods
			return prev.filter((wood) => !woodsToCollect.includes(wood.id));
		});

		// Check for heart item collection
		const HEART_COLLECT_RADIUS = 1.0;
		setDroppedHearts((prev) => {
			const heartsToCollect: string[] = [];

			prev.forEach((heart) => {
				const dx = newPos.x - heart.position.x;
				const dz = newPos.z - heart.position.z;
				const distance = Math.sqrt(dx * dx + dz * dz);

				if (distance < HEART_COLLECT_RADIUS) {
					heartsToCollect.push(heart.id);
				}
			});

			// Heal player for each heart collected (20 HP per heart)
			if (heartsToCollect.length > 0) {
				const totalHealing = heartsToCollect.length * 20;
				setStats((prevStats: PlayerStats) =>
					healPlayer(prevStats, totalHealing),
				);
			}

			// Remove collected hearts
			return prev.filter((heart) => !heartsToCollect.includes(heart.id));
		});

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

			// Jump with stamina check (unless unlimited stamina is enabled)
			if (jump) {
				let canJump = false;
				if (devMode.unlimitedStamina) {
					canJump = true; // Always allow jump in dev mode
				} else {
					const jumpAction = stamina.useJump;
					canJump = jumpAction();
				}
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
			<GroundDecoration
				onTreePositionsUpdate={setTreePositions}
				trees={trees}
				onTreesUpdate={setTrees}
				targetedTreeId={targetedTreeId}
				equippedWeapon={equippedWeapon}
			/>

			{/* First-person hand and sword */}
			<FirstPersonHand />

			{/* Spawned mobs - All enemy types! */}
			{spawnedEnemies
				.filter((enemy) => shouldRenderObject(enemy.position, 2).shouldRender)
				.map((enemy) => {
					const baseData = {
						id: enemy.id,
						position: enemy.position,
						health: enemy.health,
						maxHealth: enemy.maxHealth,
						speed: 0.03,
					};
					switch (enemy.type) {
						case "villager":
							return <Villager key={enemy.id} data={baseData} />;
						case "dog":
							return <Dog key={enemy.id} data={baseData} />;
						default:
							return null;
					}
				})}

			{/* Floating damage text */}
			{damageTexts
				.filter(
					(damageText) =>
						shouldRenderObject(damageText.position, 1).shouldRender,
				)
				.map((damageText) => (
					<DamageText
						key={damageText.id}
						data={damageText}
						onComplete={(id) => {
							setDamageTexts((prev) => prev.filter((dt) => dt.id !== id));
						}}
					/>
				))}

			{/* Dropped wood items */}
			{droppedWoods
				.filter((wood) => shouldRenderObject(wood.position, 0.5).shouldRender)
				.map((wood) => (
					<WoodItem key={wood.id} id={wood.id} position={wood.position} />
				))}

			{/* Dropped heart items */}
			{droppedHearts
				.filter((heart) => shouldRenderObject(heart.position, 0.5).shouldRender)
				.map((heart) => (
					<HeartItem key={heart.id} id={heart.id} position={heart.position} />
				))}
		</>
	);
}
