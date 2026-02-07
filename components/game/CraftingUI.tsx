'use client'

import { useState } from 'react'
import { useGameContext } from './GameContext'
import { craftingRecipes, type Recipe, canCraft } from './CraftingRecipes'

interface CraftingUIProps {
  isOpen: boolean
  onClose: () => void
}

export default function CraftingUI({ isOpen, onClose }: CraftingUIProps) {
  const { inventory, craft } = useGameContext()
  const [selectedCategory, setSelectedCategory] = useState<Recipe['category']>('tools')

  const categories: Recipe['category'][] = ['tools', 'weapons', 'blocks', 'misc']
  const recipes = craftingRecipes.filter((r) => r.category === selectedCategory)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/70 pointer-events-auto">
      <div className="absolute bottom-4 right-4 w-96 bg-gray-900 border-2 border-gray-700 rounded-lg shadow-xl max-h-96 overflow-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gray-800 p-4 border-b border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Crafting Menu</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">
              ×
            </button>
          </div>

          {/* Category tabs */}
          <div className="flex gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded text-sm font-semibold capitalize transition-colors ${
                  selectedCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Recipes list */}
        <div className="p-4 space-y-2">
          {recipes.length === 0 ? (
            <p className="text-gray-400 text-center py-4">No recipes in this category</p>
          ) : (
            recipes.map((recipe, idx) => {
              const canCraftIt = canCraft(recipe, inventory)
              return (
                <div key={idx} className="bg-gray-800 p-3 rounded border border-gray-700 hover:border-gray-500">
                  <h3 className="font-semibold text-white mb-2">{recipe.name}</h3>

                  {/* Ingredients */}
                  <div className="text-xs text-gray-400 mb-2">
                    <p className="font-semibold text-gray-300">Ingredients:</p>
                    {Object.entries(recipe.ingredients).map(([item, amount]) => {
                      const hasEnough = (inventory[item] || 0) >= amount
                      return (
                        <p key={item} className={hasEnough ? 'text-green-400' : 'text-red-400'}>
                          {item}: {inventory[item] || 0}/{amount}
                        </p>
                      )
                    })}
                  </div>

                  {/* Output */}
                  <div className="text-xs text-gray-400 mb-3">
                    <p className="font-semibold text-gray-300">Output:</p>
                    {Object.entries(recipe.output).map(([item, amount]) => (
                      <p key={item} className="text-blue-400">
                        {item}: {amount}
                      </p>
                    ))}
                  </div>

                  {/* Craft button */}
                  <button
                    onClick={() => {
                      if (canCraftIt) {
                        craft(recipe.ingredients, recipe.output)
                      }
                    }}
                    disabled={!canCraftIt}
                    className={`w-full py-2 rounded font-semibold text-sm transition-colors ${
                      canCraftIt ? 'bg-green-600 hover:bg-green-700 text-white cursor-pointer' : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {canCraftIt ? 'Craft' : 'Not enough materials'}
                  </button>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
