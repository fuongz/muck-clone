import { useEffect, useState } from "react";
import { useGameStorage } from "@/hooks/use-game-storage";
import { useGameContext } from "./context";

interface StartMenuProps {
	onStartGame: () => void;
}

export default function StartMenu({ onStartGame }: StartMenuProps) {
	const { loadState, clearState } = useGameStorage();
	const { loadGame, startNewGame } = useGameContext();
	const [hasSavedGame, setHasSavedGame] = useState(false);
	const [showClearConfirm, setShowClearConfirm] = useState(false);

	// Check if there's a saved game on mount
	useEffect(() => {
		const checkSavedGame = async () => {
			const savedData = await loadState();
			setHasSavedGame(savedData !== null);
		};
		checkSavedGame();
	}, [loadState]);

	const handleLoadGame = async () => {
		const success = await loadGame();
		if (success) {
			onStartGame();
		} else {
			alert("No saved game found!");
		}
	};

	const handleNewGame = () => {
		startNewGame();
		onStartGame();
	};

	const handleClearSaveData = async () => {
		const success = await clearState();
		if (success) {
			alert("Save data cleared!");
			setShowClearConfirm(false);
			setHasSavedGame(false);
		}
	};

	return (
		<div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-sky-400 to-sky-600">
			<div className="flex flex-col items-center gap-8">
				<h1 className="text-8xl font-bold text-white drop-shadow-2xl tracking-tight">
					MUCK
				</h1>
				<div className="flex flex-col gap-4 w-80">
					{hasSavedGame && (
						<button
							type="button"
							onClick={handleLoadGame}
							className="w-full px-12 py-4 bg-blue-600 hover:bg-blue-500 text-white text-2xl font-bold rounded-lg shadow-xl transition-all duration-200 hover:scale-105 active:scale-95"
						>
							Load Game
						</button>
					)}

					<button
						type="button"
						onClick={handleNewGame}
						className="w-full px-12 py-4 bg-emerald-600 hover:bg-emerald-500 text-white text-2xl font-bold rounded-lg shadow-xl transition-all duration-200 hover:scale-105 active:scale-95"
					>
						New Game
					</button>

					{hasSavedGame && !showClearConfirm && (
						<button
							type="button"
							onClick={() => setShowClearConfirm(true)}
							className="w-full px-8 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg shadow-lg transition-all duration-200 hover:scale-105 active:scale-95"
						>
							Clear Save Data
						</button>
					)}

					{showClearConfirm && (
						<div className="flex flex-col gap-2 p-4 bg-white/90 rounded-lg">
							<p className="text-sm font-medium text-gray-800 text-center">
								Are you sure? This cannot be undone.
							</p>
							<div className="flex gap-2">
								<button
									type="button"
									onClick={handleClearSaveData}
									className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-medium rounded transition-all"
								>
									Yes, Clear
								</button>
								<button
									type="button"
									onClick={() => setShowClearConfirm(false)}
									className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white text-xs font-medium rounded transition-all"
								>
									Cancel
								</button>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
