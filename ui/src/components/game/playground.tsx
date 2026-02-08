"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { useGameContext } from "./context";
import { HealthEffects } from "./effects";
import { useLevelSystem, useStamina } from "./hooks";
import {
	EquipmentHUD,
	InventoryHUD,
	LevelDisplay,
	LevelUpNotification,
	PlayerStatsHUD,
	SimpleHUD,
} from "./hud";
import GameOverDialog from "./hud/game-over-dialog";
import GameScene from "./scene";
import StartMenu from "./start-menu";
import { initialPlayerStats } from "./states";

export default function Game() {
	const [gameStarted, setGameStarted] = useState(false);
	const [playerPos, setPlayerPos] = useState([0, 1.6, 0]);
	const [playerStats, setPlayerStats] = useState({
		moveSpeed: 5.0,
		attackSpeed: 2.0,
		jumpHeight: 2.5,
	});
	const [stats, setStats] = useState(initialPlayerStats);
	const [isGameOver, setIsGameOver] = useState(false);
	const [isPaused, setIsPaused] = useState(true); // Start paused until user clicks to play

	// Get inventory state from context
	const { isInventoryOpen } = useGameContext();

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

	// Listen for pointer lock changes (ESC key pauses the game)
	useEffect(() => {
		const handlePointerLockChange = () => {
			// Game is paused when pointer lock is not active and inventory is closed
			if (!document.pointerLockElement && !isInventoryOpen && !isGameOver) {
				setIsPaused(true);
			} else if (document.pointerLockElement) {
				setIsPaused(false);
			}
		};

		document.addEventListener("pointerlockchange", handlePointerLockChange);

		return () => {
			document.removeEventListener("pointerlockchange", handlePointerLockChange);
		};
	}, [isInventoryOpen, isGameOver]);

	// Restart game function
	const handleRestart = () => {
		setStats(initialPlayerStats);
		setPlayerPos([0, 1.6, 0]);
		setIsGameOver(false);
		// Reload the page to reset all game state
		window.location.reload();
	};

	// Show start menu if game hasn't started
	if (!gameStarted) {
		return <StartMenu onStartGame={() => setGameStarted(true)} />;
	}

	return (
		<div
			className="w-full h-screen relative"
			style={{ cursor: isGameOver || isInventoryOpen || isPaused ? "auto" : "none" }}
		>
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
						isPaused={isPaused}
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
					<InventoryHUD />

					{/* Level up notifications */}
					{levelUpQueue.length > 0 && (
						<LevelUpNotification
							level={levelUpQueue[0]}
							onDismiss={clearLevelUp}
						/>
					)}
				</>
			)}

			{/* Pause overlay */}
			{!isGameOver && isPaused && (
				<div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50">
					<div className="bg-gray-900/90 border-2 border-gray-700 rounded-lg p-8 text-center">
						<h2 className="text-4xl font-bold text-white mb-4">Game Paused</h2>
						<p className="text-gray-300 text-lg mb-2">
							Click anywhere to resume playing
						</p>
						<p className="text-gray-400 text-sm">Press ESC to pause</p>
					</div>
				</div>
			)}

			{/* Game over dialog */}
			{isGameOver && <GameOverDialog onRestart={handleRestart} />}
		</div>
	);
}
