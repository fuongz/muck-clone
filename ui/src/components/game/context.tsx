"use client";

import type React from "react";
import { createContext, useContext, useState } from "react";
import type { WeaponType } from "@/types";

interface GameContextType {
	inventory: Record<string, number>;
	addItem: (item: string, amount: number) => void;
	removeItem: (item: string, amount: number) => void;
	canCraft: (recipe: Record<string, number>) => boolean;
	craft: (
		recipe: Record<string, number>,
		output: Record<string, number>,
	) => void;
	equippedWeapon: WeaponType;
	setEquippedWeapon: (weapon: WeaponType) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameContextProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [inventory, setInventory] = useState<Record<string, number>>({
		wood: 0,
		stone: 0,
		dirt: 0,
		wood_log: 0,
		stone_pickaxe: 0,
		wooden_axe: 0,
	});

	const [equippedWeapon, setEquippedWeapon] = useState<WeaponType>("sword");

	const addItem = (item: string, amount: number) => {
		setInventory((prev) => ({
			...prev,
			[item]: (prev[item] || 0) + amount,
		}));
	};

	const removeItem = (item: string, amount: number) => {
		setInventory((prev) => ({
			...prev,
			[item]: Math.max(0, (prev[item] || 0) - amount),
		}));
	};

	const canCraft = (recipe: Record<string, number>) => {
		return Object.entries(recipe).every(
			([item, required]) => (inventory[item] || 0) >= required,
		);
	};

	const craft = (
		recipe: Record<string, number>,
		output: Record<string, number>,
	) => {
		if (!canCraft(recipe)) return;

		Object.entries(recipe).forEach(([item, amount]) => {
			removeItem(item, amount);
		});

		Object.entries(output).forEach(([item, amount]) => {
			addItem(item, amount);
		});
	};

	return (
		<GameContext.Provider
			value={{
				inventory,
				addItem,
				removeItem,
				canCraft,
				craft,
				equippedWeapon,
				setEquippedWeapon,
			}}
		>
			{children}
		</GameContext.Provider>
	);
}

export function useGameContext() {
	const context = useContext(GameContext);
	if (!context) {
		throw new Error("useGameContext must be used within GameContextProvider");
	}
	return context;
}
