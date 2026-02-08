"use client";

import { useEffect } from "react";
import type { WeaponType } from "@/types";
import { useGameContext } from "./../context";
import { WEAPONS } from "../states/weapon";
import { PixelAxe, PixelPickaxe, PixelSword, PixelWood } from "./pixel-icons";

// Hotbar with 10 slots (keys 1-0)
const HOTBAR_SIZE = 10;

export function EquipmentHUD() {
	const {
		equippedWeapon,
		setEquippedWeapon,
		isInventoryOpen,
		inventorySlots,
		equippedSlotIndex,
		setEquippedSlotIndex,
	} = useGameContext();

	useEffect(() => {
		const handleKeyPress = (e: KeyboardEvent) => {
			// Prevent hotbar switching when inventory is open or typing
			if (
				isInventoryOpen ||
				document.activeElement?.tagName === "INPUT" ||
				document.activeElement?.tagName === "TEXTAREA"
			) {
				return;
			}

			// Handle keys 1-9 and 0 (0 maps to slot 9)
			const key = e.key;
			if (key >= "1" && key <= "9") {
				const slotIndex = parseInt(key, 10) - 1;
				setEquippedSlotIndex(slotIndex);
				// Update equipped weapon based on the item in that slot
				const item = inventorySlots[slotIndex]?.item;
				if (
					item &&
					(item.type === "sword" ||
						item.type === "pickaxe" ||
						item.type === "axe")
				) {
					setEquippedWeapon(item.type);
				} else {
					setEquippedWeapon("empty");
				}
			} else if (key === "0") {
				const slotIndex = 9;
				setEquippedSlotIndex(slotIndex);
				const item = inventorySlots[slotIndex]?.item;
				if (
					item &&
					(item.type === "sword" ||
						item.type === "pickaxe" ||
						item.type === "axe")
				) {
					setEquippedWeapon(item.type);
				} else {
					setEquippedWeapon("empty");
				}
			}
		};

		window.addEventListener("keydown", handleKeyPress);
		return () => {
			window.removeEventListener("keydown", handleKeyPress);
		};
	}, [
		setEquippedWeapon,
		isInventoryOpen,
		inventorySlots,
		setEquippedSlotIndex,
	]);

	// Get first 10 slots from inventory as hotbar
	const hotbarSlots = inventorySlots.slice(0, HOTBAR_SIZE);

	return (
		<div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none">
			{/* Hotbar Grid */}
			<div className="flex gap-1 bg-stone-900/80 p-2 rounded-lg border-2 border-stone-700">
				{hotbarSlots.map((slot) => {
					const item = slot.item;
					const isEquipped = slot.index === equippedSlotIndex;
					const keyBind = slot.index === 9 ? "0" : (slot.index + 1).toString();

					return (
						<button
							key={slot.index}
							type="button"
							onClick={() => {
								setEquippedSlotIndex(slot.index);
								if (
									item &&
									(item.type === "sword" ||
										item.type === "pickaxe" ||
										item.type === "axe")
								) {
									setEquippedWeapon(item.type);
								} else {
									setEquippedWeapon("empty");
								}
							}}
							className={`
                relative w-14 h-14 rounded border-2 transition-all pointer-events-auto cursor-pointer
                ${
									isEquipped
										? "border-amber-400 bg-amber-900/60 scale-110 shadow-lg shadow-amber-500/30"
										: item
											? "border-stone-600 bg-stone-800/60 hover:border-stone-500"
											: "border-stone-700 bg-stone-900/40"
								}
              `}
							style={{ imageRendering: "pixelated" }}
						>
							{/* Key binding indicator */}
							<div className="absolute -top-1 -left-1 w-5 h-5 bg-stone-950 border border-stone-600 rounded-sm flex items-center justify-center text-[10px] font-bold text-amber-200">
								{keyBind}
							</div>

							{/* Item icon - Pixel Art */}
							{item ? (
								<div className="w-full h-full p-1 flex items-center justify-center">
									{item.type === "sword" && <PixelSword />}
									{item.type === "pickaxe" && <PixelPickaxe />}
									{item.type === "axe" && <PixelAxe />}
									{item.type === "wood" && <PixelWood />}
								</div>
							) : (
								<div className="w-full h-full flex items-center justify-center text-stone-700 text-xl font-bold">
									·
								</div>
							)}

							{/* Equipment indicator for equipped item */}
							{isEquipped && (
								<div className="absolute inset-0 border-2 border-amber-300 rounded pointer-events-none" />
							)}

							{/* Item quantity */}
							{item && item.quantity > 1 && (
								<div className="absolute bottom-0.5 right-0.5 bg-stone-950 text-amber-100 text-xs font-bold px-1 py-0.5 rounded border border-stone-700">
									{item.quantity}
								</div>
							)}

							{/* Hover tooltip for items */}
							{item && (
								<div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-stone-950 text-amber-100 text-xs rounded opacity-0 hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-stone-700">
									{item.name}
									{(item.type === "sword" ||
										item.type === "pickaxe" ||
										item.type === "axe") && (
										<div className="text-stone-400 text-[10px]">
											DMG: {WEAPONS[item.type as WeaponType].damage}
										</div>
									)}
								</div>
							)}
						</button>
					);
				})}
			</div>

			{/* Current equipped item display */}
			<div className="mt-2 text-center">
				<div className="inline-block bg-stone-950/90 text-amber-100 text-xs font-bold px-3 py-1 rounded border border-stone-700">
					{inventorySlots[equippedSlotIndex]?.item?.name || "Empty Hand"}
				</div>
			</div>

			{/* Hotbar help text */}
			<div className="mt-1 text-center text-stone-400 text-[10px]">
				Press <span className="text-amber-400 font-bold">1-0</span> to switch
				equipment
			</div>
		</div>
	);
}
