import type { Vector3 } from "three";

export type ENEMY_TYPES = "villager" | "dog";
export type EnemyData = {
	id: string;
	position: Vector3;
	health: number;
	maxHealth: number;
	speed: number;
};
