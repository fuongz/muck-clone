# Grass System Improvements

This document outlines the comprehensive grass rendering improvements implemented based on the FluffyGrass repository.

## 🎨 What's New

### 1. **Custom Shader System**
Created a sophisticated shader-based grass material with:
- **Vertex Shader**: Handles wind animation and blade displacement
- **Fragment Shader**: Manages color gradients and visual variation
- **Realistic Wind Animation**: Sinusoidal wave motion with noise-based variation
- **Color Gradients**: Smooth transition from dark green base to lighter tips
- **Per-blade Variation**: Each grass blade has unique characteristics

### 2. **Improved Geometry**
Replaced simple cone geometry with realistic grass blade shapes:
- **Simple Blade**: Single plane geometry (low quality)
- **Cross Blade**: Two intersecting planes in X-shape (medium/high quality)
- **Clump Geometry**: Multiple blades grouped together (ultra quality)

### 3. **Quality Presets**
Four performance tiers to support different device capabilities:

| Quality | Instance Count | Wind | Shadows | Blade Type |
|---------|---------------|------|---------|------------|
| Low     | 15,000        | ❌   | ❌      | Simple     |
| Medium  | 30,000        | ✅   | ❌      | Cross      |
| High    | 40,000        | ✅   | ✅      | Cross      |
| Ultra   | 60,000        | ✅   | ✅      | Clump      |

### 4. **Performance Optimizations**
- Reduced instance count from 150,000 to 40,000 (high quality) while maintaining visual density
- Better quality per blade through custom shaders
- Automatic quality detection based on device capabilities
- Configurable settings for different hardware

## 📁 New Files Created

### 1. `/src/components/game/materials/grass-material.tsx`
Custom shader material with:
- Vertex shader for wind animation
- Fragment shader for color gradients
- Configurable uniforms (wind speed, direction, colors, etc.)
- React hook integration (`useGrassMaterial`)

### 2. `/src/components/game/geometries/grass-blade-geometry.ts`
Three geometry creation functions:
- `createGrassBladeGeometry()`: Simple tapered blade
- `createCrossGrassBladeGeometry()`: X-shaped cross blade
- `createGrassClumpGeometry(bladesPerClump)`: Multiple blades grouped

### 3. `/src/components/game/config/grass-config.ts`
Configuration and quality presets:
- Quality preset definitions
- Device capability detection
- Default material configuration
- Helper functions

## 🔧 Usage

### Basic Usage (Default Settings)

The grass system is now automatically enhanced in `GroundDecoration` component:

```tsx
<GroundDecoration
  trees={trees}
  onTreesUpdate={setTrees}
  // Grass will use "high" quality by default
/>
```

### Custom Quality Setting

```tsx
<GroundDecoration
  trees={trees}
  onTreesUpdate={setTrees}
  grassQuality="medium" // Options: "low", "medium", "high", "ultra"
/>
```

### Auto-Detect Quality

```tsx
import { detectGrassQuality } from "./config/grass-config";

const quality = detectGrassQuality(); // Automatically detects best quality for device

<GroundDecoration
  grassQuality={quality}
/>
```

### Custom Material Settings

You can create custom grass materials independently:

```tsx
import { useGrassMaterial } from "./materials/grass-material";

const { material, materialRef } = useGrassMaterial({
  baseColor: "#1a4d0a",      // Custom dark green
  tipColor: "#7ef77e",        // Custom light green
  windSpeed: 1.0,             // Faster wind
  windStrength: 0.6,          // Stronger movement
  windDirection: [1, 1],      // Different direction
});
```

## 🎮 Shader Features Explained

### Wind Animation
- Uses sine wave functions for realistic swaying
- Noise-based variation prevents uniform movement
- Affects only the top portion of grass blades
- Configurable speed, strength, and direction

### Color System
- **Base Color**: Dark green at the roots
- **Tip Color**: Lighter green at blade tips
- **Tip Variation**: Secondary tip color for diversity
- **Noise Variation**: Per-blade color randomization

### Visual Enhancements
- Height variation using noise
- Brightness boost on moving blades
- Smooth gradients from base to tip
- Global UV mapping for consistent noise patterns

## 📊 Performance Comparison

### Before
- **Instance Count**: 150,000
- **Geometry**: Simple cone (11 vertices)
- **Material**: Basic MeshStandardMaterial
- **Animation**: None
- **Shadows**: Basic
- **Visual Quality**: Low

### After (High Quality)
- **Instance Count**: 40,000 (73% reduction)
- **Geometry**: Cross blade (custom optimized)
- **Material**: Custom ShaderMaterial with animations
- **Animation**: Realistic wind system
- **Shadows**: Configurable
- **Visual Quality**: High

**Result**: Better visuals with ~70% fewer instances!

## 🎨 Customization Guide

### Changing Wind Behavior

Edit in `grass-config.ts`:

```typescript
export const DEFAULT_GRASS_MATERIAL_CONFIG = {
  windSpeed: 0.6,        // How fast wind moves (0 = static, 2 = very fast)
  windStrength: 0.4,     // How much grass bends (0 = no bend, 1 = extreme)
  windDirection: [1, 0.3], // [x, z] direction vector
};
```

### Adjusting Colors

```typescript
export const DEFAULT_GRASS_MATERIAL_CONFIG = {
  baseColor: "#2d5016",         // RGB hex for base
  tipColor: "#6ec96e",          // RGB hex for tips
  tipColorVariation: "#8fd98f", // RGB hex for variation
  colorVariation: 0.25,         // 0-1, amount of random variation
};
```

### Custom Quality Preset

Add to `GRASS_QUALITY_PRESETS`:

```typescript
custom: {
  instanceCount: 50000,
  renderDistance: 180,
  windEnabled: true,
  shadowsEnabled: true,
  bladeComplexity: "cross",
}
```

## 🔬 Technical Details

### Shader Uniforms

| Uniform | Type | Purpose |
|---------|------|---------|
| uTime | float | Animation time |
| uWindSpeed | float | Wind wave frequency |
| uWindStrength | float | Displacement amplitude |
| uWindDirection | vec2 | Wind direction vector |
| uNoiseScale | float | Noise texture scale |
| uBaseColor | vec3 | Base color RGB |
| uTipColor | vec3 | Tip color RGB |
| uTipColorVariation | vec3 | Alternative tip color |
| uColorVariation | float | Random color mix amount |

### Shader Varyings

- `vUv`: Texture coordinates (0-1 from base to tip)
- `vPosition`: Local position of vertex
- `vGlobalUV`: World-space position for noise
- `vDisplacement`: Wind displacement amount

## 🚀 Future Improvements

Potential enhancements you could add:

1. **LOD System**: Different grass density based on distance from camera
2. **Texture Support**: Add grass blade textures for more detail
3. **Interactive Grass**: Grass bends when player walks through it
4. **Seasonal Colors**: Different color schemes for seasons
5. **Weather Integration**: Rain makes grass darker, snow covers it
6. **GPU Culling**: Cull grass instances on GPU for better performance
7. **Grass Height Maps**: Vary grass density based on terrain

## 📝 Credits

Based on techniques from:
- [FluffyGrass](https://github.com/thebenezer/FluffyGrass) by @thebenezer
- Three.js shader documentation
- React Three Fiber best practices

## 🐛 Troubleshooting

### Grass looks too dark
Increase `tipColor` brightness or reduce `baseColor` darkness in config.

### Wind too strong/weak
Adjust `windStrength` (0-1) in material config.

### Performance issues
Lower the `grassQuality` prop or reduce `instanceCount` in quality presets.

### Grass disappears at certain angles
The geometry might need double-sided rendering. Check `side: THREE.DoubleSide` in shader material.

### No animation
Ensure `windEnabled: true` in quality config and `windSpeed > 0` in material config.
