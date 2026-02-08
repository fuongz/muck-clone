'use client'

import { useEffect, useState } from 'react'

interface GameOverDialogProps {
  onRestart: () => void
}

export default function GameOverDialog({ onRestart }: GameOverDialogProps) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    // Delay showing the dialog for dramatic effect
    const timer = setTimeout(() => setShow(true), 500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm">
      <div
        className={`transform transition-all duration-700 ${
          show ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
        }`}
      >
        <div className="bg-gradient-to-b from-gray-900 to-black border-4 border-red-600 rounded-lg p-8 shadow-2xl max-w-md">
          {/* Skull or death icon */}
          <div className="text-center mb-6">
            <div className="text-8xl mb-4 animate-pulse">💀</div>
            <h1 className="text-5xl font-bold text-red-600 mb-2 font-mono drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]">
              GAME OVER
            </h1>
            <div className="text-xl text-gray-400 font-mono">You have been defeated</div>
          </div>

          {/* Stats summary (optional) */}
          <div className="bg-black/50 border-2 border-gray-700 rounded p-4 mb-6">
            <div className="text-center text-gray-300 font-mono">
              <div className="text-sm mb-2 text-gray-500">Final Status</div>
              <div className="text-red-500 text-lg font-bold">❤️ Health: 0</div>
            </div>
          </div>

          {/* Restart button */}
          <button
            onClick={onRestart}
            className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-4 px-6 rounded-lg border-2 border-red-400 shadow-lg transform hover:scale-105 transition-all duration-200 font-mono text-xl active:scale-95"
          >
            🔄 RESTART GAME
          </button>

          {/* Tips */}
          <div className="mt-4 text-center text-gray-500 text-sm font-mono">
            <div>💡 Tip: Keep your health above 50 to avoid damage effects</div>
            <div className="mt-1">⚔️ Press G to spawn enemies for practice</div>
          </div>
        </div>
      </div>
    </div>
  )
}
