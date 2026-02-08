import { useCallback } from "react";
import {
	clearGameState,
	type GameState,
	getGameState,
	saveGameState,
} from "@/lib/indexed-db";

/**
 * Hook for manually managing game state in IndexedDB
 */
export function useGameStorage() {
	const loadState = useCallback(async () => {
		try {
			return await getGameState();
		} catch (error) {
			console.error("Failed to load game state:", error);
			return null;
		}
	}, []);

	const saveState = useCallback(async (state: Partial<GameState>) => {
		try {
			await saveGameState(state);
			return true;
		} catch (error) {
			console.error("Failed to save game state:", error);
			return false;
		}
	}, []);

	const clearState = useCallback(async () => {
		try {
			await clearGameState();
			return true;
		} catch (error) {
			console.error("Failed to clear game state:", error);
			return false;
		}
	}, []);

	return {
		loadState,
		saveState,
		clearState,
	};
}
