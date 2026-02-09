/**
 * Game state validation utilities
 * Validates data loaded from IndexedDB to prevent malicious data injection
 */

import type { GameState } from "./indexed-db";

/**
 * Validates if a value is a safe number within expected bounds
 */
function isValidNumber(
	value: unknown,
	min = 0,
	max = Number.MAX_SAFE_INTEGER,
): boolean {
	return (
		typeof value === "number" &&
		!Number.isNaN(value) &&
		Number.isFinite(value) &&
		value >= min &&
		value <= max
	);
}

/**
 * Validates if a value is a safe string
 */
function isValidString(value: unknown, maxLength = 1000): boolean {
	return (
		typeof value === "string" &&
		value.length <= maxLength &&
		!value.includes("<script") && // Basic XSS prevention
		!value.includes("javascript:") // Prevent javascript: URLs
	);
}

/**
 * Validates inventory object
 */
function isValidInventory(inventory: unknown): boolean {
	if (!inventory || typeof inventory !== "object") {
		return false;
	}

	// Check all keys and values are valid
	for (const [key, value] of Object.entries(inventory)) {
		if (!isValidString(key, 100)) {
			return false;
		}
		if (!isValidNumber(value, 0, 999999)) {
			return false;
		}
	}

	return true;
}

/**
 * Validates inventory slot item
 */
function isValidSlotItem(item: unknown): boolean {
	if (item === null) {
		return true;
	}

	if (typeof item !== "object" || item === null) {
		return false;
	}

	const itemObj = item as Record<string, unknown>;

	// Validate required fields
	if (
		!isValidString(itemObj.id, 100) ||
		!isValidString(itemObj.type, 50) ||
		!isValidString(itemObj.name, 100) ||
		!isValidString(itemObj.icon, 10) ||
		!isValidNumber(itemObj.quantity, 1, 999999)
	) {
		return false;
	}

	// Only allow known item types
	const validTypes = ["sword", "pickaxe", "axe", "wood", "stone", "dirt"];
	if (!validTypes.includes(itemObj.type as string)) {
		return false;
	}

	return true;
}

/**
 * Validates inventory slots array
 */
function isValidInventorySlots(slots: unknown): boolean {
	if (!Array.isArray(slots)) {
		return false;
	}

	// Must have exactly 100 slots (10x10 grid)
	if (slots.length !== 100) {
		return false;
	}

	for (const slot of slots) {
		if (typeof slot !== "object" || slot === null) {
			return false;
		}

		const slotObj = slot as Record<string, unknown>;

		if (!isValidNumber(slotObj.index, 0, 99)) {
			return false;
		}

		if (!isValidSlotItem(slotObj.item)) {
			return false;
		}
	}

	return true;
}

/**
 * Validates equipped weapon
 */
function isValidWeapon(weapon: unknown): boolean {
	const validWeapons = ["empty", "sword", "pickaxe", "axe"];
	return typeof weapon === "string" && validWeapons.includes(weapon);
}

/**
 * Validates player stats object
 */
function isValidPlayerStats(stats: unknown): boolean {
	if (!stats || typeof stats !== "object") {
		return true; // Stats are optional
	}

	const statsObj = stats as Record<string, unknown>;

	return (
		isValidNumber(statsObj.health, 0, 1000) &&
		isValidNumber(statsObj.maxHealth, 1, 1000) &&
		isValidNumber(statsObj.stamina, 0, 1000) &&
		isValidNumber(statsObj.maxStamina, 1, 1000) &&
		isValidNumber(statsObj.hunger, 0, 100) &&
		isValidNumber(statsObj.maxHunger, 1, 100) &&
		isValidNumber(statsObj.experience, 0, 999999) &&
		isValidNumber(statsObj.level, 1, 100)
	);
}

/**
 * Validates the entire game state object
 */
export function validateGameState(state: unknown): state is GameState {
	if (!state || typeof state !== "object") {
		console.warn("Invalid game state: not an object");
		return false;
	}

	const stateObj = state as Record<string, unknown>;

	// Validate required fields
	if (!isValidInventory(stateObj.inventory)) {
		console.warn("Invalid game state: invalid inventory");
		return false;
	}

	if (!isValidInventorySlots(stateObj.inventorySlots)) {
		console.warn("Invalid game state: invalid inventory slots");
		return false;
	}

	if (!isValidWeapon(stateObj.equippedWeapon)) {
		console.warn("Invalid game state: invalid equipped weapon");
		return false;
	}

	if (!isValidNumber(stateObj.equippedSlotIndex, 0, 99)) {
		console.warn("Invalid game state: invalid equipped slot index");
		return false;
	}

	// Validate optional fields
	if (stateObj.playerStats !== undefined) {
		if (!isValidPlayerStats(stateObj.playerStats)) {
			console.warn("Invalid game state: invalid player stats");
			return false;
		}
	}

	if (stateObj.lastSaved !== undefined) {
		if (!isValidString(stateObj.lastSaved, 100)) {
			console.warn("Invalid game state: invalid lastSaved timestamp");
			return false;
		}

		// Validate it's a valid ISO date string
		try {
			const date = new Date(stateObj.lastSaved as string);
			if (Number.isNaN(date.getTime())) {
				console.warn("Invalid game state: lastSaved is not a valid date");
				return false;
			}
		} catch {
			console.warn("Invalid game state: lastSaved parsing failed");
			return false;
		}
	}

	return true;
}

/**
 * Sanitizes game state by removing any invalid or suspicious data
 */
export function sanitizeGameState(state: GameState): GameState {
	// Deep clone to avoid mutations
	const sanitized = JSON.parse(JSON.stringify(state)) as GameState;

	// Ensure all numbers are within safe bounds
	if (sanitized.playerStats) {
		sanitized.playerStats.health = Math.max(
			0,
			Math.min(1000, sanitized.playerStats.health),
		);
		sanitized.playerStats.maxHealth = Math.max(
			1,
			Math.min(1000, sanitized.playerStats.maxHealth),
		);
		sanitized.playerStats.stamina = Math.max(
			0,
			Math.min(1000, sanitized.playerStats.stamina),
		);
		sanitized.playerStats.maxStamina = Math.max(
			1,
			Math.min(1000, sanitized.playerStats.maxStamina),
		);
		sanitized.playerStats.hunger = Math.max(
			0,
			Math.min(100, sanitized.playerStats.hunger),
		);
		sanitized.playerStats.maxHunger = Math.max(
			1,
			Math.min(100, sanitized.playerStats.maxHunger),
		);
		sanitized.playerStats.experience = Math.max(
			0,
			Math.min(999999, sanitized.playerStats.experience),
		);
		sanitized.playerStats.level = Math.max(
			1,
			Math.min(100, sanitized.playerStats.level),
		);
	}

	return sanitized;
}
