'use client'

import { useEffect, useRef } from 'react'
import { PlayerStats } from './PlayerState'
import type { PlayerLevel } from './useLevelSystem'

interface PlayerStatsHUDProps {
  stats: PlayerStats
  playerLevel: PlayerLevel
}

export default function PlayerStatsHUD({ stats, playerLevel }: PlayerStatsHUDProps) {
  const healthCanvasRef = useRef<HTMLCanvasElement>(null)
  const staminaCanvasRef = useRef<HTMLCanvasElement>(null)

  // Draw retro health bar
  useEffect(() => {
    const canvas = healthCanvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = 300
    canvas.height = 40

    // Disable image smoothing for pixelated effect
    ctx.imageSmoothingEnabled = false

    const healthPercent = Math.max(0, Math.min(1, stats.health / stats.maxHealth))
    const barWidth = 260
    const barHeight = 24
    const barX = 10
    const barY = 8

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw black border/shadow (offset)
    ctx.fillStyle = '#000000'
    ctx.fillRect(barX + 2, barY + 2, barWidth + 4, barHeight + 4)

    // Draw dark background
    ctx.fillStyle = '#1a1a1a'
    ctx.fillRect(barX, barY, barWidth + 4, barHeight + 4)

    // Draw dark red background (empty health)
    ctx.fillStyle = '#330000'
    ctx.fillRect(barX + 2, barY + 2, barWidth, barHeight)

    // Draw red health bar
    ctx.fillStyle = '#CC0000'
    ctx.fillRect(barX + 2, barY + 2, barWidth * healthPercent, barHeight)

    // Draw health text with outline
    ctx.font = 'bold 16px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const healthText = `${Math.ceil(stats.health)}/${stats.maxHealth}`
    const textX = barX + barWidth / 2 + 2
    const textY = barY + barHeight / 2 + 2

    // Black outline
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 3
    ctx.strokeText(healthText, textX, textY)

    // White fill
    ctx.fillStyle = '#FFFFFF'
    ctx.fillText(healthText, textX, textY)
  }, [stats.health, stats.maxHealth])

  // Draw retro stamina bar
  useEffect(() => {
    const canvas = staminaCanvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = 300
    canvas.height = 40

    // Disable image smoothing for pixelated effect
    ctx.imageSmoothingEnabled = false

    const staminaPercent = Math.max(0, Math.min(1, stats.stamina / stats.maxStamina))
    const barWidth = 260
    const barHeight = 24
    const barX = 10
    const barY = 8

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw black border/shadow (offset)
    ctx.fillStyle = '#000000'
    ctx.fillRect(barX + 2, barY + 2, barWidth + 4, barHeight + 4)

    // Draw dark background
    ctx.fillStyle = '#1a1a1a'
    ctx.fillRect(barX, barY, barWidth + 4, barHeight + 4)

    // Draw dark green background (empty stamina)
    ctx.fillStyle = '#003300'
    ctx.fillRect(barX + 2, barY + 2, barWidth, barHeight)

    // Determine stamina bar color based on amount
    let staminaColor = '#00CC00' // Green (full)
    if (staminaPercent < 0.25) {
      staminaColor = '#CCCC00' // Yellow (low)
    } else if (staminaPercent < 0.5) {
      staminaColor = '#66CC00' // Yellow-green (medium)
    }

    // Draw stamina bar
    ctx.fillStyle = staminaColor
    ctx.fillRect(barX + 2, barY + 2, barWidth * staminaPercent, barHeight)

    // Draw stamina text with outline
    ctx.font = 'bold 16px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    const staminaText = `${Math.ceil(stats.stamina)}/${stats.maxStamina}`
    const textX = barX + barWidth / 2 + 2
    const textY = barY + barHeight / 2 + 2

    // Black outline
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 3
    ctx.strokeText(staminaText, textX, textY)

    // White fill
    ctx.fillStyle = '#FFFFFF'
    ctx.fillText(staminaText, textX, textY)
  }, [stats.stamina, stats.maxStamina])

  return (
    <div className="fixed top-4 left-4 pointer-events-none select-none z-50">
      {/* Health bar */}
      <div className="mb-2">
        <div className="text-white text-sm font-bold mb-1 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] font-mono">
          ❤️ HEALTH
        </div>
        <canvas
          ref={healthCanvasRef}
          className="image-rendering-pixelated drop-shadow-lg"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>

      {/* Stamina bar */}
      <div className="mb-2">
        <div className="text-white text-sm font-bold mb-1 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] font-mono">
          ⚡ STAMINA
        </div>
        <canvas
          ref={staminaCanvasRef}
          className="image-rendering-pixelated drop-shadow-lg"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>

      {/* Level and Stats indicator */}
      <div className="bg-black/80 border-2 border-white/40 px-3 py-1 inline-block mb-2">
        <span className="text-yellow-400 text-sm font-bold font-mono">
          LVL {playerLevel.level}
        </span>
        <span className="text-gray-400 text-xs ml-2 font-mono">
          XP: {playerLevel.currentXP}/{playerLevel.xpToNextLevel}
        </span>
      </div>

      {/* Stats Display */}
      <div className="bg-black/80 border-2 border-blue-400/40 px-3 py-2 inline-block">
        <div className="text-blue-400 text-xs font-bold font-mono mb-1">📊 STATS:</div>
        <div className="space-y-1">
          <div className="text-white text-xs font-mono">
            <span className="text-red-400">❤️ HP:</span> {stats.maxHealth}
            {playerLevel.bonusStats.healthBonus > 0 && (
              <span className="text-green-400"> (+{playerLevel.bonusStats.healthBonus})</span>
            )}
          </div>
          <div className="text-white text-xs font-mono">
            <span className="text-orange-400">⚔️ DMG:</span> 10
            {playerLevel.bonusStats.damageBonus > 0 && (
              <span className="text-green-400"> (+{playerLevel.bonusStats.damageBonus})</span>
            )}
          </div>
          <div className="text-white text-xs font-mono">
            <span className="text-cyan-400">🏃 SPD:</span> 5.0
            {playerLevel.bonusStats.speedBonus > 0 && (
              <span className="text-green-400"> (+{(playerLevel.bonusStats.speedBonus * 100).toFixed(0)}%)</span>
            )}
          </div>
        </div>
      </div>

      {/* Stamina info tooltip */}
      <div className="mt-2 bg-black/70 border border-green-500/50 p-2 text-xs text-white max-w-xs font-mono">
        <div className="text-green-400 font-bold mb-1">⚡ Stamina System:</div>
        <div className="space-y-0.5 text-gray-300">
          <div>• Sprint: -0.3/frame</div>
          <div>• Jump: -10</div>
          <div>• Attack: -5</div>
          <div>• Regen: +0.5/frame (when idle)</div>
          <div className="text-yellow-400 mt-1">⚠️ Can't act when exhausted!</div>
        </div>
      </div>
    </div>
  )
}
