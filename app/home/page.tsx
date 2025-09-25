"use client"

import { useState, useEffect } from "react"
import dynamic from 'next/dynamic'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useGameGeneration, useSystemHealth, useBlockchain, useAssets } from "@/lib/hooks"
import { SUGGESTED_PROMPTS, formatGameTitle, calculateDifficulty, getStatusColor } from "@/lib/api"

// Dynamically import EnhancedGameEngine to avoid SSR issues
const GameEngine = dynamic(() => import("@/components/EnhancedGameEngine"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-cyan-400 font-pixel">Loading Enhanced Game Engine...</p>
      </div>
    </div>
  )
})

const GameDetails = dynamic(() => import("@/components/GameDetails"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-cyan-400 font-pixel">Loading Details...</p>
      </div>
    </div>
  )
})

export default function HomePage() {
  const [gamePrompt, setGamePrompt] = useState("")
  const [mounted, setMounted] = useState(false)
  const [currentGame, setCurrentGame] = useState<any>(null)
  const [showGameDetails, setShowGameDetails] = useState(false)
  const [showGameEngine, setShowGameEngine] = useState(false)
  const [gameScore, setGameScore] = useState<number | null>(null)
  const { 
    isGenerating, 
    generatedGames, 
    error, 
    loadingMessage, 
    generateGame, 
    setError 
  } = useGameGeneration()
  const { health } = useSystemHealth()
  const { contractAddress, isConnected, getEtherscanUrl } = useBlockchain()
  const { totalAssets, getAssetUrl } = useAssets()

  // Fix hydration issues
  useEffect(() => {
    setMounted(true)
  }, [])

  const handleGenerateGame = () => {
    generateGame(gamePrompt)
  }

  const handleSuggestedPrompt = (prompt: string) => {
    setGamePrompt(prompt)
  }

  const clearError = () => setError(null)

  const handlePlayGame = (game: any) => {
    setCurrentGame(game)
    setShowGameEngine(true)
    setShowGameDetails(false)
  }

  const handleShowDetails = (game: any) => {
    setCurrentGame(game)
    setShowGameDetails(true)
  }

  const handleGameEnd = (score: number) => {
    setGameScore(score)
    setShowGameEngine(false)
    // Could integrate with blockchain scoring here
  }

  const handleCloseGame = () => {
    setShowGameEngine(false)
    setShowGameDetails(false)
    setCurrentGame(null)
  }

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-cyan-400 font-pixel">Loading DreamArcade...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Fixed starfield background - no random values during render */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-900 to-black opacity-50" />
        <div className="stars-layer-1"></div>
        <div className="stars-layer-2"></div>
        <div className="stars-layer-3"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-cyan-400/30 bg-black/80 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-pixel text-cyan-400">DreamArcade</h1>
          <nav className="hidden md:flex space-x-6">
            <Button variant="ghost" className="font-pixel text-white hover:text-cyan-400">
              Dashboard
            </Button>
            <Button variant="ghost" className="font-pixel text-white hover:text-cyan-400">
              Leaderboard
            </Button>
            <Button variant="ghost" className="font-pixel text-white hover:text-cyan-400">
              Assets
            </Button>
          </nav>
          <Button
            onClick={() => (window.location.href = "/")}
            variant="outline"
            className="font-pixel border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black"
          >
            Back to Home
          </Button>
        </div>
      </header>

      <main className="relative z-10 container mx-auto px-6 py-8">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-pixel text-white mb-4">Generate Your Dream Game</h2>
          <p className="text-lg text-gray-300 mb-8">Describe your vision and watch AI bring it to life</p>

          {/* Safe Dynamic Status Bar */}
          <div className="flex flex-wrap justify-center gap-4 mb-8 text-sm font-pixel">
            <span className="px-3 py-1 bg-green-500/20 border border-green-500 rounded text-green-400">
              ● {totalAssets || 42} Assets Ready
            </span>
            <span className="px-3 py-1 bg-cyan-500/20 border border-cyan-500 rounded text-cyan-400">
              ● {health?.services?.aiService === 'operational' ? 'Groq AI Active' : 'AI Connecting...'}
            </span>
            <span className={`px-3 py-1 border rounded ${isConnected 
              ? 'bg-purple-500/20 border-purple-500 text-purple-400' 
              : 'bg-yellow-500/20 border-yellow-500 text-yellow-400'}`}>
              ● {isConnected ? 'Blockchain Deployed' : 'Blockchain Pending'}
            </span>
          </div>
        </section>

        {/* Game Generation Form */}
        <section className="max-w-2xl mx-auto mb-12">
          <Card className="bg-gray-900/50 border-cyan-400/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-pixel text-cyan-400">Game Generator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Error Display */}
              {error && (
                <div className="p-3 bg-red-500/20 border border-red-500 rounded text-red-400 text-sm">
                  ⚠️ {error}
                  <Button 
                    onClick={clearError} 
                    variant="ghost" 
                    size="sm" 
                    className="ml-2 text-red-400 hover:text-red-300"
                  >
                    ✕
                  </Button>
                </div>
              )}

              {/* Loading Message */}
              {isGenerating && loadingMessage && (
                <div className="p-3 bg-cyan-500/20 border border-cyan-500 rounded text-cyan-400 text-sm font-pixel text-center">
                  {loadingMessage}
                </div>
              )}

              <div className="relative">
                <Input
                  value={gamePrompt}
                  onChange={(e) => setGamePrompt(e.target.value)}
                  placeholder="Describe your dream game... (e.g., 'A space adventure with robots and lasers')"
                  className="bg-black/50 border-cyan-400/50 text-white placeholder-gray-400 font-pixel text-lg py-6"
                  disabled={isGenerating}
                  maxLength={200}
                />
                <div className="text-right text-sm text-gray-400 mt-1">{gamePrompt.length}/200</div>
              </div>

              {/* Suggested Prompts */}
              <div className="space-y-2">
                <p className="text-sm text-gray-400">Try these suggestions:</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_PROMPTS.slice(0, 4).map((prompt, index) => (
                    <Button
                      key={index}
                      onClick={() => handleSuggestedPrompt(prompt)}
                      variant="outline"
                      size="sm"
                      className="text-xs border-gray-600 text-gray-300 hover:border-cyan-400 hover:text-cyan-400 bg-black/20"
                      disabled={isGenerating}
                    >
                      {prompt}
                    </Button>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleGenerateGame}
                disabled={isGenerating || !gamePrompt.trim()}
                className="w-full py-6 text-lg font-pixel bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 border-2 border-cyan-400 text-white shadow-lg shadow-purple-500/25 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    GENERATING...
                  </span>
                ) : (
                  "🎮 GENERATE GAME 🎮"
                )}
              </Button>
            </CardContent>
          </Card>
        </section>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Generated Games */}
          <section className="lg:col-span-2">
            <h3 className="text-2xl font-pixel text-white mb-6">Your Generated Games</h3>
            <div className="grid gap-4">
              {generatedGames.length === 0 ? (
                <Card className="bg-gray-900/50 border-cyan-400/30 backdrop-blur-sm">
                  <CardContent className="p-8 text-center">
                    <div className="text-4xl mb-4">🎮</div>
                    <p className="text-gray-400 font-pixel">No games generated yet</p>
                    <p className="text-sm text-gray-500 mt-2">Enter a prompt above to create your first game!</p>
                  </CardContent>
                </Card>
              ) : (
                generatedGames.map((game, index) => (
                  <Card
                    key={index}
                    className="bg-gray-900/50 border-cyan-400/30 backdrop-blur-sm hover:border-cyan-400 transition-all duration-300 hover:scale-105"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-xl font-pixel text-cyan-400">
                          {formatGameTitle(game.gameSpec.theme, game.gameSpec.hero.name)}
                        </h4>
                        <span className="px-2 py-1 rounded text-xs font-pixel bg-green-500/20 text-green-400 border border-green-500">
                          Ready to Play
                        </span>
                      </div>
                      
                      {/* Game Assets Display with dynamic sprites */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="text-center">
                          <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded border-2 border-green-400 flex items-center justify-center text-white font-bold text-lg">
                            {game.gameSpec.hero.name.charAt(0).toUpperCase()}
                          </div>
                          <p className="text-xs text-gray-400">Hero</p>
                          <p className="text-xs text-white font-pixel">{game.gameSpec.hero.name}</p>
                        </div>
                        <div className="text-center">
                          <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-red-500 to-red-700 rounded border-2 border-red-400 flex items-center justify-center text-white font-bold text-lg">
                            {game.gameSpec.enemy?.name?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <p className="text-xs text-gray-400">Enemy</p>
                          <p className="text-xs text-white font-pixel">{game.gameSpec.enemy?.name || 'None'}</p>
                        </div>
                        <div className="text-center">
                          <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded border-2 border-yellow-300 flex items-center justify-center text-black font-bold text-lg">
                            {game.gameSpec.collectible.name.charAt(0).toUpperCase()}
                          </div>
                          <p className="text-xs text-gray-400">Item</p>
                          <p className="text-xs text-white font-pixel">{game.gameSpec.collectible.name}</p>
                        </div>
                        <div className="text-center">
                          <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded border-2 border-blue-400 flex items-center justify-center text-white font-bold text-lg">
                            {game.gameSpec.background.name.charAt(0).toUpperCase()}
                          </div>
                          <p className="text-xs text-gray-400">World</p>
                          <p className="text-xs text-white font-pixel">{game.gameSpec.background.name}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                        <div>
                          <span className="text-gray-400">Theme:</span>
                          <p className="text-white font-pixel">{game.gameSpec.theme}</p>
                        </div>
                        <div>
                          <span className="text-gray-400">Assets:</span>
                          <p className="text-white font-pixel">{game.metadata.assetsFound}/4</p>
                        </div>
                        <div>
                          <span className="text-gray-400">Difficulty:</span>
                          <p className="text-white font-pixel">{calculateDifficulty(game.metadata.assetsFound)}</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handlePlayGame(game)}
                          size="sm"
                          className="font-pixel bg-green-600 hover:bg-green-500"
                        >
                          🎮 PLAY
                        </Button>
                        <Button
                          onClick={() => handleShowDetails(game)}
                          size="sm"
                          variant="outline"
                          className="font-pixel border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black bg-transparent"
                        >
                          📱 DETAILS
                        </Button>
                        {isConnected && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="font-pixel border-purple-400 text-purple-400 hover:bg-purple-400 hover:text-black bg-transparent"
                          >
                            ⛓️ BLOCKCHAIN
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </section>

          {/* Dynamic Leaderboard */}
          <section>
            <h3 className="text-2xl font-pixel text-white mb-6">🏆 Leaderboard</h3>
            <Card className="bg-gray-900/50 border-cyan-400/30 backdrop-blur-sm">
              <CardContent className="p-6">
                {isConnected ? (
                  <div className="space-y-4">
                    <div className="text-center p-4">
                      <div className="text-2xl mb-2">⛓️</div>
                      <p className="text-gray-400 text-sm">Blockchain leaderboard</p>
                      <p className="text-cyan-400 text-xs font-pixel mt-2">
                        Contract: {contractAddress.slice(0, 8)}...
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-2 text-xs border-purple-400 text-purple-400 hover:bg-purple-400 hover:text-black"
                        onClick={() => window.open(getEtherscanUrl(), '_blank')}
                      >
                        View on Etherscan
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-4">
                    <div className="text-2xl mb-2">🏆</div>
                    <p className="text-gray-400 text-sm">Leaderboard will appear here</p>
                    <p className="text-gray-500 text-xs mt-2">Generate games to see scores</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* System Status */}
            <Card className="bg-gray-900/50 border-cyan-400/30 backdrop-blur-sm mt-6">
              <CardContent className="p-6">
                <h4 className="font-pixel text-white mb-4">System Status</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Backend:</span>
                    <span className={health?.status === 'OK' ? 'text-green-400' : 'text-red-400'}>
                      {health?.status === 'OK' ? '🟢 Online' : '🔴 Offline'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">AI Service:</span>
                    <span className={health?.services?.aiService === 'operational' ? 'text-green-400' : 'text-yellow-400'}>
                      {health?.services?.aiService === 'operational' ? '🟢 Active' : '🟡 Connecting'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Assets:</span>
                    <span className="text-cyan-400">{totalAssets || 0} sprites</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Blockchain:</span>
                    <span className={isConnected ? 'text-purple-400' : 'text-gray-400'}>
                      {isConnected ? '🟣 Deployed' : '⚪ Pending'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>

      {/* Game Details Modal */}
      {showGameDetails && currentGame && (
        <GameDetails
          gameSpec={currentGame.gameSpec}
          onClose={handleCloseGame}
          onPlay={() => handlePlayGame(currentGame)}
        />
      )}

      {/* Game Engine Modal */}
      {showGameEngine && currentGame && (
        <GameEngine
          gameSpec={currentGame.gameSpec}
          onGameEnd={handleGameEnd}
          onClose={handleCloseGame}
        />
      )}

      {/* Score Display */}
      {gameScore !== null && !showGameEngine && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white p-4 rounded-lg border border-green-400 z-40">
          <p className="font-pixel">Last Score: {gameScore}</p>
          <Button
            onClick={() => setGameScore(null)}
            size="sm"
            variant="ghost"
            className="mt-2 text-white hover:text-green-200"
          >
            ✕
          </Button>
        </div>
      )}
    </div>
  )
}
