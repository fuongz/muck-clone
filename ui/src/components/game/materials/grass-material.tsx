import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

// Vertex Shader - Handles grass blade positioning and wind animation
const vertexShader = `
  uniform float uTime;
  uniform float uWindSpeed;
  uniform float uWindStrength;
  uniform vec2 uWindDirection;
  uniform float uNoiseScale;

  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec2 vGlobalUV;
  varying float vDisplacement;

  // Simple noise function for wind variation
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vUv = uv;
    vPosition = position;

    // Calculate global UV from world position for consistent noise
    vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vGlobalUV = worldPos.xz * uNoiseScale;

    // Get noise value for this position
    float noiseValue = noise(vGlobalUV);

    // Wind effect - stronger at the top of the grass blade (higher uv.y)
    float windWave = sin(
      dot(uWindDirection, vGlobalUV) * 0.5 +
      noiseValue * 3.0 +
      uTime * uWindSpeed
    );

    // Apply wind displacement - only affects the top portion of grass
    float windEffect = windWave * uWindStrength * uv.y * uv.y;

    vec3 displaced = position;
    displaced.x += windEffect * uWindDirection.x;
    displaced.z += windEffect * uWindDirection.y;

    // Add slight random height variation
    displaced.y += noiseValue * 0.1 * uv.y;

    vDisplacement = windEffect;

    // Calculate final position
    vec4 modelViewPosition = modelViewMatrix * instanceMatrix * vec4(displaced, 1.0);
    gl_Position = projectionMatrix * modelViewPosition;
  }
`;

// Fragment Shader - Handles grass coloring and gradients
const fragmentShader = `
  uniform vec3 uBaseColor;
  uniform vec3 uTipColor;
  uniform vec3 uTipColorVariation;
  uniform float uColorVariation;

  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec2 vGlobalUV;
  varying float vDisplacement;

  // Simple noise function (same as vertex shader)
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    // Get noise value for color variation
    float noiseValue = noise(vGlobalUV * 2.0);

    // Mix between two tip colors based on noise
    vec3 tipColor = mix(uTipColor, uTipColorVariation, noiseValue);

    // Create gradient from base to tip
    float gradientFactor = pow(vUv.y, 1.5);
    vec3 grassColor = mix(uBaseColor, tipColor, gradientFactor);

    // Add subtle color variation across different grass blades
    grassColor = mix(grassColor, grassColor * (0.8 + noiseValue * 0.4), uColorVariation);

    // Add slight brightness variation based on wind displacement
    float brightnessBoost = abs(vDisplacement) * 0.1;
    grassColor += brightnessBoost;

    gl_FragColor = vec4(grassColor, 1.0);
  }
`;

export interface GrassMaterialProps {
  baseColor?: string;
  tipColor?: string;
  tipColorVariation?: string;
  windSpeed?: number;
  windStrength?: number;
  windDirection?: [number, number];
  noiseScale?: number;
  colorVariation?: number;
}

export function useGrassMaterial({
  baseColor = "#2d5016",
  tipColor = "#6ec96e",
  tipColorVariation = "#8fd98f",
  windSpeed = 0.8,
  windStrength = 0.3,
  windDirection = [1, 0.5],
  noiseScale = 0.02,
  colorVariation = 0.3,
}: GrassMaterialProps = {}) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWindSpeed: { value: windSpeed },
      uWindStrength: { value: windStrength },
      uWindDirection: { value: new THREE.Vector2(...windDirection) },
      uNoiseScale: { value: noiseScale },
      uBaseColor: { value: new THREE.Color(baseColor) },
      uTipColor: { value: new THREE.Color(tipColor) },
      uTipColorVariation: { value: new THREE.Color(tipColorVariation) },
      uColorVariation: { value: colorVariation },
    }),
    [
      windSpeed,
      windStrength,
      windDirection,
      noiseScale,
      baseColor,
      tipColor,
      tipColorVariation,
      colorVariation,
    ]
  );

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      side: THREE.DoubleSide,
    });
  }, [uniforms]);

  // Update time uniform for wind animation
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return { material, materialRef };
}

export function GrassMaterial(props: GrassMaterialProps) {
  const { material, materialRef } = useGrassMaterial(props);

  return <primitive object={material} ref={materialRef} attach="material" />;
}
