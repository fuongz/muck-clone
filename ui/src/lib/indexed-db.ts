/**
 * IndexedDB utility for persisting game state
 */

import { sanitizeGameState, validateGameState } from "./game-state-validator";

const DB_NAME = "muck-game-db";
const DB_VERSION = 1;
const STORE_NAME = "game-state";

export interface GameState {
	inventory: Record<string, number>;
	inventorySlots: Array<{
		index: number;
		item: {
			id: string;
			type: string;
			name: string;
			icon: string;
			quantity: number;
		} | null;
	}>;
	equippedWeapon: string;
	equippedSlotIndex: number;
	playerStats?: {
		health: number;
		maxHealth: number;
		stamina: number;
		maxStamina: number;
		hunger: number;
		maxHunger: number;
		experience: number;
		level: number;
	};
	lastSaved: string;
}

/**
 * Open or create the IndexedDB database
 */
function openDB(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION);

		request.onerror = () => {
			reject(new Error("Failed to open IndexedDB"));
		};

		request.onsuccess = () => {
			resolve(request.result);
		};

		request.onupgradeneeded = (event) => {
			const db = (event.target as IDBOpenDBRequest).result;

			// Create object store if it doesn't exist
			if (!db.objectStoreNames.contains(STORE_NAME)) {
				db.createObjectStore(STORE_NAME);
			}
		};
	});
}

/**
 * Save game state to IndexedDB
 */
export async function saveGameState(state: Partial<GameState>): Promise<void> {
	try {
		// Get existing state first (before opening transaction)
		const existingState = await getGameState();

		// Merge with new state
		const mergedState: GameState = {
			inventory: {},
			inventorySlots: [],
			equippedWeapon: "empty",
			equippedSlotIndex: 0,
			...existingState,
			...state,
			lastSaved: new Date().toISOString(),
		};

		// Now open transaction and save
		const db = await openDB();
		const transaction = db.transaction(STORE_NAME, "readwrite");
		const store = transaction.objectStore(STORE_NAME);
		const request = store.put(mergedState, "current");

		return new Promise((resolve, reject) => {
			request.onsuccess = () => {
				console.log("Game state saved to IndexedDB");
				resolve();
			};
			request.onerror = () => {
				reject(new Error("Failed to save game state"));
			};
		});
	} catch (error) {
		console.error("Error saving to IndexedDB:", error);
		throw error;
	}
}

/**
 * Load game state from IndexedDB with validation
 */
export async function getGameState(): Promise<GameState | null> {
	try {
		const db = await openDB();
		const transaction = db.transaction(STORE_NAME, "readonly");
		const store = transaction.objectStore(STORE_NAME);
		const request = store.get("current");

		return new Promise((resolve, reject) => {
			request.onsuccess = () => {
				const state = request.result as GameState | undefined;
				if (state) {
					// Validate the loaded state to prevent malicious data
					if (!validateGameState(state)) {
						console.error(
							"Invalid game state detected in IndexedDB. Rejecting load.",
						);
						resolve(null);
						return;
					}

					// Sanitize the state to ensure all values are within safe bounds
					const sanitizedState = sanitizeGameState(state);
					console.log("Game state loaded and validated from IndexedDB");
					resolve(sanitizedState);
				} else {
					resolve(null);
				}
			};
			request.onerror = () => {
				reject(new Error("Failed to load game state"));
			};
		});
	} catch (error) {
		console.error("Error loading from IndexedDB:", error);
		return null;
	}
}

/**
 * Clear all game state from IndexedDB
 */
export async function clearGameState(): Promise<void> {
	try {
		const db = await openDB();
		const transaction = db.transaction(STORE_NAME, "readwrite");
		const store = transaction.objectStore(STORE_NAME);
		const request = store.delete("current");

		return new Promise((resolve, reject) => {
			request.onsuccess = () => {
				console.log("Game state cleared from IndexedDB");
				resolve();
			};
			request.onerror = () => {
				reject(new Error("Failed to clear game state"));
			};
		});
	} catch (error) {
		console.error("Error clearing IndexedDB:", error);
		throw error;
	}
}

/**
 * Check if IndexedDB is supported
 */
export function isIndexedDBSupported(): boolean {
	return typeof window !== "undefined" && "indexedDB" in window;
}
