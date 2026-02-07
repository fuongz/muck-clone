# Stamina System Documentation

## Overview
The stamina system adds energy management to player actions. Players must manage their stamina when sprinting, jumping, attacking, and performing other actions.

## How It Works

### Stamina Stats
- **Current Stamina**: `stats.stamina` (0-100 by default)
- **Max Stamina**: `stats.maxStamina` (100 + 10 per level)
- **Regeneration**: +0.5 per frame when idle (30/sec at 60fps)
- **Exhaustion**: When stamina hits 0, no actions possible and 2-second cooldown before regen

### Stamina Costs

| Action | Cost | Description |
|--------|------|-------------|
| **Sprint** | 0.3/frame | ~18/sec at 60fps |
| **Jump** | 10 | One-time cost per jump |
| **Attack** | 5 | One-time cost per attack |
| **Dodge** | 20 | One-time cost for dodge roll |
| **Block** | 0.2/frame | ~12/sec while blocking |

### Visual Feedback
- **Green Bar** (75-100%): Full stamina
- **Yellow-Green** (50-75%): Medium stamina
- **Yellow** (0-50%): Low stamina - warning!
- **Flashing/Empty** (0%): Exhausted - can't act!

## Integration Example

### 1. Update Game Component

```tsx
import { useState } from 'react'
import { initialPlayerStats } from './PlayerState'
import PlayerStatsHUD from './PlayerStatsHUD'
import { useStamina } from './useStamina'

export default function Game() {
  const [stats, setStats] = useState(initialPlayerStats)

  const stamina = useStamina({ stats, setStats })

  return (
    <>
      <PlayerStatsHUD stats={stats} />
      {/* Pass stamina hooks to your game scene */}
      <GameScene stamina={stamina} stats={stats} setStats={setStats} />
    </>
  )
}
```

### 2. Update Movement System

```tsx
import { useFrame } from '@react-three/fiber'
import { useStamina } from './useStamina'

function PlayerController({ stamina }) {
  const keys = useKeyboardControls()

  useFrame(() => {
    // Update stamina regeneration every frame
    stamina.updateStamina()

    // Sprint logic
    const isSprinting = keys.shift && keys.forward
    if (isSprinting) {
      if (stamina.useSprint()) {
        // Apply sprint speed boost
        velocity.x *= 1.5
      } else {
        // Not enough stamina - walk speed only
      }
    }

    // Jump logic
    if (keys.space && isGrounded) {
      if (stamina.useJump()) {
        // Apply jump velocity
        velocity.y = 5
      } else {
        // Can't jump - no stamina
        console.log("Too tired to jump!")
      }
    }
  })
}
```

### 3. Update Combat System

```tsx
function CombatSystem({ stamina }) {
  const handleAttack = () => {
    if (stamina.useAttack()) {
      // Perform attack
      dealDamage(enemy, 10)
    } else {
      // Not enough stamina
      showMessage("Too exhausted to attack!")
    }
  }

  return (
    <mesh onClick={handleAttack}>
      {/* Weapon mesh */}
    </mesh>
  )
}
```

## Direct API Usage (Advanced)

If you don't want to use the `useStamina` hook:

```tsx
import {
  consumeStamina,
  regenerateStamina,
  hasStamina,
  STAMINA_COSTS
} from './PlayerState'

// Check if player can sprint
if (hasStamina(stats, STAMINA_COSTS.SPRINT)) {
  // Consume stamina
  setStats(prev => consumeStamina(prev, STAMINA_COSTS.SPRINT))
}

// Regenerate stamina (call in useFrame)
setStats(prev => regenerateStamina(prev, 0.5))
```

## Balancing Tips

### Make stamina more forgiving:
```tsx
// In PlayerState.ts
export const STAMINA_COSTS = {
  SPRINT: 0.2,  // Reduced from 0.3
  JUMP: 5,      // Reduced from 10
  ATTACK: 3,    // Reduced from 5
}
```

### Increase regeneration:
```tsx
// Faster regen
regenerateStamina(stats, 1.0) // Double speed
```

### Remove exhaustion penalty:
```tsx
// In useStamina.ts - remove the exhaustion check
if (stats.stamina <= 0) {
  isExhaustedRef.current = true
  return  // <-- Remove this to allow instant regen
}
```

## Future Enhancements
- [ ] Stamina potions/items
- [ ] Stamina regen bonuses from food
- [ ] Equipment that affects stamina costs
- [ ] Talents/skills to reduce stamina costs
- [ ] Passive stamina regen while standing still vs. walking
