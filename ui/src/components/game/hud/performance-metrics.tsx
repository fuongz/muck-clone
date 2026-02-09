"use client";

export interface PerformanceMetrics {
	fps: number;
	memory: {
		used: number; // MB
		total: number; // MB
		percentage: number;
	} | null;
	frameTime: number; // ms
	cpuLoad: number; // Estimated percentage (0-100)
}

interface PerformanceMetricsProps {
	metrics: PerformanceMetrics;
}

export function PerformanceMetrics({ metrics }: PerformanceMetricsProps) {
	// Color coding based on performance
	const getFpsColor = (fps: number) => {
		if (fps >= 55) return "text-green-400";
		if (fps >= 30) return "text-yellow-400";
		return "text-red-400";
	};

	const getCpuColor = (load: number) => {
		if (load <= 50) return "text-green-400";
		if (load <= 80) return "text-yellow-400";
		return "text-red-400";
	};

	const getMemoryColor = (percentage: number) => {
		if (percentage <= 60) return "text-green-400";
		if (percentage <= 85) return "text-yellow-400";
		return "text-red-400";
	};

	return (
		<div className="fixed top-4 right-4 z-50">
			<div className="bg-black/80 text-white px-4 py-3 rounded-lg shadow-lg border border-gray-700 font-mono text-sm min-w-[200px]">
				<div className="text-gray-400 text-xs mb-2 font-bold">PERFORMANCE</div>

				{/* FPS */}
				<div className="flex justify-between items-center mb-1">
					<span className="text-gray-300">FPS:</span>
					<span className={`font-bold ${getFpsColor(metrics.fps)}`}>
						{metrics.fps}
					</span>
				</div>

				{/* Frame Time */}
				<div className="flex justify-between items-center mb-1">
					<span className="text-gray-300">Frame:</span>
					<span className="text-blue-400 font-bold">
						{metrics.frameTime.toFixed(1)}ms
					</span>
				</div>

				{/* CPU Load (Estimated) */}
				<div className="flex justify-between items-center mb-1">
					<span className="text-gray-300">CPU:</span>
					<span className={`font-bold ${getCpuColor(metrics.cpuLoad)}`}>
						{metrics.cpuLoad}%
					</span>
				</div>

				{/* Memory (Chrome only) */}
				{metrics.memory && (
					<>
						<div className="flex justify-between items-center mb-1">
							<span className="text-gray-300">Memory:</span>
							<span
								className={`font-bold ${getMemoryColor(metrics.memory.percentage)}`}
							>
								{metrics.memory.used}MB
							</span>
						</div>
						<div className="mt-2">
							<div className="w-full bg-gray-700 rounded-full h-1.5">
								<div
									className={`h-1.5 rounded-full transition-all ${
										metrics.memory.percentage <= 60
											? "bg-green-400"
											: metrics.memory.percentage <= 85
												? "bg-yellow-400"
												: "bg-red-400"
									}`}
									style={{ width: `${metrics.memory.percentage}%` }}
								/>
							</div>
							<div className="text-xs text-gray-400 mt-1 text-right">
								{metrics.memory.percentage}% of {metrics.memory.total}MB
							</div>
						</div>
					</>
				)}

				{/* Note for non-Chrome browsers */}
				{!metrics.memory && (
					<div className="text-xs text-gray-500 mt-2 italic">
						Memory metrics available in Chrome
					</div>
				)}
			</div>
		</div>
	);
}
