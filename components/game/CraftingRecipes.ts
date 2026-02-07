export interface Recipe {
  name: string
  ingredients: Record<string, number>
  output: Record<string, number>
  category: 'tools' | 'weapons' | 'blocks' | 'misc'
}

export const craftingRecipes: Recipe[] = [
  // Tools
  {
    name: 'Wooden Pickaxe',
    ingredients: { wood: 5 },
    output: { wooden_pickaxe: 1 },
    category: 'tools',
  },
  {
    name: 'Stone Pickaxe',
    ingredients: { wood: 3, stone: 8 },
    output: { stone_pickaxe: 1 },
    category: 'tools',
  },
  {
    name: 'Stone Axe',
    ingredients: { wood: 3, stone: 5 },
    output: { stone_axe: 1 },
    category: 'tools',
  },

  // Weapons
  {
    name: 'Wooden Sword',
    ingredients: { wood: 6 },
    output: { wooden_sword: 1 },
    category: 'weapons',
  },
  {
    name: 'Stone Sword',
    ingredients: { wood: 2, stone: 8 },
    output: { stone_sword: 1 },
    category: 'weapons',
  },

  // Blocks
  {
    name: 'Wood Block',
    ingredients: { wood_log: 1 },
    output: { wood_block: 4 },
    category: 'blocks',
  },
  {
    name: 'Dirt Block',
    ingredients: { dirt: 1 },
    output: { dirt_block: 1 },
    category: 'blocks',
  },

  // Miscellaneous
  {
    name: 'Workbench',
    ingredients: { wood: 10 },
    output: { workbench: 1 },
    category: 'misc',
  },
  {
    name: 'Chest',
    ingredients: { wood: 8 },
    output: { chest: 1 },
    category: 'misc',
  },
]

export function getRecipesByCategory(category: Recipe['category']): Recipe[] {
  return craftingRecipes.filter((recipe) => recipe.category === category)
}

export function canCraft(recipe: Recipe, inventory: Record<string, number>): boolean {
  return Object.entries(recipe.ingredients).every(([item, required]) => (inventory[item] || 0) >= required)
}
