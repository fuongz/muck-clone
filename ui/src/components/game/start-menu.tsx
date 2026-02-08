interface StartMenuProps {
	onStartGame: () => void;
}

export default function StartMenu({ onStartGame }: StartMenuProps) {
	return (
		<div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-sky-400 to-sky-600">
			<div className="flex flex-col items-center gap-8">
				<h1 className="text-8xl font-bold text-white drop-shadow-2xl tracking-tight">
					MUCK
				</h1>
				<button
					type="button"
					onClick={onStartGame}
					className="px-12 py-4 bg-emerald-600 hover:bg-emerald-500 text-white text-2xl font-bold rounded-lg shadow-xl transition-all duration-200 hover:scale-105 active:scale-95"
				>
					Start Game
				</button>
			</div>
		</div>
	);
}
