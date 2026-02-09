# 🎨 Free 3D Assets for Three.js Games

## 📦 Asset Format Comparison

| Format | Ease of Use | File Size | Features | Best For |
|--------|------------|-----------|----------|----------|
| **GLTF/GLB** | ⭐⭐⭐⭐⭐ | Small | Everything included | **RECOMMENDED - Use this!** |
| **FBX** | ⭐⭐⭐ | Large | Animations, materials | Character models (Mixamo) |
| **OBJ** | ⭐⭐⭐⭐ | Small | Simple geometry only | Basic models, no animations |
| **Textures (PNG/JPG)** | ⭐⭐⭐⭐⭐ | Varies | Visual detail | All projects |

---

## 🏆 BEST FREE ASSET SOURCES

### 1. **Quaternius** ⭐ HIGHLY RECOMMENDED
- **URL:** https://quaternius.com
- **Format:** GLTF/GLB
- **License:** CC0 (Public Domain) - Use anywhere, even commercially!
- **Quality:** High-quality, game-ready
- **Categories:**
  - Characters (Ultimate Animated Characters Pack - 300+ models!)
  - Nature (trees, rocks, plants)
  - Buildings
  - Props
  - Vehicles
- **Why it's great:** Pre-optimized for games, consistent style, HUGE variety

### 2. **Kenney.nl** ⭐ HIGHLY RECOMMENDED
- **URL:** https://kenney.nl/assets
- **Format:** GLTF, OBJ, FBX, PNG
- **License:** CC0 (Public Domain)
- **Quality:** Great for prototyping and indie games
- **Categories:**
  - Voxel/blocky style (perfect for Minecraft-like games!)
  - Platformer packs
  - Racing assets
  - UI elements
  - Textures
- **Why it's great:** Consistent art style, perfect for rapid prototyping

### 3. **Poly Pizza (formerly Google Poly)**
- **URL:** https://poly.pizza
- **Format:** GLTF/GLB
- **License:** CC-BY (requires attribution)
- **Quality:** Varied, some excellent models
- **Categories:** Everything!
- **Why it's great:** Archive of Google Poly's low-poly assets

### 4. **Sketchfab**
- **URL:** https://sketchfab.com/features/free-3d-models
- **Format:** GLTF/GLB (can download)
- **License:** Varies (filter by "Downloadable" and check license)
- **Quality:** Professional to amateur
- **Categories:** Everything imaginable
- **Why it's great:** HUGE library, preview in browser before download
- **Filter:** Use "Free Download" filter + check license (CC0, CC-BY)

### 5. **Mixamo** (Characters + Animations)
- **URL:** https://www.mixamo.com
- **Format:** FBX (convert to GLTF using online tools)
- **License:** Free for commercial use with restrictions
- **Quality:** Professional character models
- **Categories:** Human characters with animations
- **Why it's great:** Auto-rigging + 2000+ animations
- **Note:** Characters only, no environments

### 6. **Polyhaven (formerly HDRI Haven)**
- **URL:** https://polyhaven.com
- **Format:** HDRI, Textures, Models (GLTF)
- **License:** CC0 (Public Domain)
- **Quality:** Professional, high-resolution
- **Categories:**
  - HDRIs for lighting
  - PBR textures (4K-8K)
  - 3D models
- **Why it's great:** Best quality free textures and HDRIs

### 7. **Free3D**
- **URL:** https://free3d.com
- **Format:** Various (OBJ, FBX, GLTF)
- **License:** Varies (check each model)
- **Quality:** Mixed
- **Categories:** Everything
- **Why it's great:** Large selection, easy to browse

### 8. **CGTrader Free**
- **URL:** https://www.cgtrader.com/free-3d-models
- **Format:** Various
- **License:** Varies (many free for commercial use)
- **Quality:** Mixed to professional
- **Categories:** Everything
- **Why it's great:** Professional quality free section

---

## 🎯 QUICK START RECOMMENDATIONS

### For YOUR Minecraft-Style Game:

1. **Kenney's Voxel Pack** - Perfect match for blocky style
   - https://kenney.nl/assets/voxel-pack

2. **Quaternius Low Poly Nature** - Trees, rocks, environment
   - https://quaternius.com/packs/ultimatenature.html

3. **Blocky Characters** from Quaternius or Kenney

### For Realistic Games:

1. **Polyhaven textures** - Ground, walls, materials
2. **Sketchfab models** - Environment objects
3. **Mixamo characters** - Animated humans

### For Stylized/Low-Poly Games:

1. **Quaternius** - Everything
2. **Poly Pizza** - Extra variety
3. **Kenney** - Props and environment

---

## 🛠️ Useful Tools

### Format Conversion:
- **GLTF to GLB converter:** https://gltf.report
- **FBX to GLTF:** https://anyconv.com/fbx-to-gltf-converter
- **Online viewer:** https://gltf-viewer.donmccurdy.com

### Texture Tools:
- **Texture packer:** https://www.codeandweb.com/free-sprite-sheet-packer
- **Normal map generator:** https://cpetry.github.io/NormalMap-Online

### Model Optimization:
- **GLTF optimizer:** https://gltf.report (also optimizes)
- **Draco compression:** Built into gltfjsx

---

## 💡 IMPLEMENTATION TIPS

### 1. Always use GLTF/GLB when possible
```bash
# If you have FBX, convert it online or use:
npx gltfjsx model.glb
```

### 2. Preload assets for better performance
```typescript
useGLTF.preload('/models/tree.glb');
```

### 3. Use instancing for repeated objects
```typescript
// Don't create 100 separate models
// Use InstancedMesh or clone the scene
const { scene } = useGLTF('/tree.glb');
<primitive object={scene.clone()} />
```

### 4. Optimize textures
- Resize to power of 2 (512, 1024, 2048)
- Use JPG for color maps
- Use PNG for alpha/transparency
- Compress with tools like TinyPNG

---

## 📋 License Quick Reference

| License | Commercial Use | Attribution Required | Can Modify |
|---------|---------------|---------------------|------------|
| **CC0** | ✅ Yes | ❌ No | ✅ Yes |
| **CC-BY** | ✅ Yes | ✅ Yes | ✅ Yes |
| **CC-BY-SA** | ✅ Yes | ✅ Yes | ✅ Yes (must share alike) |
| **Personal Use Only** | ❌ No | Varies | Varies |

Always check individual licenses!

---

## 🎮 Asset Recommendations for Your Game

Based on your Minecraft-style game, I recommend:

### Start with:
1. **Kenney Voxel Pack** - Blocky models (CC0)
2. **Quaternius Nature Pack** - Trees, rocks (CC0)
3. **Polyhaven grass textures** - Ground details (CC0)

### Add later:
1. **Mixamo characters** - If you want NPCs
2. **Poly Pizza** - Extra variety
3. **Kenney UI pack** - Better inventory icons

All of these work perfectly with Three.js and React Three Fiber! 🚀
