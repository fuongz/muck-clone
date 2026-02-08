export type WeaponType = "sword" | "pickaxe" | "axe";

export interface WeaponConfig {
	name: string;
	type: WeaponType;
	damage: number;
	attackSpeed: number;
}
