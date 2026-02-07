'use client'

import { PlayerStats } from './PlayerState'

interface PlayerHUDProps {
  stats: PlayerStats
}

export default function PlayerHUD({ stats }: PlayerHUDProps) {
  const healthPercent = (stats.health / stats.maxHealth) * 100
  const hungerPercent = (stats.hunger / stats.maxHunger) * 100

  return (
    <div className="absolute top-4 left-4 text-white pointer-events-auto">
      {/* Health Bar */}
      <div className="mb-3">
        <div className="text-xs font-bold mb-1">
          Health: {Math.ceil(stats.health)} / {stats.maxHealth}
        </div>
        <div className="w-32 h-6 bg-gray-700 border-2 border-gray-500 rounded overflow-hidden">
          <div
            className="h-full bg-red-600 transition-all"
            style={{ width: `${healthPercent}%` }}
          />
        </div>
      </div>

      {/* Hunger Bar */}
      <div className="mb-3">
        <div className="text-xs font-bold mb-1">
          Hunger: {Math.ceil(stats.hunger)} / {stats.maxHunger}
        </div>
        <div className="w-32 h-6 bg-gray-700 border-2 border-gray-500 rounded overflow-hidden">
          <div
            className="h-full bg-yellow-600 transition-all"
            style={{ width: `${hungerPercent}%` }}
          />
        </div>
      </div>

      {/* Level and Experience */}
      <div className="bg-black/50 p-2 rounded text-xs">
        <div className="font-bold">Level: {stats.level}</div>
        <div className="text-gray-400">EXP: {stats.experience}</div>
      </div>
    </div>
  )
}
