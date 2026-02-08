"use client";

import { Heart, Zap } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import type { PlayerLevel } from "./../hooks";
import type { PlayerStats } from "./../states";

interface PlayerStatsHUDProps {
	stats: PlayerStats;
	playerLevel: PlayerLevel;
}

export function PlayerStatsHUD({ stats, playerLevel }: PlayerStatsHUDProps) {
	const healthCanvasRef = useRef<HTMLCanvasElement>(null);
	const staminaCanvasRef = useRef<HTMLCanvasElement>(null);
	const maxHealth = useMemo(
		() => stats.maxHealth + playerLevel.bonusStats.healthBonus,
		[stats.maxHealth, playerLevel.bonusStats.healthBonus],
	);

	// Draw retro health bar
	useEffect(() => {
		const canvas = healthCanvasRef.current;
		if (!canvas) return;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		// Set canvas size
		canvas.width = 300;
		canvas.height = 40;

		// Disable image smoothing for pixelated effect
		ctx.imageSmoothingEnabled = false;

		const healthPercent = Math.max(0, Math.min(1, stats.health / maxHealth));
		const barWidth = 260;
		const barHeight = 24;
		const barX = 10;
		const barY = 8;

		// Clear canvas
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		// Draw black border/shadow (offset)
		ctx.fillStyle = "#000000";
		ctx.fillRect(barX + 2, barY + 2, barWidth + 4, barHeight + 4);

		// Draw dark background
		ctx.fillStyle = "#1a1a1a";
		ctx.fillRect(barX, barY, barWidth + 4, barHeight + 4);

		// Draw dark red background (empty health)
		ctx.fillStyle = "#330000";
		ctx.fillRect(barX + 2, barY + 2, barWidth, barHeight);

		// Draw red health bar
		ctx.fillStyle = "#CC0000";
		ctx.fillRect(barX + 2, barY + 2, barWidth * healthPercent, barHeight);

		// Draw health text with outline
		ctx.font = "bold 16px monospace";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";

		const healthText = `${Math.ceil(stats.health)}/${maxHealth}`;
		const textX = barX + barWidth / 2 + 2;
		const textY = barY + barHeight / 2 + 2;

		// Black outline
		ctx.strokeStyle = "#000000";
		ctx.lineWidth = 3;
		ctx.strokeText(healthText, textX, textY);

		// White fill
		ctx.fillStyle = "#FFFFFF";
		ctx.fillText(healthText, textX, textY);
	}, [stats.health, maxHealth]);

	// Draw retro stamina bar
	useEffect(() => {
		const canvas = staminaCanvasRef.current;
		if (!canvas) return;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		// Set canvas size
		canvas.width = 300;
		canvas.height = 40;

		// Disable image smoothing for pixelated effect
		ctx.imageSmoothingEnabled = false;

		const staminaPercent = Math.max(
			0,
			Math.min(1, stats.stamina / stats.maxStamina),
		);
		const barWidth = 260;
		const barHeight = 24;
		const barX = 10;
		const barY = 8;

		// Clear canvas
		ctx.clearRect(0, 0, canvas.width, canvas.height);

		// Draw black border/shadow (offset)
		ctx.fillStyle = "#000000";
		ctx.fillRect(barX + 2, barY + 2, barWidth + 4, barHeight + 4);

		// Draw dark background
		ctx.fillStyle = "#1a1a1a";
		ctx.fillRect(barX, barY, barWidth + 4, barHeight + 4);

		// Draw dark yellow background (empty stamina)
		ctx.fillStyle = "#333300";
		ctx.fillRect(barX + 2, barY + 2, barWidth, barHeight);

		// Draw stamina bar (yellow)
		ctx.fillStyle = "#FFCC00";
		ctx.fillRect(barX + 2, barY + 2, barWidth * staminaPercent, barHeight);

		// Draw stamina text with outline
		ctx.font = "bold 16px monospace";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";

		const staminaText = `${Math.ceil(stats.stamina)}/${stats.maxStamina}`;
		const textX = barX + barWidth / 2 + 2;
		const textY = barY + barHeight / 2 + 2;

		// Black outline
		ctx.strokeStyle = "#000000";
		ctx.lineWidth = 3;
		ctx.strokeText(staminaText, textX, textY);

		// White fill
		ctx.fillStyle = "#FFFFFF";
		ctx.fillText(staminaText, textX, textY);
	}, [stats.stamina, stats.maxStamina]);

	return (
		<div className="fixed top-4 left-4 pointer-events-none select-none z-50">
			{/* Health bar */}
			<div className="mb-2 flex items-center">
				<div>
					<Heart size={32} className="fill-red-600" />
				</div>
				<canvas
					ref={healthCanvasRef}
					className="image-rendering-pixelated drop-shadow-lg"
					style={{ imageRendering: "pixelated" }}
				/>
			</div>

			{/* Stamina bar */}
			<div className="mb-2 flex items-center">
				<div>
					<Zap size={32} className="fill-yellow-600" />
				</div>
				<canvas
					ref={staminaCanvasRef}
					className="image-rendering-pixelated drop-shadow-lg"
					style={{ imageRendering: "pixelated" }}
				/>
			</div>
		</div>
	);
}
