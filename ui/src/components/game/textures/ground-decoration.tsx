"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FBXLoader } from "three-stdlib";
import { MobHealthBar } from "./mob-common";

// Distance debug text component using canvas sprite
function DistanceText({
	position,
	distance,
}: {
	position: [number, number, number];
	distance: number;
}) {
	const spriteRef = useRef<THREE.Sprite>(null);

	useEffect(() => {
		if (!spriteRef.current) return;

		// Create canvas for text
		const canvas = document.createElement("canvas");
		const context = canvas.getContext("2d");
		if (!context) return;

		canvas.width = 256;
		canvas.height = 128;

		// Clear canvas
		context.clearRect(0, 0, canvas.width, canvas.height);

		// Draw background
		context.fillStyle = "rgba(0, 0, 0, 0.7)";
		context.roundRect(10, 30, 236, 68, 10);
		context.fill();

		// Draw text
		context.font = "bold 48px monospace";
		context.fillStyle = "#ffffff";
		context.textAlign = "center";
		context.textBaseline = "middle";
		context.fillText(`${distance.toFixed(1)}m`, 128, 64);

		// Create texture from canvas
		const texture = new THREE.CanvasTexture(canvas);
		texture.needsUpdate = true;

		// Update sprite material
		const material = spriteRef.current.material as THREE.SpriteMaterial;
		material.map = texture;
		material.needsUpdate = true;
	}, [distance]);

	return (
		<sprite ref={spriteRef} position={position} scale={[2, 1, 1]}>
			<spriteMaterial transparent opacity={0.9} depthTest={false} />
		</sprite>
	);
}

export interface TreeData {
	id: string;
	x: number;
	z: number;
	radius: number;
	health: number;
	maxHealth: number;
	position: THREE.Vector3;
	scale: number;
	rotation: THREE.Euler;
	modelIndex: number;
	lastDamageTime?: number;
}

// Animated tree component with shake effect
function AnimatedTree({
	model,
	position,
	rotation,
	scale,
	lastDamageTime,
}: {
	model: THREE.Group;
	position: [number, number, number];
	rotation: [number, number, number];
	scale: number;
	lastDamageTime?: number;
}) {
	const groupRef = useRef<THREE.Group>(null);
	const shakeIntensity = useRef(0);

	useFrame(() => {
		if (!groupRef.current || !lastDamageTime) return;

		// Calculate time since last damage
		const timeSinceDamage = Date.now() - lastDamageTime;

		// Shake for 300ms after damage
		if (timeSinceDamage < 300) {
			const progress = timeSinceDamage / 300;
			shakeIntensity.current = (1 - progress) * 0.1;

			// Apply shake to rotation
			groupRef.current.rotation.x =
				Math.sin(Date.now() * 0.05) * shakeIntensity.current;
			groupRef.current.rotation.z =
				Math.cos(Date.now() * 0.05) * shakeIntensity.current;
		} else {
			// Reset to original rotation
			groupRef.current.rotation.x = 0;
			groupRef.current.rotation.z = 0;
			shakeIntensity.current = 0;
		}
	});

	return (
		<group ref={groupRef}>
			<primitive
				object={model}
				position={position}
				rotation={rotation}
				scale={scale}
			/>
		</group>
	);
}

interface GroundDecorationProps {
	onTreePositionsUpdate?: (
		positions: Array<{ x: number; z: number; radius: number }>,
	) => void;
	trees?: TreeData[];
	onTreesUpdate?: (trees: TreeData[]) => void;
	targetedTreeId?: string | null;
	equippedWeapon?: string;
	playerPos?: number[];
}

export function GroundDecoration({
	onTreePositionsUpdate,
	trees,
	onTreesUpdate,
	targetedTreeId,
	equippedWeapon,
	playerPos = [0, 0, 0],
}: GroundDecorationProps) {
	const grassInstancedMeshRef = useRef<THREE.InstancedMesh>(null);
	const [treeModels, setTreeModels] = useState<THREE.Group[]>([]);
	const [treeBoundingBoxes, setTreeBoundingBoxes] = useState<THREE.Box3[]>([]);

	// Load all tree FBX models
	useEffect(() => {
		const loader = new FBXLoader();
		const treeVariants = [
			"tree-01.fbx",
			"tree-02.fbx",
			"tree-03.fbx",
			"tree-04.fbx",
			"tree-05.fbx",
			"tree-06.fbx",
			"tree-07.fbx",
			"tree-08.fbx",
			"tree-09.fbx",
		];

		const loadedModels: THREE.Group[] = [];
		const boundingBoxes: THREE.Box3[] = [];
		let loadedCount = 0;

		treeVariants.forEach((variant, index) => {
			loader.load(
				`/textures/tree/${variant}`,
				(fbx) => {
					// Enable shadows
					fbx.traverse((child) => {
						if ((child as THREE.Mesh).isMesh) {
							child.castShadow = true;
							child.receiveShadow = true;
						}
					});

					// Calculate bounding box for this model
					const box = new THREE.Box3().setFromObject(fbx);
					boundingBoxes[index] = box;
					loadedModels[index] = fbx;
					loadedCount++;

					// Once all models are loaded, update state
					if (loadedCount === treeVariants.length) {
						setTreeModels(loadedModels);
						setTreeBoundingBoxes(boundingBoxes);
					}
				},
				undefined,
				(error) => console.error(`Error loading ${variant}:`, error),
			);
		});
	}, []);

	// Initialize trees with health data on first mount
	useEffect(() => {
		if (trees && trees.length === 0 && onTreesUpdate) {
			const mapSize = 90;
			const treeCount = 20;
			const initialTrees: TreeData[] = [];

			for (let i = 0; i < treeCount; i++) {
				const modelIndex = Math.floor(Math.random() * 9); // Random model from 0-8
				const position = new THREE.Vector3(
					(Math.random() - 0.5) * mapSize,
					0,
					(Math.random() - 0.5) * mapSize,
				);
				const rotation = new THREE.Euler(0, Math.random() * Math.PI * 2, 0);
				const scale = 0.01 + Math.random() * 0.005;

				initialTrees.push({
					id: `tree-${Date.now()}-${i}`,
					x: position.x,
					z: position.z,
					radius: 1.5,
					health: 50,
					maxHealth: 50,
					position,
					scale,
					rotation,
					modelIndex,
				});
			}

			onTreesUpdate(initialTrees);
		}
	}, [trees, onTreesUpdate]);

	// Pre-compute all transformations
	const { grassCount, grassTransforms } = useMemo(() => {
		const mapSize = 90;
		const grassCount = 80000; // Very dense grass carpet for realistic coverage

		const grassTransforms = [];

		// Generate very dense grass transforms for thick carpet effect
		for (let i = 0; i < grassCount; i++) {
			const matrix = new THREE.Matrix4();
			const position = new THREE.Vector3(
				(Math.random() - 0.5) * mapSize,
				0,
				(Math.random() - 0.5) * mapSize,
			);
			const rotation = new THREE.Euler(0, Math.random() * Math.PI * 2, 0);
			// Larger, more visible grass blades
			const scale = new THREE.Vector3(
				0.3 + Math.random() * 0.15,
				0.5 + Math.random() * 0.2,
				0.3 + Math.random() * 0.15,
			);
			matrix.compose(
				position,
				new THREE.Quaternion().setFromEuler(rotation),
				scale,
			);
			grassTransforms.push(matrix);
		}

		return { grassCount, grassTransforms };
	}, []);

	// Set grass instance matrices on mount
	useEffect(() => {
		if (grassInstancedMeshRef.current) {
			grassTransforms.forEach((matrix, i) => {
				grassInstancedMeshRef.current?.setMatrixAt(i, matrix);
			});
			grassInstancedMeshRef.current.instanceMatrix.needsUpdate = true;
		}
	}, [grassTransforms]);

	// Update parent with tree collision data
	useEffect(() => {
		if (onTreePositionsUpdate && trees && trees.length > 0) {
			const treeCollisions = trees.map((tree) => ({
				x: tree.x,
				z: tree.z,
				radius: tree.radius,
			}));
			onTreePositionsUpdate(treeCollisions);
		}
	}, [trees, onTreePositionsUpdate]);

	return (
		<group>
			{/* Dense grass carpet - instanced for performance */}
			<instancedMesh
				ref={grassInstancedMeshRef}
				args={[undefined, undefined, grassCount]}
				frustumCulled={false}
			>
				<coneGeometry args={[1.5, 1, 10]} />
				<meshStandardMaterial color="#6ec96e" />
			</instancedMesh>

			{/* Trees - FBX models with random variants */}
			{treeModels.length > 0 &&
				treeBoundingBoxes.length > 0 &&
				trees &&
				trees.length > 0 &&
				trees.map((tree) => {
					const selectedModel = treeModels[tree.modelIndex];
					if (!selectedModel) return null;

					// Get the bounding box for this model variant
					const boundingBox = treeBoundingBoxes[tree.modelIndex];

					// Calculate y offset to place tree on ground (y=0)
					const yOffset = -boundingBox.min.y * tree.scale;

					// Calculate health bar height (position it at top of tree)
					const treeHeight =
						(boundingBox.max.y - boundingBox.min.y) * tree.scale;
					const healthBarHeight = treeHeight + 1; // 1 unit above tree top

					const clonedModel = selectedModel.clone();

					// Add userData to make tree targetable
					clonedModel.userData = { treeId: tree.id };
					clonedModel.traverse((child) => {
						child.userData = { treeId: tree.id };
					});

					// Check if this tree is being targeted
					const isTargeted = targetedTreeId === tree.id;
					const canCut = equippedWeapon === "axe" && isTargeted;

					// Calculate distance from player to tree
					const dx = tree.x - playerPos[0];
					const dz = tree.z - playerPos[2];
					const distance = Math.sqrt(dx * dx + dz * dz);

					return (
						<group key={tree.id}>
							<AnimatedTree
								model={clonedModel}
								position={[tree.x, yOffset, tree.z]}
								rotation={[tree.rotation.x, tree.rotation.y, tree.rotation.z]}
								scale={tree.scale}
								lastDamageTime={tree.lastDamageTime}
							/>

							{/* Range indicator circle when tree is targeted with axe */}
							{canCut && (
								<>
									{/* Green circle on ground showing tree is in cutting range */}
									<mesh
										position={[tree.x, 0.15, tree.z]}
										rotation={[-Math.PI / 2, 0, 0]}
									>
										<ringGeometry args={[1.8, 2.2, 32]} />
										<meshBasicMaterial
											color="#00ff00"
											transparent
											opacity={0.6}
											depthTest={false}
										/>
									</mesh>
									{/* Pulsing fill circle */}
									<mesh
										position={[tree.x, 0.1, tree.z]}
										rotation={[-Math.PI / 2, 0, 0]}
									>
										<circleGeometry args={[1.8, 32]} />
										<meshBasicMaterial
											color="#00ff00"
											transparent
											opacity={0.15}
											depthTest={false}
										/>
									</mesh>
								</>
							)}

							{/* Health bar above tree */}
							<MobHealthBar
								health={tree.health}
								maxHealth={tree.maxHealth}
								position={[tree.x, healthBarHeight, tree.z]}
								width={2.0}
								height={0.3}
							/>

							{/* Debug: Distance display */}
							<DistanceText
								position={[tree.x, healthBarHeight + 0.8, tree.z]}
								distance={distance}
							/>
						</group>
					);
				})}
		</group>
	);
}
