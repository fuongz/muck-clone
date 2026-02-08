export type WeaponType = "sword" | "pickaxe" | "axe" | "empty";

export interface WeaponConfig {
	name: string;
	type: WeaponType;
	damage: number;
	attackSpeed: number;
}
