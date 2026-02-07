'use client'

interface HUDProps {
  inventory: Record<string, number>
  timeOfDay: number
}

export default function HUD({ inventory, timeOfDay }: HUDProps) {
  const isDaytime = timeOfDay < 0.5

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Crosshair */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="w-6 h-6 border-2 border-white/50">
          <div className="w-1 h-1 bg-white absolute top-2 left-2"></div>
        </div>
      </div>

      {/* Time indicator */}
      <div className="absolute top-4 right-4 text-white text-sm">
        <div className="bg-black/50 px-3 py-2 rounded">
          {isDaytime ? '☀️ Day' : '🌙 Night'}
        </div>
      </div>

      {/* Inventory */}
      <div className="absolute bottom-4 left-4 text-white pointer-events-auto">
        <div className="bg-black/50 p-4 rounded">
          <div className="font-bold mb-2">Inventory</div>
          {Object.entries(inventory).map(([item, count]) => {
            if (count === 0) return null
            return (
              <div key={item} className="text-sm">
                {item}: {count}
              </div>
            )
          })}
          {Object.values(inventory).every((v) => v === 0) && <div className="text-xs text-gray-400">Empty</div>}
        </div>
      </div>

      {/* Controls help */}
      <div className="absolute bottom-4 right-4 text-white pointer-events-auto">
        <div className="bg-black/50 p-4 rounded text-sm">
          <div className="font-bold mb-2">Controls</div>
          <div>WASD - Move</div>
          <div>SPACE - Jump</div>
          <div>Mouse - Look</div>
          <div>Click - Mine</div>
          <div className="mt-2 pt-2 border-t border-gray-600">
            <div>C - Crafting Menu</div>
            <div>E - Place Block</div>
          </div>
        </div>
      </div>
    </div>
  )
}
