interface DevModeHUDProps {
	devMode: {
		unlimitedStamina: boolean;
	};
}

export function DevModeHUD({ devMode }: DevModeHUDProps) {
	// Only show if any dev mode feature is active
	const hasActiveFeatures = devMode.unlimitedStamina;

	if (!hasActiveFeatures) return null;

	return (
		<div className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
			<div className="bg-yellow-500/90 text-black px-6 py-3 rounded-lg shadow-lg border-2 border-yellow-600">
				<div className="flex items-center gap-3">
					<div className="text-2xl">⚠️</div>
					<div>
						<div className="font-bold text-lg">DEV MODE ACTIVE</div>
						<div className="text-sm flex gap-4 mt-1">
							{devMode.unlimitedStamina && (
								<span className="flex items-center gap-1">
									<span className="text-green-700">✓</span>
									<span>Unlimited Stamina</span>
								</span>
							)}
						</div>
						<div className="text-xs mt-2 opacity-75">
							Press <kbd className="px-1 bg-yellow-600 rounded">H</kbd> to toggle
							stamina | Press <kbd className="px-1 bg-yellow-600 rounded">L</kbd>{" "}
							to level up
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
