"use client";

import { useEffect, useState } from "react";
import { useGameContext } from "../context";

interface PauseMenuProps {
	onResume: () => void;
	onQuitToMenu: () => void;
}

export function PauseMenu({ onResume, onQuitToMenu }: PauseMenuProps) {
	const { saveGame, isInventoryOpen } = useGameContext();
	const [isPaused, setIsPaused] = useState(false);
	const [saveStatus, setSaveStatus] = useState<
		"idle" | "saving" | "success" | "error"
	>("idle");

	// Handle ESC key to toggle pause menu
	useEffect(() => {
		const handleKeyPress = (e: KeyboardEvent) => {
			// Only toggle pause menu with Escape if inventory is NOT open
			if (e.key === "Escape" && !isInventoryOpen) {
				setIsPaused((prev) => !prev);
			}
		};

		window.addEventListener("keydown", handleKeyPress);
		return () => {
			window.removeEventListener("keydown", handleKeyPress);
		};
	}, [isInventoryOpen]);

	const handleSave = async () => {
		setSaveStatus("saving");
		const success = await saveGame();
		if (success) {
			setSaveStatus("success");
			setTimeout(() => setSaveStatus("idle"), 2000);
		} else {
			setSaveStatus("error");
			setTimeout(() => setSaveStatus("idle"), 2000);
		}
	};

	const handleResume = () => {
		setIsPaused(false);
		onResume();
	};

	const handleQuit = () => {
		setIsPaused(false);
		onQuitToMenu();
	};

	if (!isPaused) return null;

	return (
		<div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50">
			<div className="bg-gray-800/95 rounded-2xl shadow-2xl p-8 w-96 border-4 border-gray-700">
				<h2 className="text-4xl font-bold text-white mb-8 text-center">
					PAUSED
				</h2>

				<div className="flex flex-col gap-4">
					<button
						type="button"
						onClick={handleResume}
						className="w-full px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xl font-bold rounded-lg shadow-lg transition-all duration-200 hover:scale-105 active:scale-95"
					>
						Resume
					</button>

					<button
						type="button"
						onClick={handleSave}
						disabled={saveStatus === "saving"}
						className={`w-full px-8 py-4 text-white text-xl font-bold rounded-lg shadow-lg transition-all duration-200 hover:scale-105 active:scale-95 ${
							saveStatus === "success"
								? "bg-green-600 hover:bg-green-500"
								: saveStatus === "error"
									? "bg-red-600 hover:bg-red-500"
									: saveStatus === "saving"
										? "bg-gray-600 cursor-not-allowed"
										: "bg-blue-600 hover:bg-blue-500"
						}`}
					>
						{saveStatus === "saving"
							? "Saving..."
							: saveStatus === "success"
								? "Saved!"
								: saveStatus === "error"
									? "Failed to Save"
									: "Save Game"}
					</button>

					<button
						type="button"
						onClick={handleQuit}
						className="w-full px-8 py-4 bg-red-600 hover:bg-red-500 text-white text-xl font-bold rounded-lg shadow-lg transition-all duration-200 hover:scale-105 active:scale-95"
					>
						Quit to Menu
					</button>
				</div>

				<div className="mt-6 text-center">
					<p className="text-gray-400 text-sm">Press ESC to resume</p>
				</div>
			</div>
		</div>
	);
}
