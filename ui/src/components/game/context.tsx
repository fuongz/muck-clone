"use client";

import type React from "react";
import { createContext, useContext, useState } from "react";
import {
	getGameState,
	isIndexedDBSupported,
	saveGameState,
} from "@/lib/indexed-db";
import type { InventorySlot, WeaponType } from "@/types";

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
	inventorySlots: InventorySlot[];
	setInventorySlots: (slots: InventorySlot[]) => void;
	isInventoryOpen: boolean;
	setIsInventoryOpen: (isOpen: boolean) => void;
	moveItem: (fromIndex: number, toIndex: number) => void;
	equippedSlotIndex: number;
	setEquippedSlotIndex: (index: number) => void;
	saveGame: () => Promise<boolean>;
	loadGame: () => Promise<boolean>;
	startNewGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// Default inventory slots with starter items
const DEFAULT_INVENTORY_SLOTS: InventorySlot[] = [
	{
		index: 0,
		item: {
			id: "sword-1",
			type: "sword",
			name: "Sword",
			icon: "⚔️",
			quantity: 1,
		},
	},
	{
		index: 1,
		item: {
			id: "pickaxe-1",
			type: "pickaxe",
			name: "Pick Axe",
			icon: "⛏️",
			quantity: 1,
		},
	},
	{
		index: 2,
		item: {
			id: "axe-1",
			type: "axe",
			name: "Axe",
			icon: "🪓",
			quantity: 1,
		},
	},
	// Fill remaining 97 slots (total 100 for 10x10 grid)
	...Array.from({ length: 97 }, (_, i) => ({
		index: i + 3,
		item: null,
	})),
];

// Default initial inventory
const DEFAULT_INVENTORY: Record<string, number> = {
	wood: 0,
	stone: 0,
	dirt: 0,
	wood_log: 0,
	stone_pickaxe: 0,
	wooden_axe: 0,
};

export function GameContextProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [inventory, setInventory] =
		useState<Record<string, number>>(DEFAULT_INVENTORY);

	const [inventorySlots, setInventorySlots] = useState<InventorySlot[]>(
		DEFAULT_INVENTORY_SLOTS,
	);
	const [isInventoryOpen, setIsInventoryOpen] = useState(false);
	const [equippedSlotIndex, setEquippedSlotIndex] = useState(0); // First hotbar slot

	// Initialize equipped weapon based on first slot
	const firstSlotItem = DEFAULT_INVENTORY_SLOTS[0]?.item;
	const initialWeapon: WeaponType =
		firstSlotItem &&
		(firstSlotItem.type === "sword" ||
			firstSlotItem.type === "pickaxe" ||
			firstSlotItem.type === "axe")
			? firstSlotItem.type
			: "empty";
	const [equippedWeapon, setEquippedWeapon] =
		useState<WeaponType>(initialWeapon);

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

	const moveItem = (fromIndex: number, toIndex: number) => {
		if (fromIndex === toIndex) return;

		setInventorySlots((prevSlots) => {
			const newSlots = [...prevSlots];
			const fromItem = newSlots[fromIndex].item;
			const toItem = newSlots[toIndex].item;

			// Swap items
			newSlots[fromIndex] = { ...newSlots[fromIndex], item: toItem };
			newSlots[toIndex] = { ...newSlots[toIndex], item: fromItem };

			return newSlots;
		});
	};

	// Manual save game to IndexedDB
	const saveGame = async (): Promise<boolean> => {
		if (!isIndexedDBSupported()) {
			console.warn("IndexedDB is not supported in this browser");
			return false;
		}

		try {
			await saveGameState({
				inventory,
				inventorySlots,
				equippedWeapon,
				equippedSlotIndex,
			});
			return true;
		} catch (error) {
			console.error("Failed to save game:", error);
			return false;
		}
	};

	// Load game from IndexedDB
	const loadGame = async (): Promise<boolean> => {
		if (!isIndexedDBSupported()) {
			console.warn("IndexedDB is not supported in this browser");
			return false;
		}

		try {
			const savedState = await getGameState();
			if (savedState) {
				console.log("Loading game state from IndexedDB");
				if (savedState.inventory) setInventory(savedState.inventory);
				if (savedState.inventorySlots)
					setInventorySlots(savedState.inventorySlots);
				if (savedState.equippedWeapon)
					setEquippedWeapon(savedState.equippedWeapon as WeaponType);
				if (savedState.equippedSlotIndex !== undefined)
					setEquippedSlotIndex(savedState.equippedSlotIndex);
				return true;
			}
			return false;
		} catch (error) {
			console.error("Failed to load game:", error);
			return false;
		}
	};

	// Start a new game (reset to defaults)
	const startNewGame = () => {
		console.log("Starting new game");
		setInventory({ ...DEFAULT_INVENTORY });
		setInventorySlots([...DEFAULT_INVENTORY_SLOTS]);
		setEquippedWeapon(initialWeapon);
		setEquippedSlotIndex(0);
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
				inventorySlots,
				setInventorySlots,
				isInventoryOpen,
				setIsInventoryOpen,
				moveItem,
				equippedSlotIndex,
				setEquippedSlotIndex,
				saveGame,
				loadGame,
				startNewGame,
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
