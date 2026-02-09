import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";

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

export function usePerformanceMetrics() {
	const [metrics, setMetrics] = useState<PerformanceMetrics>({
		fps: 0,
		memory: null,
		frameTime: 0,
		cpuLoad: 0,
	});

	const frameCountRef = useRef(0);
	const lastUpdateTimeRef = useRef(Date.now());
	const frameTimesRef = useRef<number[]>([]);
	const lastFrameTimeRef = useRef(performance.now());

	// Update FPS and frame time using useFrame (runs every frame)
	useFrame(() => {
		const currentTime = performance.now();
		const deltaTime = currentTime - lastFrameTimeRef.current;
		lastFrameTimeRef.current = currentTime;

		// Track frame times for CPU load estimation
		frameTimesRef.current.push(deltaTime);
		if (frameTimesRef.current.length > 60) {
			frameTimesRef.current.shift();
		}

		frameCountRef.current++;

		// Update metrics every 500ms
		const now = Date.now();
		if (now - lastUpdateTimeRef.current >= 500) {
			const elapsed = (now - lastUpdateTimeRef.current) / 1000;
			const fps = Math.round(frameCountRef.current / elapsed);

			// Calculate average frame time
			const avgFrameTime =
				frameTimesRef.current.reduce((a, b) => a + b, 0) /
				frameTimesRef.current.length;

			// Estimate CPU load based on frame time
			// At 60 FPS, each frame should take ~16.67ms
			// Higher frame times indicate higher CPU load
			const targetFrameTime = 16.67; // ms for 60 FPS
			const cpuLoad = Math.min(
				100,
				Math.round((avgFrameTime / targetFrameTime) * 100),
			);

			// Get memory usage if available (Chrome only)
			let memory = null;
			if ((performance as any).memory) {
				const memInfo = (performance as any).memory;
				const usedMB = memInfo.usedJSHeapSize / (1024 * 1024);
				const totalMB = memInfo.jsHeapSizeLimit / (1024 * 1024);
				memory = {
					used: Math.round(usedMB),
					total: Math.round(totalMB),
					percentage: Math.round((usedMB / totalMB) * 100),
				};
			}

			setMetrics({
				fps,
				memory,
				frameTime: Math.round(avgFrameTime * 10) / 10,
				cpuLoad,
			});

			frameCountRef.current = 0;
			lastUpdateTimeRef.current = now;
		}
	});

	return metrics;
}
