"use client";

import type { PlayerLevel } from "./../hooks";
import { Progress } from "../shared/progress";

interface LevelDisplayProps {
	playerLevel: PlayerLevel;
}

export function LevelDisplay({ playerLevel }: LevelDisplayProps) {
	const xpProgress = (playerLevel.currentXP / playerLevel.xpToNextLevel) * 100;

	return (
		<div className="fixed top-[280px] left-4 bg-black/70 backdrop-blur-sm border-2 border-yellow-600 rounded-lg p-4 min-w-[280px]">
			{/* Level Badge */}
			<div className="flex items-center gap-3 mb-3">
				<div className="bg-gradient-to-br from-yellow-500 to-yellow-700 rounded-full w-12 h-12 flex items-center justify-center border-2 border-yellow-400 shadow-lg">
					<span className="text-white font-bold text-lg">
						{playerLevel.level}
					</span>
				</div>
				<div className="flex-1">
					<h3 className="text-yellow-400 font-bold text-sm">
						LEVEL {playerLevel.level}
					</h3>
					<p className="text-gray-300 text-xs">
						{playerLevel.currentXP} / {playerLevel.xpToNextLevel} XP
					</p>
				</div>
			</div>

			{/* XP Progress Bar */}
			<div className="space-y-1">
				<div className="flex justify-between text-xs text-gray-400">
					<span>Experience</span>
					<span>{Math.floor(xpProgress)}%</span>
				</div>
				<Progress value={xpProgress} className="h-2 bg-gray-700" />
			</div>

			{/* Bonus Stats */}
			{playerLevel.level > 1 && (
				<div className="mt-3 pt-3 border-t border-gray-700">
					<p className="text-xs text-gray-400 mb-2">Bonus Stats:</p>
					<div className="grid grid-cols-3 gap-2 text-xs">
						<div className="text-center">
							<div className="text-red-400 font-bold">
								+{playerLevel.bonusStats.healthBonus}
							</div>
							<div className="text-gray-500">HP</div>
						</div>
						<div className="text-center">
							<div className="text-orange-400 font-bold">
								+{playerLevel.bonusStats.damageBonus}
							</div>
							<div className="text-gray-500">DMG</div>
						</div>
						<div className="text-center">
							<div className="text-blue-400 font-bold">
								+{(playerLevel.bonusStats.speedBonus * 100).toFixed(0)}%
							</div>
							<div className="text-gray-500">SPD</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
