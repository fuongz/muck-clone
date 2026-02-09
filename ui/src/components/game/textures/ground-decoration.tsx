"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
	DEFAULT_GRASS_MATERIAL_CONFIG,
	type GrassQuality,
	getGrassConfig,
} from "../config/grass-config";
import {
	createCrossGrassBladeGeometry,
	createGrassBladeGeometry,
	createGrassClumpGeometry,
} from "../geometries/grass-blade-geometry";
import { useFrustumCulling } from "../hooks";
import { useGrassMaterial } from "../materials/grass-material";
import { MobHealthBar } from "./mob-common";
import { PixelTree } from "./pixel-tree";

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
function AnimatedPixelTree({
	position,
	rotation,
	scale,
	variant,
	lastDamageTime,
	treeId,
}: {
	position: [number, number, number];
	rotation: [number, number, number];
	scale: number;
	variant: number;
	lastDamageTime?: number;
	treeId: string;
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

	// Set userData on mount so all meshes can be targeted
	useEffect(() => {
		if (groupRef.current) {
			groupRef.current.userData = { treeId };
			groupRef.current.traverse((child) => {
				child.userData = { treeId };
			});
		}
	}, [treeId]);

	return (
		<group ref={groupRef}>
			<PixelTree
				position={position}
				rotation={rotation}
				scale={scale}
				variant={variant}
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
	grassQuality?: GrassQuality; // Add quality setting
}

export function GroundDecoration({
	onTreePositionsUpdate,
	trees,
	onTreesUpdate,
	targetedTreeId,
	equippedWeapon,
	grassQuality = "high", // Default to high quality
}: GroundDecorationProps) {
	const grassInstancedMeshRef = useRef<THREE.InstancedMesh>(null);

	// Get quality configuration
	const qualityConfig = useMemo(
		() => getGrassConfig(grassQuality),
		[grassQuality],
	);

	// Frustum culling for trees - same settings as scene
	const { shouldRenderObject } = useFrustumCulling({
		maxDistance: 150,
		useFrustumCheck: true,
	});

	// Initialize trees with health data on first mount
	useEffect(() => {
		if (trees && trees.length === 0 && onTreesUpdate) {
			const mapSize = 900;
			const treeCount = 100;
			const initialTrees: TreeData[] = [];

			for (let i = 0; i < treeCount; i++) {
				const modelIndex = Math.floor(Math.random() * 9); // Random variant from 0-8
				const position = new THREE.Vector3(
					(Math.random() - 0.5) * mapSize,
					0,
					(Math.random() - 0.5) * mapSize,
				);
				const rotation = new THREE.Euler(0, Math.random() * Math.PI * 2, 0);
				// Scale for pixel trees (block-based, so larger scale than FBX)
				const scale = 0.8 + Math.random() * 0.4; // 0.8 to 1.2

				initialTrees.push({
					id: `tree-${Date.now()}-${i}`,
					x: position.x,
					z: position.z,
					radius: 2.5, // Slightly larger collision for pixel trees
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

	// Custom grass material with wind animation and color gradients
	const { material: grassMaterial, materialRef } = useGrassMaterial({
		...DEFAULT_GRASS_MATERIAL_CONFIG,
		// Disable wind animation if quality is low
		windSpeed: qualityConfig.windEnabled
			? DEFAULT_GRASS_MATERIAL_CONFIG.windSpeed
			: 0,
		windStrength: qualityConfig.windEnabled
			? DEFAULT_GRASS_MATERIAL_CONFIG.windStrength
			: 0,
	});

	// Create grass blade geometry based on quality setting
	const grassGeometry = useMemo(() => {
		switch (qualityConfig.bladeComplexity) {
			case "simple":
				return createGrassBladeGeometry();
			case "cross":
				return createCrossGrassBladeGeometry();
			case "clump":
				return createGrassClumpGeometry(3);
			default:
				return createCrossGrassBladeGeometry();
		}
	}, [qualityConfig.bladeComplexity]);

	// Pre-compute all transformations with quality-based count
	const { grassCount, grassTransforms } = useMemo(() => {
		const mapSize = 900;
		const grassCount = qualityConfig.instanceCount; // Quality-based instance count

		const grassTransforms = [];

		// Generate grass transforms with better distribution
		for (let i = 0; i < grassCount; i++) {
			const matrix = new THREE.Matrix4();
			const position = new THREE.Vector3(
				(Math.random() - 0.5) * mapSize,
				0,
				(Math.random() - 0.5) * mapSize,
			);
			const rotation = new THREE.Euler(0, Math.random() * Math.PI * 2, 0);
			// Taller, more realistic grass blades
			const scale = new THREE.Vector3(
				0.8 + Math.random() * 0.4, // Width variation
				1.2 + Math.random() * 0.6, // Height variation (1.2 to 1.8)
				0.8 + Math.random() * 0.4, // Depth variation
			);
			matrix.compose(
				position,
				new THREE.Quaternion().setFromEuler(rotation),
				scale,
			);
			grassTransforms.push(matrix);
		}

		return { grassCount, grassTransforms };
	}, [qualityConfig.instanceCount]);

	// Set grass instance matrices on mount
	useEffect(() => {
		if (grassInstancedMeshRef.current) {
			grassTransforms.forEach((matrix, i) => {
				grassInstancedMeshRef.current?.setMatrixAt(i, matrix);
			});
			grassInstancedMeshRef.current.instanceMatrix.needsUpdate = true;

			// IMPORTANT: Compute bounding sphere for frustum culling to work correctly
			// Without this, the instanced mesh may be culled incorrectly
			grassInstancedMeshRef.current.computeBoundingSphere();
			grassInstancedMeshRef.current.frustumCulled = false; // Disable for now to prevent disappearing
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
			{/* Enhanced grass with custom shaders and wind animation */}
			<instancedMesh
				ref={grassInstancedMeshRef}
				args={[grassGeometry, grassMaterial, grassCount]}
				castShadow={qualityConfig.shadowsEnabled}
				receiveShadow={qualityConfig.shadowsEnabled}
			>
				{/* Material is passed via args, but we need the ref for animation */}
				<primitive object={grassMaterial} ref={materialRef} attach="material" />
			</instancedMesh>

			{/* Trees - Minecraft-style pixel trees */}
			{trees &&
				trees.length > 0 &&
				trees
					.filter(
						(tree) =>
							shouldRenderObject(tree.position, tree.radius).shouldRender,
					)
					.map((tree) => {
						// Check if this tree is being targeted
						const isTargeted = targetedTreeId === tree.id;
						const canCut = equippedWeapon === "axe" && isTargeted;

						// Calculate health bar height based on tree scale
						// PixelTrees are roughly 7 blocks tall (6 trunk + leaves)
						const treeHeight = 7 * tree.scale;
						const healthBarHeight = treeHeight + 1;

						return (
							<group key={tree.id}>
								<AnimatedPixelTree
									position={[tree.x, 0, tree.z]}
									rotation={[tree.rotation.x, tree.rotation.y, tree.rotation.z]}
									scale={tree.scale}
									variant={tree.modelIndex}
									lastDamageTime={tree.lastDamageTime}
									treeId={tree.id}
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
							</group>
						);
					})}
		</group>
	);
}
