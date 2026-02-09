/**
 * Grass rendering quality presets
 * Allows users to adjust grass quality based on their device performance
 */

export type GrassQuality = "low" | "medium" | "high" | "ultra";

export interface GrassConfig {
	instanceCount: number;
	renderDistance: number;
	windEnabled: boolean;
	shadowsEnabled: boolean;
	bladeComplexity: "simple" | "cross" | "clump";
}

export const GRASS_QUALITY_PRESETS: Record<GrassQuality, GrassConfig> = {
	low: {
		instanceCount: 15000,
		renderDistance: 100,
		windEnabled: false,
		shadowsEnabled: false,
		bladeComplexity: "simple",
	},
	medium: {
		instanceCount: 30000,
		renderDistance: 150,
		windEnabled: true,
		shadowsEnabled: false,
		bladeComplexity: "cross",
	},
	high: {
		instanceCount: 40000,
		renderDistance: 200,
		windEnabled: true,
		shadowsEnabled: true,
		bladeComplexity: "cross",
	},
	ultra: {
		instanceCount: 60000,
		renderDistance: 250,
		windEnabled: true,
		shadowsEnabled: true,
		bladeComplexity: "clump",
	},
};

/**
 * Default grass material settings
 */
export const DEFAULT_GRASS_MATERIAL_CONFIG = {
	baseColor: "#2d5016", // Dark green at base
	tipColor: "#6ec96e", // Medium green
	tipColorVariation: "#8fd98f", // Light green variation
	windSpeed: 0.6,
	windStrength: 0.4,
	windDirection: [1, 0.3] as [number, number],
	noiseScale: 0.015,
	colorVariation: 0.25,
};

/**
 * Detect appropriate grass quality based on device capabilities
 */
export function detectGrassQuality(): GrassQuality {
	// Check for mobile devices
	const isMobile =
		/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
			navigator.userAgent,
		);

	if (isMobile) {
		return "low";
	}

	// Check for hardware concurrency (CPU cores)
	const cores = navigator.hardwareConcurrency || 4;

	// Check for device memory (if available)
	const memory = (navigator as any).deviceMemory || 8;

	// Check for GPU performance tier (if available)
	const canvas = document.createElement("canvas");
	const gl =
		canvas.getContext("webgl") || canvas.getContext("experimental-webgl");

	if (!gl) {
		return "low";
	}

	const debugInfo = (gl as WebGLRenderingContext).getExtension(
		"WEBGL_debug_renderer_info",
	);
	const renderer = debugInfo
		? (gl as WebGLRenderingContext).getParameter(
				debugInfo.UNMASKED_RENDERER_WEBGL,
			)
		: "";

	const isLowEndGPU =
		renderer.toLowerCase().includes("intel") &&
		!renderer.toLowerCase().includes("iris");

	// Decision matrix
	if (cores >= 8 && memory >= 8 && !isLowEndGPU) {
		return "ultra";
	} else if (cores >= 6 && memory >= 6) {
		return "high";
	} else if (cores >= 4) {
		return "medium";
	}

	return "low";
}

/**
 * Get grass configuration for a specific quality level
 */
export function getGrassConfig(quality: GrassQuality = "high"): GrassConfig {
	return GRASS_QUALITY_PRESETS[quality];
}
