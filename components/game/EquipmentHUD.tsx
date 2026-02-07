'use client'

import { useEffect } from 'react'
import { useGameContext } from './GameContext'
import { WEAPONS, WeaponType } from './WeaponTypes'

export default function EquipmentHUD() {
  const { equippedWeapon, setEquippedWeapon } = useGameContext()

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Only handle keys when not typing in an input
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return
      }

      switch (e.key) {
        case '1':
          setEquippedWeapon('sword')
          break
        case '2':
          setEquippedWeapon('pickaxe')
          break
        case '3':
          setEquippedWeapon('axe')
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => {
      window.removeEventListener('keydown', handleKeyPress)
    }
  }, [setEquippedWeapon])

  const weapons: WeaponType[] = ['sword', 'pickaxe', 'axe']
  const keyBindings = ['1', '2', '3']

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-auto">
      <div className="flex gap-2">
        {weapons.map((weapon, index) => {
          const weaponConfig = WEAPONS[weapon]
          const isEquipped = equippedWeapon === weapon

          return (
            <div
              key={weapon}
              className={`
                relative w-16 h-16 rounded-lg border-2 transition-all
                ${isEquipped
                  ? 'border-yellow-400 bg-yellow-900/50 scale-110'
                  : 'border-gray-600 bg-gray-800/70 hover:border-gray-400'
                }
              `}
            >
              {/* Key binding indicator */}
              <div className="absolute -top-2 -left-2 w-6 h-6 bg-gray-900 border border-gray-600 rounded flex items-center justify-center text-xs font-bold text-white">
                {keyBindings[index]}
              </div>

              {/* Weapon icon/representation */}
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-2xl">
                  {weapon === 'sword' && '⚔️'}
                  {weapon === 'pickaxe' && '⛏️'}
                  {weapon === 'axe' && '🪓'}
                </div>
              </div>

              {/* Weapon name tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                {weaponConfig.name}
                <div className="text-gray-400 text-[10px]">
                  Damage: {weaponConfig.damage}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Current weapon display */}
      <div className="mt-2 text-center text-white text-sm font-semibold bg-black/50 rounded px-3 py-1">
        {WEAPONS[equippedWeapon].name}
      </div>
    </div>
  )
}
