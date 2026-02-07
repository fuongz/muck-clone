import { useRef, useCallback } from 'react'
import { PlayerStats, consumeStamina, regenerateStamina, hasStamina, STAMINA_COSTS } from './PlayerState'

interface UseStaminaProps {
  stats: PlayerStats
  setStats: (stats: PlayerStats | ((prev: PlayerStats) => PlayerStats)) => void
}

/**
 * Custom hook for managing stamina consumption and regeneration
 *
 * Usage:
 * const { canSprint, canJump, canAttack, useSprint, useJump, useAttack, updateStamina } = useStamina({ stats, setStats })
 *
 * Call updateStamina() in your game loop (useFrame) to handle regeneration
 * Call use* functions when player performs actions
 */
export function useStamina({ stats, setStats }: UseStaminaProps) {
  const lastActionTimeRef = useRef(0)
  const isExhaustedRef = useRef(false)

  // Check if player can perform actions
  const canSprint = useCallback(() => {
    return hasStamina(stats, STAMINA_COSTS.SPRINT)
  }, [stats])

  const canJump = useCallback(() => {
    return hasStamina(stats, STAMINA_COSTS.JUMP)
  }, [stats])

  const canAttack = useCallback(() => {
    return hasStamina(stats, STAMINA_COSTS.ATTACK)
  }, [stats])

  const canDodge = useCallback(() => {
    return hasStamina(stats, STAMINA_COSTS.DODGE)
  }, [stats])

  const canBlock = useCallback(() => {
    return hasStamina(stats, STAMINA_COSTS.BLOCK)
  }, [stats])

  // Consume stamina for actions
  const useSprint = useCallback(() => {
    if (canSprint()) {
      setStats((prev) => consumeStamina(prev, STAMINA_COSTS.SPRINT))
      lastActionTimeRef.current = Date.now()
      return true
    }
    return false
  }, [canSprint, setStats])

  const useJump = useCallback(() => {
    if (canJump()) {
      setStats((prev) => consumeStamina(prev, STAMINA_COSTS.JUMP))
      lastActionTimeRef.current = Date.now()
      return true
    }
    return false
  }, [canJump, setStats])

  const useAttack = useCallback(() => {
    if (canAttack()) {
      setStats((prev) => consumeStamina(prev, STAMINA_COSTS.ATTACK))
      lastActionTimeRef.current = Date.now()
      return true
    }
    return false
  }, [canAttack, setStats])

  const useDodge = useCallback(() => {
    if (canDodge()) {
      setStats((prev) => consumeStamina(prev, STAMINA_COSTS.DODGE))
      lastActionTimeRef.current = Date.now()
      return true
    }
    return false
  }, [canDodge, setStats])

  const useBlock = useCallback(() => {
    if (canBlock()) {
      setStats((prev) => consumeStamina(prev, STAMINA_COSTS.BLOCK))
      lastActionTimeRef.current = Date.now()
      return true
    }
    return false
  }, [canBlock, setStats])

  // Call this in your game loop (useFrame) to regenerate stamina
  const updateStamina = useCallback(() => {
    const now = Date.now()
    const timeSinceAction = now - lastActionTimeRef.current

    // If stamina is at 0, mark as exhausted and require 2 seconds before regeneration starts
    if (stats.stamina <= 0) {
      isExhaustedRef.current = true
      return
    }

    // If exhausted, wait 2 seconds before regeneration starts
    if (isExhaustedRef.current && timeSinceAction < 2000) {
      return
    }

    // Clear exhausted state
    if (isExhaustedRef.current && timeSinceAction >= 2000) {
      isExhaustedRef.current = false
    }

    // Regenerate stamina if no action for 500ms (passive regen delay)
    if (timeSinceAction > 500) {
      setStats((prev) => regenerateStamina(prev, 0.5))
    }
  }, [stats.stamina, setStats])

  return {
    // Check functions
    canSprint,
    canJump,
    canAttack,
    canDodge,
    canBlock,

    // Use functions
    useSprint,
    useJump,
    useAttack,
    useDodge,
    useBlock,

    // Update function (call in game loop)
    updateStamina,

    // State
    isExhausted: isExhaustedRef.current,
  }
}
