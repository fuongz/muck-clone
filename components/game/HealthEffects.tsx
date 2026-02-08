'use client'

import { useEffect, useState } from 'react'
import type { PlayerStats } from './PlayerState'

interface HealthEffectsProps {
  stats: PlayerStats
}

export default function HealthEffects({ stats }: HealthEffectsProps) {
  const [pulse, setPulse] = useState(false)

  const healthPercent = stats.health / stats.maxHealth

  // Pulse effect when very low HP
  useEffect(() => {
    if (healthPercent < 0.2 && healthPercent > 0) {
      const interval = setInterval(() => {
        setPulse(prev => !prev)
      }, 500) // Pulse every 500ms
      return () => clearInterval(interval)
    } else {
      setPulse(false)
    }
  }, [healthPercent])

  // Don't show effects if at full health
  if (healthPercent >= 0.5) {
    return null
  }

  // Calculate vignette opacity based on health
  // HP 50-20: fade in red vignette (0 to 0.4)
  // HP < 20: full red vignette (0.4) + grayscale
  const vignetteOpacity = healthPercent >= 0.2
    ? (0.5 - healthPercent) * 1.33 // Maps 0.5-0.2 to 0-0.4
    : 0.4 + (pulse ? 0.1 : 0) // Pulse effect when critical

  const isGrayscale = healthPercent < 0.2

  return (
    <>
      {/* Red vignette overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-40 transition-opacity duration-300"
        style={{
          opacity: vignetteOpacity,
          background: 'radial-gradient(circle at center, transparent 0%, transparent 30%, rgba(139, 0, 0, 0.6) 70%, rgba(80, 0, 0, 0.9) 100%)',
        }}
      />

      {/* Grayscale filter overlay */}
      {isGrayscale && (
        <div
          className="fixed inset-0 pointer-events-none z-40 transition-all duration-500"
          style={{
            backdropFilter: 'grayscale(80%) contrast(0.9)',
            WebkitBackdropFilter: 'grayscale(80%) contrast(0.9)',
          }}
        />
      )}

      {/* Critical health warning text */}
      {healthPercent < 0.2 && healthPercent > 0 && (
        <div
          className={`fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50 transition-opacity duration-300 ${pulse ? 'opacity-100' : 'opacity-50'}`}
        >
          <div className="text-red-600 text-6xl font-bold drop-shadow-[0_0_20px_rgba(139,0,0,0.8)] font-mono">
            ⚠️ LOW HEALTH ⚠️
          </div>
        </div>
      )}
    </>
  )
}
