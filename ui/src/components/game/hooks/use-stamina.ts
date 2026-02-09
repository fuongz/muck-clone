import { useCallback, useRef } from "react";
import {
	consumeStamina,
	hasStamina,
	type PlayerStats,
	regenerateStamina,
	STAMINA_COSTS,
} from "./../states";

interface UseStaminaProps {
	stats: PlayerStats;
	setStats: (stats: PlayerStats | ((prev: PlayerStats) => PlayerStats)) => void;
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
	const lastActionTimeRef = useRef(0);
	const lastMovementTimeRef = useRef(0);
	const isExhaustedRef = useRef(false);

	// Check if player can perform actions
	const canSprint = useCallback(() => {
		return hasStamina(stats, STAMINA_COSTS.SPRINT);
	}, [stats]);

	const canJump = useCallback(() => {
		return hasStamina(stats, STAMINA_COSTS.JUMP);
	}, [stats]);

	const canAttack = useCallback(() => {
		return hasStamina(stats, STAMINA_COSTS.ATTACK);
	}, [stats]);

	const canDodge = useCallback(() => {
		return hasStamina(stats, STAMINA_COSTS.DODGE);
	}, [stats]);

	const canBlock = useCallback(() => {
		return hasStamina(stats, STAMINA_COSTS.BLOCK);
	}, [stats]);

	// Consume stamina for actions
	const useSprint = useCallback(() => {
		if (canSprint()) {
			setStats((prev) => consumeStamina(prev, STAMINA_COSTS.SPRINT));
			lastActionTimeRef.current = Date.now();
			return true;
		}
		return false;
	}, [canSprint, setStats]);

	const useJump = useCallback(() => {
		if (canJump()) {
			setStats((prev) => consumeStamina(prev, STAMINA_COSTS.JUMP));
			lastActionTimeRef.current = Date.now();
			return true;
		}
		return false;
	}, [canJump, setStats]);

	const useAttack = useCallback(() => {
		if (canAttack()) {
			setStats((prev) => consumeStamina(prev, STAMINA_COSTS.ATTACK));
			lastActionTimeRef.current = Date.now();
			return true;
		}
		return false;
	}, [canAttack, setStats]);

	const useDodge = useCallback(() => {
		if (canDodge()) {
			setStats((prev) => consumeStamina(prev, STAMINA_COSTS.DODGE));
			lastActionTimeRef.current = Date.now();
			return true;
		}
		return false;
	}, [canDodge, setStats]);

	const useBlock = useCallback(() => {
		if (canBlock()) {
			setStats((prev) => consumeStamina(prev, STAMINA_COSTS.BLOCK));
			lastActionTimeRef.current = Date.now();
			return true;
		}
		return false;
	}, [canBlock, setStats]);

	// Call this in your game loop (useFrame) to regenerate stamina
	// Pass isMoving=true when player is moving (W/A/S/D pressed)
	const updateStamina = useCallback(
		(isMoving: boolean = false) => {
			const now = Date.now();
			const timeSinceAction = now - lastActionTimeRef.current;

			// Update last movement time if player is currently moving
			if (isMoving) {
				lastMovementTimeRef.current = now;
			}

			const timeSinceMovement = now - lastMovementTimeRef.current;

			// If stamina is at 0, mark as exhausted and update the last action time
			if (stats.stamina <= 0 && !isExhaustedRef.current) {
				isExhaustedRef.current = true;
				lastActionTimeRef.current = now; // Record when we became exhausted
			}

			// If exhausted, wait 2 seconds before regeneration starts
			if (isExhaustedRef.current && timeSinceAction < 2000) {
				return;
			}

			// Clear exhausted state
			if (isExhaustedRef.current && timeSinceAction >= 2000) {
				isExhaustedRef.current = false;
			}

			// Regenerate stamina only if:
			// 1. No action for 500ms (passive regen delay)
			// 2. Player has been standing still for more than 1 second
			if (timeSinceAction > 500 && timeSinceMovement > 1000) {
				setStats((prev) => regenerateStamina(prev, 0.2)); // Reduced from 0.5 for more realism
			}
		},
		[stats.stamina, setStats],
	);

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
	};
}
