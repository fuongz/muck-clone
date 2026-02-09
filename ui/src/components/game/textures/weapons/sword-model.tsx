"use client";

import { useLoader } from "@react-three/fiber";
import { FBXLoader } from "three-stdlib";

export function SwordModel() {
	const fbx = useLoader(FBXLoader, "/assets/rpg/Sword.fbx");

	return (
		<primitive
			object={fbx.clone()}
			scale={0.01}
			position={[0.05, -0.5, 0.05]}
			rotation={[Math.PI * 0.05, Math.PI * 0.6, -Math.PI * 0.1]}
		/>
	);
}
