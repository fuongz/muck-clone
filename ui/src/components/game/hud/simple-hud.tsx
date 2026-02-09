"use client";

import { cn } from "@/lib/utils";
import type { PerformanceMetrics } from "../hooks";

interface SimpleHUDProps {
	playerPos: number[];
	playerStats: {
		moveSpeed: number;
		attackSpeed: number;
		jumpHeight: number;
	};
	performanceMetrics: PerformanceMetrics;
}

export function SimpleHUD({ playerPos, performanceMetrics }: SimpleHUDProps) {
	const getFpsColor = (fps: number) => {
		if (fps >= 55) return "text-green-400";
		if (fps >= 30) return "text-yellow-400";
		return "text-red-400";
	};

	return (
		<>
			{/* Crosshair */}
			<div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
				<div className="w-3 h-3 shadow-xl border-2 bg-white rounded-full" />
			</div>

			{/* Position info */}
			<div className="absolute flex gap-2 top-2 right-2 ">
				<div className="flex text-xs gap-4 bg-black/50 text-white p-2 rounded-xl">
					<div>X: {playerPos[0].toFixed(1)}</div>
					<div>Y: {playerPos[1].toFixed(1)}</div>
					<div>Z: {playerPos[2].toFixed(1)}</div>
				</div>
				<div className="flex text-xs gap-4 bg-black/50 text-white p-2 rounded-xl">
					<div className={cn(getFpsColor(performanceMetrics.fps), "font-bold")}>
						FPS: {performanceMetrics.fps}
					</div>
				</div>
			</div>
		</>
	);
}
