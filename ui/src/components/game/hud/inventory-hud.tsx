"use client";

import { useEffect, useState } from "react";
import { useGameContext } from "../context";
import { PixelAxe, PixelPickaxe, PixelSword, PixelWood } from "./pixel-icons";

export function InventoryHUD() {
	const { inventorySlots, isInventoryOpen, setIsInventoryOpen, moveItem } =
		useGameContext();
	const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
	const [draggedSlot, setDraggedSlot] = useState<number | null>(null);

	useEffect(() => {
		const handleKeyPress = (e: KeyboardEvent) => {
			// Prevent opening inventory when typing
			if (
				document.activeElement?.tagName === "INPUT" ||
				document.activeElement?.tagName === "TEXTAREA"
			) {
				return;
			}

			// Toggle inventory with 'I' key
			if (e.key.toLowerCase() === "i") {
				setIsInventoryOpen(!isInventoryOpen);
			}

			// Close with 'Escape' key
			if (e.key === "Escape" && isInventoryOpen) {
				setIsInventoryOpen(false);
			}
		};

		window.addEventListener("keydown", handleKeyPress);
		return () => {
			window.removeEventListener("keydown", handleKeyPress);
		};
	}, [isInventoryOpen, setIsInventoryOpen]);

	// Release pointer lock when inventory opens
	useEffect(() => {
		if (isInventoryOpen && document.pointerLockElement) {
			document.exitPointerLock();
		}
	}, [isInventoryOpen]);

	const handleDragStart = (index: number) => {
		setDraggedSlot(index);
	};

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
	};

	const handleDrop = (targetIndex: number) => {
		if (draggedSlot !== null && draggedSlot !== targetIndex) {
			moveItem(draggedSlot, targetIndex);
		}
		setDraggedSlot(null);
	};

	const handleDragEnd = () => {
		setDraggedSlot(null);
	};

	if (!isInventoryOpen) {
		return null;
	}

	return (
		<div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm pointer-events-auto z-50">
			<div
				className="bg-stone-800 border-4 border-stone-900 rounded-lg p-8 shadow-2xl"
				style={{ imageRendering: "pixelated" }}
			>
				{/* Header */}
				<div className="flex items-center justify-between mb-6">
					<h2 className="text-3xl font-bold text-amber-100 tracking-wider pixel-text">
						INVENTORY
					</h2>
					<button
						type="button"
						onClick={() => setIsInventoryOpen(false)}
						className="text-stone-400 hover:text-amber-100 text-2xl px-4 py-2 hover:bg-stone-700 rounded transition-colors font-bold"
					>
						✕
					</button>
				</div>

				{/* 10x10 Grid */}
				<div className="grid grid-cols-10 gap-2 mb-6">
					{inventorySlots.map((slot) => {
						const isSelected = selectedSlot === slot.index;
						const isEmpty = !slot.item;
						const isDragging = draggedSlot === slot.index;
						const isHotbar = slot.index < 10; // First row is hotbar

						return (
							<button
								key={slot.index}
								type="button"
								draggable={!isEmpty}
								onDragStart={() => handleDragStart(slot.index)}
								onDragOver={handleDragOver}
								onDrop={() => handleDrop(slot.index)}
								onDragEnd={handleDragEnd}
								onClick={() => setSelectedSlot(isSelected ? null : slot.index)}
								className={`
									relative w-14 h-14 rounded border-2 transition-all
									${
										isDragging
											? "opacity-50 scale-95"
											: isSelected
												? "border-amber-400 bg-amber-900/40 scale-105 shadow-lg shadow-amber-500/50"
												: isEmpty
													? "border-stone-600 bg-stone-900/60 hover:border-stone-500"
													: "border-stone-500 bg-stone-900/80 hover:border-stone-400"
									}
									${isHotbar ? "ring-1 ring-amber-600/30" : ""}
								`}
								style={{ imageRendering: "pixelated" }}
							>
								{/* Hotbar slot number */}
								{isHotbar && (
									<div className="absolute -top-1 -left-1 w-4 h-4 bg-stone-950 border border-amber-600 rounded-sm flex items-center justify-center text-[9px] font-bold text-amber-300">
										{slot.index === 9 ? "0" : slot.index + 1}
									</div>
								)}

								{slot.item ? (
									<>
										{/* Item Icon - Pixel Art */}
										<div className="p-1 flex items-center justify-center h-full">
											{slot.item.type === "sword" && <PixelSword />}
											{slot.item.type === "pickaxe" && <PixelPickaxe />}
											{slot.item.type === "axe" && <PixelAxe />}
											{slot.item.type === "wood" && <PixelWood />}
										</div>

										{/* Item Quantity */}
										{slot.item.quantity > 1 && (
											<div className="absolute bottom-0.5 right-0.5 bg-stone-950 text-amber-100 text-xs font-bold px-1 py-0.5 rounded border border-stone-700">
												{slot.item.quantity}
											</div>
										)}

										{/* Selection indicator */}
										{isSelected && (
											<div className="absolute inset-0 border-2 border-amber-300 rounded animate-pulse pointer-events-none" />
										)}
									</>
								) : (
									<div className="text-stone-700 text-2xl font-bold">+</div>
								)}
							</button>
						);
					})}
				</div>

				{/* Item Details Panel */}
				{selectedSlot !== null && inventorySlots[selectedSlot].item && (
					<div className="border-t-4 border-stone-700 pt-6 mt-6 bg-stone-900/40 p-4 rounded">
						<div className="text-amber-100">
							<h3 className="text-2xl font-bold mb-2 pixel-text">
								{inventorySlots[selectedSlot].item?.name}
							</h3>
							<div className="space-y-1 text-stone-300">
								<p className="text-sm">
									<span className="text-stone-400">Type:</span>{" "}
									<span className="text-amber-200 capitalize">
										{inventorySlots[selectedSlot].item?.type}
									</span>
								</p>
								<p className="text-sm">
									<span className="text-stone-400">Quantity:</span>{" "}
									<span className="text-amber-200">
										{inventorySlots[selectedSlot].item?.quantity}
									</span>
								</p>
							</div>
						</div>
					</div>
				)}

				{/* Footer Help Text */}
				<div className="text-center text-stone-400 text-sm mt-6">
					<div className="space-x-4 mb-2">
						<span>
							Press <span className="text-amber-400 font-bold">I</span> or{" "}
							<span className="text-amber-400 font-bold">ESC</span> to close
						</span>
					</div>
					<div className="text-xs text-stone-500">
						<span className="text-amber-500">Drag & drop</span> items to
						reorganize • First row syncs with hotbar
					</div>
				</div>
			</div>
		</div>
	);
}
