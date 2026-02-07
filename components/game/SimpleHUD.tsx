'use client'

interface SimpleHUDProps {
  playerPos: number[]
  playerStats: {
    moveSpeed: number
    attackSpeed: number
    jumpHeight: number
  }
}

export default function SimpleHUD({ playerPos, playerStats }: SimpleHUDProps) {
  return (
    <>
      {/* Crosshair */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div className="w-6 h-6 border-2 border-red-500 rounded-full" />
        <div className="w-1 h-3 bg-red-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute top-1/2 left-1/2 w-8 h-8">
          <div className="absolute top-0 left-1/2 w-0.5 h-2 bg-red-500 transform -translate-x-1/2" />
          <div className="absolute bottom-0 left-1/2 w-0.5 h-2 bg-red-500 transform -translate-x-1/2" />
          <div className="absolute left-0 top-1/2 w-2 h-0.5 bg-red-500 transform -translate-y-1/2" />
          <div className="absolute right-0 top-1/2 w-2 h-0.5 bg-red-500 transform -translate-y-1/2" />
        </div>
      </div>

      {/* Sword stats - Right middle */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/70 text-white p-3 rounded text-sm border border-red-500/50">
        <div className="font-bold text-red-400">⚔️ Sword</div>
        <div>ATK: 10</div>
        <div className="text-xs text-gray-400 mt-1">Click enemy to attack</div>
        <div className="text-xs text-yellow-400 mt-1">Cost: 5 stamina</div>
      </div>

      {/* Player stats - Right middle (below sword) */}
      <div className="absolute right-4 top-1/2 translate-y-12 bg-black/70 text-white p-3 rounded text-sm border border-blue-500/50">
        <div className="font-bold text-blue-400 mb-2">📊 Player Stats</div>
        <div className="space-y-1">
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">Move Speed:</span>
            <span className="text-green-400 font-bold">{playerStats.moveSpeed.toFixed(1)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">Attack Speed:</span>
            <span className="text-yellow-400 font-bold">{playerStats.attackSpeed.toFixed(1)}/s</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">Jump Height:</span>
            <span className="text-purple-400 font-bold">{playerStats.jumpHeight.toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Position info */}
      <div className="absolute top-4 right-4 bg-black/50 text-white p-3 rounded text-sm font-mono">
        <div>X: {playerPos[0].toFixed(1)}</div>
        <div>Y: {playerPos[1].toFixed(1)}</div>
        <div>Z: {playerPos[2].toFixed(1)}</div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-4 right-4 bg-black/50 text-white p-4 rounded text-sm">
        <div className="font-bold mb-2">🎮 Controls</div>
        <div>WASD - Move</div>
        <div>SHIFT - Sprint <span className="text-yellow-400">(-0.3 stamina/frame)</span></div>
        <div>SPACE - Jump <span className="text-yellow-400">(-10 stamina)</span></div>
        <div>Mouse - Look Around</div>
        <div className="text-red-400 font-bold mt-2">Click Enemy - Attack <span className="text-yellow-400">(-5 stamina)</span></div>
        <div className="text-gray-400 text-xs mt-2">G - Spawn Enemy</div>
      </div>
    </>
  )
}
