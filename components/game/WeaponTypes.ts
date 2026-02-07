export type WeaponType = 'sword' | 'pickaxe' | 'axe'

export interface WeaponConfig {
  name: string
  type: WeaponType
  damage: number
  attackSpeed: number
}

export const WEAPONS: Record<WeaponType, WeaponConfig> = {
  sword: {
    name: 'Sword',
    type: 'sword',
    damage: 10,
    attackSpeed: 1.0,
  },
  pickaxe: {
    name: 'Pickaxe',
    type: 'pickaxe',
    damage: 8,
    attackSpeed: 0.8,
  },
  axe: {
    name: 'Axe',
    type: 'axe',
    damage: 12,
    attackSpeed: 0.6,
  },
}
