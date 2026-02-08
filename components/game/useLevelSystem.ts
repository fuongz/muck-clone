import { useState, useCallback } from "react";

export interface PlayerLevel {
	level: number;
	currentXP: number;
	xpToNextLevel: number;
	totalXP: number;
	bonusStats: {
		healthBonus: number;
		damageBonus: number;
		speedBonus: number;
	};
}

// Calculate XP needed for next level (exponential curve)
function calculateXPForLevel(level: number): number {
	return Math.floor(100 * Math.pow(1.5, level - 1));
}

// Calculate total bonus stats based on level
function calculateBonusStats(level: number) {
	return {
		healthBonus: (level - 1) * 10, // +10 HP per level
		damageBonus: (level - 1) * 2, // +2 damage per level
		speedBonus: (level - 1) * 0.05, // +5% speed per level
	};
}

export function useLevelSystem(initialLevel: number = 1) {
	const [playerLevel, setPlayerLevel] = useState<PlayerLevel>({
		level: initialLevel,
		currentXP: 0,
		xpToNextLevel: calculateXPForLevel(initialLevel),
		totalXP: 0,
		bonusStats: calculateBonusStats(initialLevel),
	});

	const [levelUpQueue, setLevelUpQueue] = useState<number[]>([]);

	// Add XP and handle level ups
	const addXP = useCallback((amount: number) => {
		setPlayerLevel((prev) => {
			let newCurrentXP = prev.currentXP + amount;
			let newTotalXP = prev.totalXP + amount;
			let newLevel = prev.level;
			let newXPToNextLevel = prev.xpToNextLevel;
			const levelsGained: number[] = [];

			// Check for level ups (can level up multiple times)
			while (newCurrentXP >= newXPToNextLevel) {
				newCurrentXP -= newXPToNextLevel;
				newLevel++;
				levelsGained.push(newLevel);
				newXPToNextLevel = calculateXPForLevel(newLevel);
			}

			// Queue level up notifications
			if (levelsGained.length > 0) {
				setLevelUpQueue((queue) => [...queue, ...levelsGained]);
			}

			return {
				level: newLevel,
				currentXP: newCurrentXP,
				xpToNextLevel: newXPToNextLevel,
				totalXP: newTotalXP,
				bonusStats: calculateBonusStats(newLevel),
			};
		});
	}, []);

	// Clear level up notification
	const clearLevelUp = useCallback(() => {
		setLevelUpQueue((queue) => queue.slice(1));
	}, []);

	return {
		playerLevel,
		addXP,
		levelUpQueue,
		clearLevelUp,
	};
}
