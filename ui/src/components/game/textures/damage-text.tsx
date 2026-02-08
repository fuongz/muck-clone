"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { Vector3 } from "three";
import * as THREE from "three";

export interface DamageTextData {
	id: string;
	damage: number;
	position: Vector3;
	createdAt: number;
}

interface DamageTextProps {
	data: DamageTextData;
	onComplete: (id: string) => void;
}

export function DamageText({ data, onComplete }: DamageTextProps) {
	const meshRef = useRef<THREE.Mesh>(null);
	const { camera } = useThree();
	const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);
	const startTime = useRef(Date.now());
	const duration = 1000; // 1 second animation

	// Create canvas texture with damage number
	useEffect(() => {
		const canvas = document.createElement("canvas");
		canvas.width = 128;
		canvas.height = 64;
		const context = canvas.getContext("2d");

		if (!context) return;

		// Clear canvas
		context.clearRect(0, 0, canvas.width, canvas.height);

		// Set font and style
		context.font = "bold 32px monospace";
		context.textAlign = "center";
		context.textBaseline = "middle";
		context.imageSmoothingEnabled = false;

		// Draw damage text with outline
		const damageText = `-${data.damage}`;

		// Black outline (thick)
		context.strokeStyle = "#000000";
		context.lineWidth = 6;
		context.strokeText(damageText, canvas.width / 2, canvas.height / 2);

		// Red fill
		context.fillStyle = "#FF0000";
		context.fillText(damageText, canvas.width / 2, canvas.height / 2);

		const canvasTexture = new THREE.CanvasTexture(canvas);
		canvasTexture.minFilter = THREE.NearestFilter;
		canvasTexture.magFilter = THREE.NearestFilter;
		setTexture(canvasTexture);

		return () => {
			canvasTexture.dispose();
		};
	}, [data.damage]);

	useFrame(() => {
		if (!meshRef.current) return;

		const elapsed = Date.now() - startTime.current;
		const progress = Math.min(elapsed / duration, 1);

		// Float upward
		const offsetY = progress * 2; // Float up 2 units
		meshRef.current.position.copy(data.position);
		meshRef.current.position.y += offsetY + 2; // Start above mob

		// Fade out
		const opacity = 1 - progress;
		if (meshRef.current.material instanceof THREE.MeshBasicMaterial) {
			meshRef.current.material.opacity = opacity;
		}

		// Scale up slightly then down (pop effect)
		const scale = progress < 0.3 ? 1 + progress : 1 + (1 - progress) * 0.3;
		meshRef.current.scale.setScalar(scale);

		// Billboard effect - always face camera
		meshRef.current.lookAt(camera.position);

		// Remove when done
		if (progress >= 1) {
			onComplete(data.id);
		}
	});

	if (!texture) return null;

	return (
		<mesh ref={meshRef} position={data.position}>
			<planeGeometry args={[1, 0.5]} />
			<meshBasicMaterial map={texture} transparent depthTest={false} />
		</mesh>
	);
}
