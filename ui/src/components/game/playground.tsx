"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { useGameContext } from "./context";
import { HealthEffects } from "./effects";
import { useLevelSystem, useStamina } from "./hooks";
import {
	DevModeHUD,
	EquipmentHUD,
	InventoryHUD,
	LevelDisplay,
	LevelUpNotification,
	type PerformanceMetrics,
	PlayerStatsHUD,
	SimpleHUD,
} from "./hud";
import GameOverDialog from "./hud/game-over-dialog";
import { PauseMenu } from "./hud/pause-menu";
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

	// Dev mode state
	const [devMode, setDevMode] = useState({
		unlimitedStamina: false,
	});

	// Performance metrics state
	const [performanceMetrics, setPerformanceMetrics] =
		useState<PerformanceMetrics>({
			fps: 0,
			memory: null,
			frameTime: 0,
			cpuLoad: 0,
		});

	// Get inventory state from context
	const { isInventoryOpen, startNewGame } = useGameContext();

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
			document.removeEventListener(
				"pointerlockchange",
				handlePointerLockChange,
			);
		};
	}, [isInventoryOpen, isGameOver]);

	// Restart game function
	const handleRestart = () => {
		// Reset all game state without page reload
		setStats(initialPlayerStats);
		setPlayerPos([0, 1.6, 0]);
		setPlayerStats({
			moveSpeed: 5.0,
			attackSpeed: 2.0,
			jumpHeight: 2.5,
		});
		setIsGameOver(false);
		setIsPaused(true);

		// Reset inventory and equipment using context
		startNewGame();

		// No need to unmount/remount Canvas - just reset state
	};

	// Quit to menu function
	const handleQuitToMenu = () => {
		setGameStarted(false);
		setIsPaused(false);
	};

	// Show start menu if game hasn't started
	if (!gameStarted) {
		return <StartMenu onStartGame={() => setGameStarted(true)} />;
	}

	return (
		<div
			className="w-full h-screen relative"
			style={{
				cursor: isGameOver || isInventoryOpen || isPaused ? "auto" : "none",
			}}
		>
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
				gl={{
					preserveDrawingBuffer: true,
				}}
			>
				<color attach="background" args={["#87ceeb"]} />
				<fog attach="fog" args={["#87ceeb", 50, 200]} />
				<Suspense fallback={null}>
					<group visible={!isGameOver}>
						<GameScene
							playerPos={playerPos}
							setPlayerPos={setPlayerPos}
							setPlayerStats={setPlayerStats}
							stamina={stamina}
							stats={stats}
							setStats={setStats}
							playerLevel={playerLevel}
							addXP={addXP}
							isPaused={isPaused || isGameOver}
							devMode={devMode}
							setDevMode={setDevMode}
							onPerformanceMetricsUpdate={setPerformanceMetrics}
						/>
					</group>
				</Suspense>
			</Canvas>

			{/* Click to play overlay when paused and not in menu */}
			{isPaused && !isGameOver && (
				<div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
					<div className="text-white text-4xl font-bold animate-pulse">
						Click to Play
					</div>
				</div>
			)}

			{/* Health effects (red vignette and grayscale) */}
			{!isGameOver && <HealthEffects stats={stats} />}

			{!isGameOver && (
				<>
					<DevModeHUD devMode={devMode} />
					{/* <PerformanceMetricsHUD metrics={performanceMetrics} /> */}
					<PlayerStatsHUD stats={stats} playerLevel={playerLevel} />
					<SimpleHUD
						performanceMetrics={performanceMetrics}
						playerPos={playerPos}
						playerStats={playerStats}
					/>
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

			{/* Pause menu */}
			{!isGameOver && (
				<PauseMenu
					onResume={() => setIsPaused(false)}
					onQuitToMenu={handleQuitToMenu}
				/>
			)}

			{/* Game over dialog */}
			{isGameOver && <GameOverDialog onRestart={handleRestart} />}
		</div>
	);
}
