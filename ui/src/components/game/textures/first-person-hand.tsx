"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { type Group, Vector3 } from "three";
import { useGameContext } from "../context";
import { AxeModel, PickaxeModel, SwordModel } from "./weapons";

export function FirstPersonHand() {
	const { camera } = useThree();
	const { equippedWeapon } = useGameContext();
	const handGroupRef = useRef<Group>(null);
	const swingRef = useRef(0);
	const attackAnimRef = useRef(0);
	const isAttackingRef = useRef(false);

	useEffect(() => {
		const handleMouseDown = (e: MouseEvent) => {
			if (document.pointerLockElement && e.button === 0) {
				// Trigger attack animation (stamina doesn't affect fighting)
				isAttackingRef.current = true;
				attackAnimRef.current = 0;
			}
		};

		window.addEventListener("mousedown", handleMouseDown);
		return () => {
			window.removeEventListener("mousedown", handleMouseDown);
		};
	}, []);

	useFrame(() => {
		if (!handGroupRef.current) return;

		// Position weapon in front of camera (bottom right of screen in first person)
		let offsetX = 0.8;
		let offsetY = -0.5;
		let offsetZ = -1.2;

		// Attack animation (slower for more realistic combat)
		if (isAttackingRef.current) {
			attackAnimRef.current += 0.15; // Reduced from 0.15 for slower attacks
			const progress = Math.min(attackAnimRef.current, 1);

			// Swing from right to left (adjusted for weapon-only view)
			offsetX = 0.35 - progress * 0.7;
			offsetY = -0.2 + Math.sin(progress * Math.PI) * 0.4;
			offsetZ = -0.7 + Math.sin(progress * Math.PI) * 0.15;

			if (attackAnimRef.current >= 1) {
				isAttackingRef.current = false;
				attackAnimRef.current = 0;
			}
		}

		const offset = new Vector3(offsetX, offsetY, offsetZ);
		offset.applyQuaternion(camera.quaternion);
		handGroupRef.current.position.copy(camera.position).add(offset);

		// Align weapon with camera
		handGroupRef.current.quaternion.copy(camera.quaternion);

		// Add attack rotation (more pronounced without hand)
		if (isAttackingRef.current) {
			const rotationAmount = attackAnimRef.current * Math.PI * 0.6;
			handGroupRef.current.rotateZ(-rotationAmount);
			handGroupRef.current.rotateX(attackAnimRef.current * 0.3);
		}

		// Slight bobbing animation when moving (only if not attacking)
		if (!isAttackingRef.current) {
			swingRef.current += 0.02;
			const bobAmount = Math.sin(swingRef.current) * 0.02;
			handGroupRef.current.position.y += bobAmount;
		}
	});

	return (
		<group ref={handGroupRef}>
			{/* Only show weapon if not empty (hand removed) */}
			{equippedWeapon !== "empty" && (
				<>
					{/* Weapon - switches based on equipped weapon */}
					{equippedWeapon === "sword" && <SwordModel />}
					{equippedWeapon === "pickaxe" && <PickaxeModel />}
					{equippedWeapon === "axe" && <AxeModel />}
				</>
			)}
		</group>
	);
}
