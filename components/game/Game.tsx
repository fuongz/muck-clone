"use client";

import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import GameScene from "./GameScene";
import SimpleHUD from "./SimpleHUD";
import EquipmentHUD from "./EquipmentHUD";
import PlayerStatsHUD from "./PlayerStatsHUD";
import { initialPlayerStats } from "./PlayerState";
import { useStamina } from "./useStamina";

export default function Game() {
	const [playerPos, setPlayerPos] = useState([0, 1.6, 0]);
	const [playerStats, setPlayerStats] = useState({
		moveSpeed: 5.0,
		attackSpeed: 2.0,
		jumpHeight: 2.5,
	});
	const [stats, setStats] = useState(initialPlayerStats);

	// Initialize stamina system
	const stamina = useStamina({ stats, setStats });

	return (
		<div className="w-full h-screen relative" style={{ cursor: 'none' }}>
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
				/>
			</Canvas>

			<PlayerStatsHUD stats={stats} />
			<SimpleHUD playerPos={playerPos} playerStats={playerStats} />
			<EquipmentHUD />
		</div>
	);
}
