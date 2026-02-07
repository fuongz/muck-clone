export type VoxelType = 'grass' | 'stone' | 'dirt' | 'water' | 'wood' | 'empty'

export class VoxelMap {
  private blocks: Map<string, VoxelType> = new Map()
  private chunkSize: number

  constructor(chunkSize: number = 32) {
    this.chunkSize = chunkSize
  }

  private getKey(x: number, y: number, z: number): string {
    return `${x},${y},${z}`
  }

  getBlock(x: number, y: number, z: number): VoxelType {
    return this.blocks.get(this.getKey(x, y, z)) || 'empty'
  }

  setBlock(x: number, y: number, z: number, type: VoxelType): void {
    const key = this.getKey(x, y, z)
    if (type === 'empty') {
      this.blocks.delete(key)
    } else {
      this.blocks.set(key, type)
    }
  }

  removeBlock(x: number, y: number, z: number): void {
    this.blocks.delete(this.getKey(x, y, z))
  }

  placeBlock(x: number, y: number, z: number, type: VoxelType): void {
    this.setBlock(x, y, z, type)
  }

  isBlockSolid(x: number, y: number, z: number): boolean {
    const block = this.getBlock(x, y, z)
    return block !== 'empty' && block !== 'water'
  }

  getChunkCoordinates(x: number, y: number, z: number): [number, number, number] {
    return [
      Math.floor(x / this.chunkSize),
      Math.floor(y / this.chunkSize),
      Math.floor(z / this.chunkSize),
    ]
  }

  getAllBlocks(): Array<[number, number, number, VoxelType]> {
    return Array.from(this.blocks.entries()).map(([key, type]) => {
      const [x, y, z] = key.split(',').map(Number)
      return [x, y, z, type] as [number, number, number, VoxelType]
    })
  }

  getBlocksInChunk(chunkX: number, chunkY: number, chunkZ: number) {
    const minX = chunkX * this.chunkSize
    const minY = chunkY * this.chunkSize
    const minZ = chunkZ * this.chunkSize
    const maxX = minX + this.chunkSize
    const maxY = minY + this.chunkSize
    const maxZ = minZ + this.chunkSize

    return Array.from(this.blocks.entries())
      .filter(([key]) => {
        const [x, y, z] = key.split(',').map(Number)
        return x >= minX && x < maxX && y >= minY && y < maxY && z >= minZ && z < maxZ
      })
      .map(([key, type]) => {
        const [x, y, z] = key.split(',').map(Number)
        return { x, y, z, type }
      })
  }

  clear(): void {
    this.blocks.clear()
  }
}
