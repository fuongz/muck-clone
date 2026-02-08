export interface PlayerStats {
  health: number
  maxHealth: number
  stamina: number
  maxStamina: number
  hunger: number
  maxHunger: number
  experience: number
  level: number
}

export const initialPlayerStats: PlayerStats = {
  health: 100,
  maxHealth: 100,
  stamina: 100,
  maxStamina: 100,
  hunger: 100,
  maxHunger: 100,
  experience: 0,
  level: 1,
}

export function damagePlayer(stats: PlayerStats, damage: number): PlayerStats {
  return {
    ...stats,
    health: Math.max(0, stats.health - damage),
  }
}

export function healPlayer(stats: PlayerStats, amount: number): PlayerStats {
  return {
    ...stats,
    health: Math.min(stats.maxHealth, stats.health + amount),
  }
}

export function feedPlayer(stats: PlayerStats, amount: number): PlayerStats {
  return {
    ...stats,
    hunger: Math.min(stats.maxHunger, stats.hunger + amount),
  }
}

export function decreaseHunger(stats: PlayerStats, amount: number): PlayerStats {
  return {
    ...stats,
    hunger: Math.max(0, stats.hunger - amount),
  }
}

export function addExperience(stats: PlayerStats, amount: number): PlayerStats {
  const newExp = stats.experience + amount
  const expPerLevel = 100
  const newLevel = Math.floor(newExp / expPerLevel) + 1
  const maxHealth = 100 + (newLevel - 1) * 10
  const maxStamina = 100 + (newLevel - 1) * 10 // Gain +10 max stamina per level

  return {
    ...stats,
    experience: newExp,
    level: newLevel,
    maxHealth,
    maxStamina,
    health: Math.min(stats.health, maxHealth),
    stamina: Math.min(stats.stamina, maxStamina),
  }
}

/**
 * Stamina System:
 * - Used for sprinting, jumping, and attacking
 * - Regenerates slowly when not performing actions
 * - Cannot sprint/jump when stamina is too low
 */

// Consume stamina for actions
export function consumeStamina(stats: PlayerStats, amount: number): PlayerStats {
  return {
    ...stats,
    stamina: Math.max(0, stats.stamina - amount),
  }
}

// Regenerate stamina over time (passive)
export function regenerateStamina(stats: PlayerStats, amount: number = 0.5): PlayerStats {
  // Don't regenerate if exhausted (stamina at 0) - add 1 second cooldown
  if (stats.stamina <= 0) return stats

  return {
    ...stats,
    stamina: Math.min(stats.maxStamina, stats.stamina + amount),
  }
}

// Check if player has enough stamina for an action
export function hasStamina(stats: PlayerStats, required: number): boolean {
  return stats.stamina >= required
}

// Stamina costs for different actions
export const STAMINA_COSTS = {
  SPRINT: 0.3,      // Per frame while sprinting (18/sec at 60fps)
  JUMP: 10,         // Per jump
  ATTACK: 5,        // Per attack
  DODGE: 20,        // Per dodge/roll
  BLOCK: 0.2,       // Per frame while blocking
} as const
