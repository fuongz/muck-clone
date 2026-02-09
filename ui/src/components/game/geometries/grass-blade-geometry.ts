import * as THREE from "three";

/**
 * Creates a grass blade geometry that looks more realistic than a simple cone
 * The blade is a vertical plane that tapers toward the top
 */
export function createGrassBladeGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();

  // Define grass blade shape - tapering from bottom to top
  const width = 0.1; // Width at base
  const height = 1.0; // Total height
  const segments = 4; // Number of vertical segments for bending

  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Create vertices for a tapered blade
  for (let i = 0; i <= segments; i++) {
    const y = (i / segments) * height;
    const v = i / segments;

    // Taper: width decreases as we go up
    const currentWidth = width * (1 - v * 0.8); // Reduces to 20% at top

    // Left vertex
    vertices.push(-currentWidth / 2, y, 0);
    uvs.push(0, v);

    // Right vertex
    vertices.push(currentWidth / 2, y, 0);
    uvs.push(1, v);
  }

  // Create faces (triangles)
  for (let i = 0; i < segments; i++) {
    const bottomLeft = i * 2;
    const bottomRight = i * 2 + 1;
    const topLeft = (i + 1) * 2;
    const topRight = (i + 1) * 2 + 1;

    // First triangle
    indices.push(bottomLeft, topLeft, bottomRight);

    // Second triangle
    indices.push(bottomRight, topLeft, topRight);
  }

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Creates a more complex cross-shaped grass blade for better visibility from all angles
 * This creates two intersecting planes in an X shape
 */
export function createCrossGrassBladeGeometry(): THREE.BufferGeometry {
  const blade1 = createGrassBladeGeometry();
  const blade2 = createGrassBladeGeometry();

  // Rotate second blade 90 degrees
  blade2.rotateY(Math.PI / 2);

  // Merge the two blades
  const mergedGeometry = new THREE.BufferGeometry();

  const positions1 = blade1.getAttribute("position").array;
  const positions2 = blade2.getAttribute("position").array;
  const uvs1 = blade1.getAttribute("uv").array;
  const uvs2 = blade2.getAttribute("uv").array;
  const indices1 = blade1.getIndex()?.array || [];
  const indices2 = blade2.getIndex()?.array || [];

  // Combine positions
  const positions = new Float32Array(positions1.length + positions2.length);
  positions.set(positions1, 0);
  positions.set(positions2, positions1.length);

  // Combine UVs
  const uvs = new Float32Array(uvs1.length + uvs2.length);
  uvs.set(uvs1, 0);
  uvs.set(uvs2, uvs1.length);

  // Combine indices (offset second blade indices)
  const vertexCount1 = positions1.length / 3;
  const indices = new Uint16Array(indices1.length + indices2.length);
  indices.set(indices1, 0);

  for (let i = 0; i < indices2.length; i++) {
    indices[indices1.length + i] = indices2[i] + vertexCount1;
  }

  mergedGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
  );
  mergedGeometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  mergedGeometry.setIndex(new THREE.BufferAttribute(indices, 1));

  mergedGeometry.computeVertexNormals();

  return mergedGeometry;
}

/**
 * Creates a clump of grass blades for more density per instance
 */
export function createGrassClumpGeometry(bladesPerClump = 3): THREE.BufferGeometry {
  const clump = new THREE.BufferGeometry();
  const blades: THREE.BufferGeometry[] = [];

  for (let i = 0; i < bladesPerClump; i++) {
    const blade = createGrassBladeGeometry();

    // Slight random offset and rotation for each blade in the clump
    const angle = (i / bladesPerClump) * Math.PI * 2 + Math.random() * 0.5;
    const offset = 0.05;

    blade.translate(
      Math.cos(angle) * offset,
      0,
      Math.sin(angle) * offset
    );
    blade.rotateY(angle);

    // Slight height variation
    blade.scale(1, 0.9 + Math.random() * 0.2, 1);

    blades.push(blade);
  }

  // Merge all blades into one geometry
  let totalPositions = 0;
  let totalIndices = 0;

  for (const blade of blades) {
    totalPositions += blade.getAttribute("position").count;
    totalIndices += blade.getIndex()?.count || 0;
  }

  const positions = new Float32Array(totalPositions * 3);
  const uvs = new Float32Array(totalPositions * 2);
  const indices = new Uint16Array(totalIndices);

  let posOffset = 0;
  let uvOffset = 0;
  let indexOffset = 0;
  let vertexOffset = 0;

  for (const blade of blades) {
    const pos = blade.getAttribute("position").array;
    const uv = blade.getAttribute("uv").array;
    const idx = blade.getIndex()?.array || [];

    positions.set(pos, posOffset);
    uvs.set(uv, uvOffset);

    for (let i = 0; i < idx.length; i++) {
      indices[indexOffset + i] = idx[i] + vertexOffset;
    }

    posOffset += pos.length;
    uvOffset += uv.length;
    indexOffset += idx.length;
    vertexOffset += blade.getAttribute("position").count;
  }

  clump.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  clump.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  clump.setIndex(new THREE.BufferAttribute(indices, 1));

  clump.computeVertexNormals();

  return clump;
}
