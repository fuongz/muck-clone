"use client";

import { useEffect, useState } from "react";

interface LevelUpNotificationProps {
	level: number;
	onDismiss: () => void;
}

export function LevelUpNotification({
	level,
	onDismiss,
}: LevelUpNotificationProps) {
	const [isVisible, setIsVisible] = useState(true);

	useEffect(() => {
		// Auto-dismiss after 3 seconds
		const timer = setTimeout(() => {
			setIsVisible(false);
			setTimeout(onDismiss, 300); // Wait for fade out animation
		}, 3000);

		return () => clearTimeout(timer);
	}, [onDismiss]);

	return (
		<div
			className={`fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 transition-all duration-300 ${
				isVisible ? "opacity-100 scale-100" : "opacity-0 scale-95"
			}`}
		>
			<div className="bg-gradient-to-br from-yellow-500 to-yellow-700 border-4 border-yellow-300 rounded-2xl p-8 shadow-2xl animate-pulse">
				<div className="text-center">
					<h2 className="text-white font-bold text-4xl mb-2 drop-shadow-lg">
						LEVEL UP!
					</h2>
					<div className="text-yellow-100 text-6xl font-bold drop-shadow-lg">
						{level}
					</div>
					<p className="text-yellow-100 text-sm mt-2 drop-shadow">
						You've reached level {level}!
					</p>
				</div>
			</div>
		</div>
	);
}
