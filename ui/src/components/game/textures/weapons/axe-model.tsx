"use client";

import { useLoader } from "@react-three/fiber";
import { FBXLoader } from "three-stdlib";

export function AxeModel() {
	const fbx = useLoader(FBXLoader, "/assets/rpg/Axe_small.fbx");

	return (
		<primitive
			object={fbx.clone()}
			scale={0.01}
			position={[0.05, -0.1, 0.15]}
			rotation={[Math.PI * 0.05, Math.PI * 0.65, -Math.PI * 0]}
		/>
	);
}
