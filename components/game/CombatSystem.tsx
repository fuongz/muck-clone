"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { Vector3 } from "three";
import * as THREE from "three";

interface CombatSystemProps {
	playerPos: Vector3;
	onEnemyHit?: (position: Vector3, damage: number) => void;
	onAttackAttempat?: () => boolean; // Returns true if attack is allowed (stamina check)
}

export default function CombatSystem({
	playerPos,
	onEnemyHit,
	onAttackAttempt,
}: CombatSystemProps) {
	const { camera } = useThree();
	const raycaster = useRef(new THREE.Raycaster());
	const isAttackingRef = useRef(false);
	const attackCooldownRef = useRef(0);

	useEffect(() => {
		const handleMouseDown = () => {
			if (
				attackCooldownRef.current <= 0 &&
				document.pointerLockElement === document.documentElement
			) {
				// Check stamina if callback provided
				const canAttack = onAttackAttempt ? onAttackAttempt() : true;

				if (canAttack) {
					isAttackingRef.current = true;
					attackCooldownRef.current = 1.0; // 1s cooldown (1 attack per second)
				}
			}
		};

		window.addEventListener("mousedown", handleMouseDown);
		return () => window.removeEventListener("mousedown", handleMouseDown);
	}, [onAttackAttempt]);

	useFrame(() => {
		attackCooldownRef.current -= 0.016;

		if (isAttackingRef.current) {
			// Raycast forward from camera to detect enemies
			const direction = new THREE.Vector3(0, 0, -1);
			direction.applyQuaternion(camera.quaternion);

			raycaster.current.set(camera.position, direction);

			// Get all objects in scene and filter for enemies
			const objects = [];
			camera.parent?.traverse((obj) => {
				if (obj.userData?.isEnemy) {
					objects.push(obj);
				}
			});

			const intersects = raycaster.current.intersectObjects(objects);

			if (intersects.length > 0 && intersects[0].distance < 5) {
				// Hit detected
				const hitObject = intersects[0].object;
				const damage = 5 + Math.floor(Math.random() * 3); // 5-7 damage
				onEnemyHit?.(hitObject.position as Vector3, damage);

				// Visual feedback
				if (hitObject.material instanceof THREE.Material) {
					const originalColor =
						(hitObject.material as any).color?.getHex() || 0xffffff;
					(hitObject.material as any).color.setHex(0xff0000);
					setTimeout(() => {
						(hitObject.material as any).color.setHex(originalColor);
					}, 100);
				}
			}

			isAttackingRef.current = false;
		}
	});

	return null;
}
