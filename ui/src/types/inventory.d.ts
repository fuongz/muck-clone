export type ItemType = "sword" | "pickaxe" | "axe" | "wood" | "empty";

export interface InventoryItem {
	id: string;
	type: ItemType;
	name: string;
	icon: string;
	quantity: number;
}

export interface InventorySlot {
	index: number;
	item: InventoryItem | null;
}
