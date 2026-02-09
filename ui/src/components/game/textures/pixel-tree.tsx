import { useLoader } from "@react-three/fiber";
import { FBXLoader } from "three-stdlib";

interface PixelTreeProps {
	position: [number, number, number];
	rotation?: [number, number, number];
	scale?: number;
	variant?: number; // 0-4 for different birch tree models
}

export function PixelTree({
	position,
	rotation = [0, 0, 0],
	scale = 1,
	variant = 0,
}: PixelTreeProps) {
	// Map variant to birch tree models (1-5)
	const treeNumber = (variant % 5) + 1;
	const treePath = `/assets/tree/BirchTree_${treeNumber}.fbx`;

	const fbx = useLoader(FBXLoader, treePath);

	return (
		<primitive
			object={fbx.clone()}
			position={position}
			rotation={rotation}
			scale={scale * 0.01}
			castShadow
			receiveShadow
		/>
	);
}
