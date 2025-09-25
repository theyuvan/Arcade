import { useState, useEffect } from 'react'
import Image from 'next/image'

interface GameAssetProps {
  category: string
  sprite: string
  name: string
  fallbackEmoji: string
}

export const GameAsset: React.FC<GameAssetProps> = ({ 
  category, 
  sprite, 
  name, 
  fallbackEmoji 
}) => {
  const [imageError, setImageError] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  
  const assetUrl = `http://localhost:3001/assets/${category}/${sprite}`

  useEffect(() => {
    setImageError(false)
    setImageLoaded(false)
  }, [sprite])

  return (
    <div className="text-center">
      <div className="w-12 h-12 mx-auto mb-2 bg-gray-800/50 rounded border border-gray-600 flex items-center justify-center overflow-hidden relative">
        {!imageError && sprite ? (
          <>
            <Image
              src={assetUrl}
              alt={name}
              width={48}
              height={48}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </>
        ) : (
          <span className="text-2xl">{fallbackEmoji}</span>
        )}
      </div>
      <p className="text-xs text-gray-400 capitalize">{category}</p>
      <p className="text-xs text-white font-pixel truncate" title={name}>
        {name}
      </p>
    </div>
  )
}

interface GameCardProps {
  gameData: {
    gameSpec: {
      hero: { name: string; sprite: string; category: string }
      enemy: { name: string; sprite: string; category: string }
      collectible: { name: string; sprite: string; category: string }
      background: { name: string; sprite: string; category: string }
      theme: string
    }
    metadata: {
      assetsFound: number
      totalAssets: number
      aiProvider: string
      generationTime?: string
    }
    gameHash?: string
  }
  onPlay?: () => void
  onDetails?: () => void
  onBlockchain?: () => void
  showBlockchain?: boolean
}

export const GameCard: React.FC<GameCardProps> = ({
  gameData,
  onPlay,
  onDetails,
  onBlockchain,
  showBlockchain = false
}) => {
  const { gameSpec, metadata } = gameData
  
  const formatGameTitle = (theme: string, heroName: string): string => {
    if (heroName && theme) {
      return `${heroName}: ${theme}`
    }
    return theme || 'Untitled Game'
  }

  const calculateDifficulty = (assetsFound: number): string => {
    if (assetsFound >= 4) return 'Hard'
    if (assetsFound >= 3) return 'Medium'
    return 'Easy'
  }

  return (
    <div className="bg-gray-900/50 border border-cyan-400/30 backdrop-blur-sm hover:border-cyan-400 transition-all duration-300 hover:scale-105 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-xl font-pixel text-cyan-400 truncate">
          {formatGameTitle(gameSpec.theme, gameSpec.hero.name)}
        </h4>
        <span className="px-2 py-1 rounded text-xs font-pixel bg-green-500/20 text-green-400 border border-green-500 whitespace-nowrap">
          Ready to Play
        </span>
      </div>
      
      {/* Game Assets Display */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <GameAsset
          category={gameSpec.hero.category}
          sprite={gameSpec.hero.sprite}
          name={gameSpec.hero.name}
          fallbackEmoji="🦸"
        />
        <GameAsset
          category={gameSpec.enemy?.category || 'enemies'}
          sprite={gameSpec.enemy?.sprite || ''}
          name={gameSpec.enemy?.name || 'None'}
          fallbackEmoji="👹"
        />
        <GameAsset
          category={gameSpec.collectible.category}
          sprite={gameSpec.collectible.sprite}
          name={gameSpec.collectible.name}
          fallbackEmoji="💎"
        />
        <GameAsset
          category={gameSpec.background.category}
          sprite={gameSpec.background.sprite}
          name={gameSpec.background.name}
          fallbackEmoji="🌍"
        />
      </div>

      {/* Game Stats */}
      <div className="grid grid-cols-3 gap-4 text-sm mb-4">
        <div>
          <span className="text-gray-400">Theme:</span>
          <p className="text-white font-pixel text-xs truncate" title={gameSpec.theme}>
            {gameSpec.theme}
          </p>
        </div>
        <div>
          <span className="text-gray-400">Assets:</span>
          <p className="text-white font-pixel">{metadata.assetsFound}/4</p>
        </div>
        <div>
          <span className="text-gray-400">Difficulty:</span>
          <p className="text-white font-pixel">{calculateDifficulty(metadata.assetsFound)}</p>
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={onPlay}
          className="px-3 py-1 text-sm font-pixel bg-green-600 hover:bg-green-500 text-white rounded transition-colors"
        >
          🎮 PLAY
        </button>
        <button
          onClick={onDetails}
          className="px-3 py-1 text-sm font-pixel border border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black bg-transparent rounded transition-colors"
        >
          📱 DETAILS
        </button>
        {showBlockchain && (
          <button
            onClick={onBlockchain}
            className="px-3 py-1 text-sm font-pixel border border-purple-400 text-purple-400 hover:bg-purple-400 hover:text-black bg-transparent rounded transition-colors"
          >
            ⛓️ BLOCKCHAIN
          </button>
        )}
      </div>
      
      {/* Metadata */}
      <div className="mt-4 pt-3 border-t border-gray-700">
        <div className="flex justify-between items-center text-xs text-gray-500">
          <span>AI: {metadata.aiProvider}</span>
          {metadata.generationTime && (
            <span>Generated in {metadata.generationTime}</span>
          )}
        </div>
      </div>
    </div>
  )
}
