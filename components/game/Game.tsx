"use client";

import { Canvas } from "@react-three/fiber";
import { useState, useEffect } from "react";
import GameScene from "./GameScene";
import SimpleHUD from "./SimpleHUD";
import EquipmentHUD from "./EquipmentHUD";
import PlayerStatsHUD from "./PlayerStatsHUD";
import { initialPlayerStats } from "./PlayerState";
import { useStamina } from "./useStamina";
import { useLevelSystem } from "./useLevelSystem";
import LevelDisplay from "./LevelDisplay";
import LevelUpNotification from "./LevelUpNotification";
import HealthEffects from "./HealthEffects";
import GameOverDialog from "./GameOverDialog";

export default function Game() {
	const [playerPos, setPlayerPos] = useState([0, 1.6, 0]);
	const [playerStats, setPlayerStats] = useState({
		moveSpeed: 5.0,
		attackSpeed: 2.0,
		jumpHeight: 2.5,
	});
	const [stats, setStats] = useState(initialPlayerStats);
	const [isGameOver, setIsGameOver] = useState(false);

	// Initialize stamina system
	const stamina = useStamina({ stats, setStats });

	// Initialize level system
	const { playerLevel, addXP, levelUpQueue, clearLevelUp } = useLevelSystem();

	// Check for game over when health reaches 0
	useEffect(() => {
		if (stats.health <= 0 && !isGameOver) {
			setIsGameOver(true);
		}
	}, [stats.health, isGameOver]);

	// Restart game function
	const handleRestart = () => {
		setStats(initialPlayerStats);
		setPlayerPos([0, 1.6, 0]);
		setIsGameOver(false);
		// Reload the page to reset all game state
		window.location.reload();
	};

	return (
		<div className="w-full h-screen relative" style={{ cursor: isGameOver ? 'auto' : 'none' }}>
			{!isGameOver && (
				<Canvas
					camera={{
						position: [0, 1.6, 0],
						fov: 75,
						near: 0.1,
						far: 1000,
					}}
					onCreated={(state) => {
						state.gl.shadowMap.enabled = true;
						state.gl.shadowMap.type = 1;
					}}
				>
					<color attach="background" args={["#87ceeb"]} />
					<fog attach="fog" args={["#87ceeb", 50, 200]} />
					<GameScene
						playerPos={playerPos}
						setPlayerPos={setPlayerPos}
						setPlayerStats={setPlayerStats}
						stamina={stamina}
						stats={stats}
						setStats={setStats}
						playerLevel={playerLevel}
						addXP={addXP}
					/>
				</Canvas>
			)}

			{/* Health effects (red vignette and grayscale) */}
			{!isGameOver && <HealthEffects stats={stats} />}

			{!isGameOver && (
				<>
					<PlayerStatsHUD stats={stats} playerLevel={playerLevel} />
					<SimpleHUD playerPos={playerPos} playerStats={playerStats} />
					<EquipmentHUD />
					<LevelDisplay playerLevel={playerLevel} />

					{/* Level up notifications */}
					{levelUpQueue.length > 0 && (
						<LevelUpNotification level={levelUpQueue[0]} onDismiss={clearLevelUp} />
					)}
				</>
			)}

			{/* Game over dialog */}
			{isGameOver && <GameOverDialog onRestart={handleRestart} />}
		</div>
	);
}
