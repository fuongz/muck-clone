"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FBXLoader } from "three-stdlib";

export default function GroundDecoration() {
	const grassInstancedMeshRef = useRef<THREE.InstancedMesh>(null);
	const [treeModels, setTreeModels] = useState<THREE.Group[]>([]);

	// Load all tree FBX models
	useEffect(() => {
		const loader = new FBXLoader();
		const treeVariants = [
			"Tree 1.1/Tree1.1.fbx",
			"Tree 1.2/Tree1.2.fbx",
			"Tree 1.3/Tree1.3.fbx",
			"Tree 2.1/Tree2.1.fbx",
			"Tree 2.2/Tree2.2.fbx",
			"Tree 2.3/Tree2.3.fbx",
			"Tree 3.1/Tree3.1.fbx",
			"Tree 3.2/Tree3.2.fbx",
			"Tree 3.3/Tree3.3.fbx",
		];

		const loadedModels: THREE.Group[] = [];
		let loadedCount = 0;

		treeVariants.forEach((variant, index) => {
			loader.load(
				`/textures/${variant}`,
				(fbx) => {
					// Enable shadows
					fbx.traverse((child) => {
						if ((child as THREE.Mesh).isMesh) {
							child.castShadow = true;
							child.receiveShadow = true;
						}
					});
					loadedModels[index] = fbx;
					loadedCount++;

					// Once all models are loaded, update state
					if (loadedCount === treeVariants.length) {
						setTreeModels(loadedModels);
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
			const matrix = new THREE.Matrix4();
			const position = new THREE.Vector3(
				(Math.random() - 0.5) * mapSize,
				0.5, // Position trees on the ground level
				(Math.random() - 0.5) * mapSize,
			);
			const rotation = new THREE.Euler(0, Math.random() * Math.PI * 2, 0);
			const scale = 0.01 + Math.random() * 0.005; // FBX models are typically large, scale them down
			const scaleVec = new THREE.Vector3(scale, scale, scale);
			matrix.compose(
				position,
				new THREE.Quaternion().setFromEuler(rotation),
				scaleVec,
			);
			treeTransforms.push({
				matrix,
				modelIndex: Math.floor(Math.random() * 9), // Random model from 0-8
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

	return (
		<group>
			{/* Dense grass carpet - instanced for performance */}
			<instancedMesh
				ref={grassInstancedMeshRef}
				args={[undefined, undefined, grassCount]}
			>
				<coneGeometry args={[1.5, 1, 10]} />
				<meshStandardMaterial color="#6ec96e" />
			</instancedMesh>

			{/* Trees - FBX models with random variants */}
			{treeModels.length > 0 &&
				treeTransforms.map((tree, index) => {
					const pos = new THREE.Vector3();
					const quat = new THREE.Quaternion();
					const scale = new THREE.Vector3();
					tree.matrix.decompose(pos, quat, scale);

					const selectedModel = treeModels[tree.modelIndex];
					if (!selectedModel) return null;

					return (
						<primitive
							key={`tree-${index}`}
							object={selectedModel.clone()}
							position={[pos.x, pos.y, pos.z]}
							quaternion={quat}
							scale={[scale.x, scale.y, scale.z]}
						/>
					);
				})}
		</group>
	);
}
