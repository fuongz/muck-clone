"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FBXLoader } from "three-stdlib";

interface GroundDecorationProps {
	onTreePositionsUpdate?: (
		positions: Array<{ x: number; z: number; radius: number }>,
	) => void;
}

export function GroundDecoration({
	onTreePositionsUpdate,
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

	// Pre-compute all transformations
	const { grassCount, grassTransforms, treeTransforms } = useMemo(() => {
		const mapSize = 90;
		const grassCount = 80000; // Very dense grass carpet for realistic coverage
		const treeCount = 20;

		const grassTransforms = [];
		const treeTransforms = [];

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

		// Generate tree transforms with random model selection
		for (let i = 0; i < treeCount; i++) {
			const modelIndex = Math.floor(Math.random() * 9); // Random model from 0-8
			const position = new THREE.Vector3(
				(Math.random() - 0.5) * mapSize,
				0, // Will be adjusted based on bounding box
				(Math.random() - 0.5) * mapSize,
			);
			const rotation = new THREE.Euler(0, Math.random() * Math.PI * 2, 0);
			const scale = 0.01 + Math.random() * 0.005; // FBX models are typically large, scale them down

			treeTransforms.push({
				position,
				rotation,
				scale,
				modelIndex,
			});
		}

		return { grassCount, grassTransforms, treeTransforms };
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
		if (onTreePositionsUpdate && treeTransforms.length > 0) {
			const treeCollisions = treeTransforms.map((tree) => ({
				x: tree.position.x,
				z: tree.position.z,
				radius: 1.5, // Collision radius for trees
			}));
			onTreePositionsUpdate(treeCollisions);
		}
	}, [treeTransforms, onTreePositionsUpdate]);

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
				treeTransforms.map((tree, index) => {
					const selectedModel = treeModels[tree.modelIndex];
					if (!selectedModel) return null;

					// Get the bounding box for this model variant
					const boundingBox = treeBoundingBoxes[tree.modelIndex];

					// Calculate y offset to place tree on ground (y=0)
					// The bounding box min.y tells us how far below the origin the model extends
					const yOffset = -boundingBox.min.y * tree.scale;

					return (
						<primitive
							key={`tree-${
								// biome-ignore lint/suspicious/noArrayIndexKey: no need
								index
							}`}
							object={selectedModel.clone()}
							position={[tree.position.x, yOffset, tree.position.z]}
							rotation={[tree.rotation.x, tree.rotation.y, tree.rotation.z]}
							scale={tree.scale}
						/>
					);
				})}
		</group>
	);
}
