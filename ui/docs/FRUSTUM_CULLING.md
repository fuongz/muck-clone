# Frustum Culling Implementation

This document explains the frustum culling system implemented in the game for performance optimization.

## What is Frustum Culling?

Frustum culling is a performance optimization technique that prevents rendering objects that are:
1. **Too far from the camera** (distance-based culling)
2. **Outside the camera's view** (frustum-based culling)

This significantly improves performance, especially in large worlds with many objects.

## Current Implementation

### Objects with Frustum Culling Enabled

✅ **Trees** (100 trees)
- Max distance: 150 units
- Object radius: 2.5 units (tree collision radius)
- File: [src/components/game/textures/ground-decoration.tsx](src/components/game/textures/ground-decoration.tsx)

✅ **Grass** (150,000 instances)
- Frustum culling **disabled** (prevents entire mesh from disappearing)
- Note: Instanced meshes are culled as a whole, not per-instance
- Already optimized via instancing - all 150k instances are efficient
- File: [src/components/game/textures/ground-decoration.tsx](src/components/game/textures/ground-decoration.tsx)

✅ **Enemies** (up to 10 mobs)
- Max distance: 150 units
- Object radius: 2 units
- File: [src/components/game/scene.tsx](src/components/game/scene.tsx)

✅ **Dropped Items** (wood and hearts)
- Max distance: 150 units
- Object radius: 0.5 units
- File: [src/components/game/scene.tsx](src/components/game/scene.tsx)

✅ **Damage Texts**
- Max distance: 150 units
- Object radius: 1 unit
- File: [src/components/game/scene.tsx](src/components/game/scene.tsx)

## Hook Usage

```typescript
import { useFrustumCulling } from "./hooks";

// In your component
const { shouldRenderObject } = useFrustumCulling({
  maxDistance: 150,      // Only render objects within 150 units
  useFrustumCheck: true, // Enable camera frustum check (recommended)
});

// Filter objects before rendering
const visibleEnemies = enemies.filter((enemy) =>
  shouldRenderObject(enemy.position, enemy.radius).shouldRender
);
```

## Configuration Options

### `maxDistance` (number)
Maximum render distance from the camera in world units.
- **Default:** 100
- **Current setting:** 150
- **Recommendation:**
  - Small maps: 50-100
  - Medium maps: 100-200
  - Large maps (1000x1000): 150-250

### `useFrustumCheck` (boolean)
Whether to check if objects are in the camera's view frustum.
- **Default:** true
- **Current setting:** true
- **Recommendation:**
  - Keep enabled (true) for best performance
  - Disable (false) only if you want distance-only culling

### Object Radius
The radius parameter in `shouldRenderObject(position, radius)`.
- Accounts for object size when checking frustum intersection
- Prevents large objects from being culled when partially visible

**Current settings:**
- Trees: 2.5 units (large objects)
- Enemies: 2 units (medium objects)
- Damage texts: 1 unit (small floating elements)
- Items: 0.5 units (small ground objects)

## Performance Impact

### Before Frustum Culling
- All 100 trees rendered at all times
- All enemies, items, and texts rendered everywhere
- High GPU usage when many objects exist

### After Frustum Culling (150 unit distance)
- Only ~10-30 trees rendered at a time (depending on camera direction)
- Only visible enemies and items rendered
- **Estimated performance gain:** 30-70% reduction in draw calls

## Adjusting for Different Scenarios

### For Better Performance
```typescript
const { shouldRenderObject } = useFrustumCulling({
  maxDistance: 100,      // Reduce render distance
  useFrustumCheck: true, // Keep frustum check
});
```

### For Better Visual Quality (more visible objects)
```typescript
const { shouldRenderObject } = useFrustumCulling({
  maxDistance: 200,      // Increase render distance
  useFrustumCheck: true, // Keep frustum check
});
```

### For Simple Distance-Only Culling
```typescript
const { shouldRenderObject } = useFrustumCulling({
  maxDistance: 150,
  useFrustumCheck: false, // Disable frustum check, only use distance
});
```

## Advanced Features

### LOD (Level of Detail)
The hook also provides a `getLODLevel` function for implementing level-of-detail rendering:

```typescript
const { getLODLevel } = useFrustumCulling({ maxDistance: 150 });

// Get LOD level (0 = high detail, 1 = medium, 2 = low)
const lod = getLODLevel(treePosition);

// Use different models or geometries based on distance
if (lod === 0) {
  return <HighDetailTree />;
} else if (lod === 1) {
  return <MediumDetailTree />;
} else {
  return <LowDetailTree />;
}
```

### Batch Filtering
```typescript
const { filterVisibleObjects } = useFrustumCulling({ maxDistance: 150 });

// Filter all objects at once
const visibleObjects = filterVisibleObjects(allObjects);
```

## Debugging

To see which objects are being culled:

```typescript
const result = shouldRenderObject(objectPosition, objectRadius);
console.log('Distance:', result.distance);
console.log('Should render:', result.shouldRender);
```

## Important Notes

### Why Grass Doesn't Use Frustum Culling

The grass uses **instanced mesh rendering** (150,000 instances in a single mesh). Three.js frustum culling works on the entire mesh's bounding sphere, not individual instances. This means:

- If the bounding sphere center is outside the frustum, **ALL 150,000 grass instances disappear at once**
- This causes the "randomly disappearing grass" issue
- **Solution:** Disabled frustum culling on grass - instancing already makes it very efficient

For per-instance culling, you would need:
1. Divide grass into chunks (e.g., 100x100 unit squares)
2. Each chunk is a separate instanced mesh
3. Apply frustum culling per-chunk

This is a more complex optimization that can be added later if needed.

## Future Optimizations

Potential improvements:
1. **Grass chunking** - Divide grass into spatial chunks for per-chunk culling
2. **Occlusion culling** - Don't render objects behind walls
3. **Portal culling** - For indoor/outdoor transitions
4. **Adaptive render distance** - Reduce distance on low-end devices
5. **Chunking system** - Divide world into chunks for better spatial queries

## Performance Monitoring

Monitor your frame rate before and after:
1. Open browser DevTools (F12)
2. Go to Performance tab
3. Record while moving around the world
4. Check FPS and draw calls

Expected improvements with frustum culling:
- **Draw calls:** 50-70% reduction
- **FPS:** 20-50% increase on large worlds
- **GPU usage:** 30-60% reduction
