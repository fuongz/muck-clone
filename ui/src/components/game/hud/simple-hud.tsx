"use client";

interface SimpleHUDProps {
	playerPos: number[];
	playerStats: {
		moveSpeed: number;
		attackSpeed: number;
		jumpHeight: number;
	};
}

export function SimpleHUD({ playerPos }: SimpleHUDProps) {
	return (
		<>
			{/* Crosshair */}
			<div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
				<div className="w-3 h-3 shadow-xl border-2 bg-white rounded-full" />
			</div>

			{/* Position info */}
			<div className="absolute flex text-xs top-2 right-2 gap-4 bg-black/50 text-white p-2 rounded-xl">
				<div>X: {playerPos[0].toFixed(1)}</div>
				<div>Y: {playerPos[1].toFixed(1)}</div>
				<div>Z: {playerPos[2].toFixed(1)}</div>
			</div>
		</>
	);
}
