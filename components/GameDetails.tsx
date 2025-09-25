"use client"

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
// If you do not have a Badge component, you can create a simple one like below:
// Uncomment the following if needed:
// import React from "react";
// export function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
//   return <span className={`inline-block px-2 py-1 rounded border text-xs font-semibold ${className}`}>{children}</span>;
// }

interface GameSpec {
  theme: string
  hero: {
    name: string
    abilities: string[]
    health: number
    speed: number
  }
  enemy?: {
    name: string
    health: number
    damage: number
    speed: number
  }
  collectible: {
    name: string
    points: number
    effect: string
  }
  background: {
    name: string
    description: string
  }
  difficulty: {
    level: number
    enemyCount: number
    collectibleCount: number
  }
  gameHash?: string
}

interface GameDetailsProps {
  gameSpec: GameSpec
  onClose: () => void
  onPlay: () => void
}

export default function GameDetails({ gameSpec, onClose, onPlay }: GameDetailsProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'hero' | 'enemies' | 'gameplay'>('overview')

  const getDifficultyColor = (level: number) => {
    if (level <= 2) return 'bg-green-500/20 text-green-400 border-green-500'
    if (level <= 4) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500'
    return 'bg-red-500/20 text-red-400 border-red-500'
  }

  const getDifficultyLabel = (level: number) => {
    if (level <= 2) return 'Easy'
    if (level <= 4) return 'Medium'
    return 'Hard'
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
      <Card className="bg-gray-900 border-cyan-400 max-w-4xl w-full max-h-[90vh] overflow-auto">
        <CardHeader className="flex flex-row items-center justify-between border-b border-cyan-400/30">
          <div>
            <CardTitle className="font-pixel text-cyan-400 text-2xl">
              {gameSpec.hero.name}: {gameSpec.theme}
            </CardTitle>
            <p className="text-gray-400 mt-1">{gameSpec.background.description}</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={onPlay}
              className="font-pixel bg-green-600 hover:bg-green-500 text-white"
            >
              🎮 PLAY NOW
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="font-pixel border-red-400 text-red-400 hover:bg-red-400 hover:text-black"
            >
              ✕
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {/* Tab Navigation */}
          <div className="flex space-x-1 mb-6 bg-gray-800 p-1 rounded-lg">
            {[
              { id: 'overview', label: '📊 Overview', icon: '📊' },
              { id: 'hero', label: '🦸 Hero', icon: '🦸' },
              { id: 'enemies', label: '👹 Enemies', icon: '👹' },
              { id: 'gameplay', label: '🎯 Gameplay', icon: '🎯' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 px-4 py-2 rounded font-pixel text-sm transition-all ${
                  activeTab === tab.id
                    ? 'bg-cyan-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gray-800 border-cyan-400/30">
                  <CardContent className="p-4 text-center">
                    <div className="text-3xl mb-2">🎮</div>
                    <h3 className="font-pixel text-white mb-1">Game Type</h3>
                    <p className="text-cyan-400 capitalize">{gameSpec.theme}</p>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-cyan-400/30">
                  <CardContent className="p-4 text-center">
                    <div className="text-3xl mb-2">🏆</div>
                    <h3 className="font-pixel text-white mb-1">Difficulty</h3>
                    <Badge className={`${getDifficultyColor(gameSpec.difficulty.level)} border font-pixel`}>
                      {getDifficultyLabel(gameSpec.difficulty.level)}
                    </Badge>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-cyan-400/30">
                  <CardContent className="p-4 text-center">
                    <div className="text-3xl mb-2">⚡</div>
                    <h3 className="font-pixel text-white mb-1">Game Hash</h3>
                    <p className="text-purple-400 text-xs font-mono">
                      {gameSpec.gameHash?.slice(0, 8) || 'N/A'}...
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-gray-800 border-cyan-400/30">
                <CardHeader>
                  <CardTitle className="font-pixel text-cyan-400">🌍 Game World</CardTitle>
                </CardHeader>
                <CardContent>
                  <h4 className="font-pixel text-white mb-2">{gameSpec.background.name}</h4>
                  <p className="text-gray-300 leading-relaxed">{gameSpec.background.description}</p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'hero' && (
            <div className="space-y-6">
              <Card className="bg-gray-800 border-green-400/30">
                <CardHeader>
                  <CardTitle className="font-pixel text-green-400 flex items-center gap-2">
                    🦸 {gameSpec.hero.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-gray-700 p-3 rounded">
                      <p className="text-gray-400 text-sm">Health</p>
                      <p className="text-white font-pixel text-lg">{gameSpec.hero.health}</p>
                    </div>
                    <div className="bg-gray-700 p-3 rounded">
                      <p className="text-gray-400 text-sm">Speed</p>
                      <p className="text-white font-pixel text-lg">{gameSpec.hero.speed}</p>
                    </div>
                    <div className="bg-gray-700 p-3 rounded">
                      <p className="text-gray-400 text-sm">Abilities</p>
                      <p className="text-white font-pixel text-lg">{gameSpec.hero.abilities.length}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-pixel text-white mb-3">⚡ Special Abilities</h4>
                    <div className="flex flex-wrap gap-2">
                      {gameSpec.hero.abilities.map((ability, index) => (
                        <Badge
                          key={index}
                          className="bg-green-500/20 text-green-400 border-green-500 font-pixel"
                        >
                          {ability}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'enemies' && (
            <div className="space-y-6">
              {gameSpec.enemy ? (
                <Card className="bg-gray-800 border-red-400/30">
                  <CardHeader>
                    <CardTitle className="font-pixel text-red-400 flex items-center gap-2">
                      👹 {gameSpec.enemy.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-gray-700 p-3 rounded">
                        <p className="text-gray-400 text-sm">Health</p>
                        <p className="text-red-400 font-pixel text-lg">{gameSpec.enemy.health}</p>
                      </div>
                      <div className="bg-gray-700 p-3 rounded">
                        <p className="text-gray-400 text-sm">Damage</p>
                        <p className="text-red-400 font-pixel text-lg">{gameSpec.enemy.damage}</p>
                      </div>
                      <div className="bg-gray-700 p-3 rounded">
                        <p className="text-gray-400 text-sm">Speed</p>
                        <p className="text-red-400 font-pixel text-lg">{gameSpec.enemy.speed}</p>
                      </div>
                      <div className="bg-gray-700 p-3 rounded">
                        <p className="text-gray-400 text-sm">Count</p>
                        <p className="text-red-400 font-pixel text-lg">{gameSpec.difficulty.enemyCount}</p>
                      </div>
                    </div>

                    <div className="bg-red-500/10 border border-red-500/30 rounded p-4">
                      <h4 className="font-pixel text-red-400 mb-2">⚠️ Threat Level</h4>
                      <p className="text-gray-300">
                        These enemies will patrol the game world. Avoid contact or you'll lose the game instantly!
                        There are {gameSpec.difficulty.enemyCount} enemies spawned based on the difficulty level.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="bg-gray-800 border-gray-600/30">
                  <CardContent className="p-8 text-center">
                    <div className="text-4xl mb-4">😇</div>
                    <h3 className="font-pixel text-white mb-2">Peaceful World</h3>
                    <p className="text-gray-400">This game has no enemies. Focus on collecting items!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === 'gameplay' && (
            <div className="space-y-6">
              <Card className="bg-gray-800 border-yellow-400/30">
                <CardHeader>
                  <CardTitle className="font-pixel text-yellow-400 flex items-center gap-2">
                    💎 {gameSpec.collectible.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-gray-700 p-3 rounded">
                      <p className="text-gray-400 text-sm">Points Each</p>
                      <p className="text-yellow-400 font-pixel text-lg">{gameSpec.collectible.points}</p>
                    </div>
                    <div className="bg-gray-700 p-3 rounded">
                      <p className="text-gray-400 text-sm">Total Items</p>
                      <p className="text-yellow-400 font-pixel text-lg">{gameSpec.difficulty.collectibleCount}</p>
                    </div>
                    <div className="bg-gray-700 p-3 rounded">
                      <p className="text-gray-400 text-sm">Max Score</p>
                      <p className="text-yellow-400 font-pixel text-lg">
                        {gameSpec.collectible.points * gameSpec.difficulty.collectibleCount + 100}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-pixel text-white mb-2">✨ Special Effect</h4>
                    <p className="text-gray-300 bg-gray-700 p-3 rounded">{gameSpec.collectible.effect}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gray-800 border-cyan-400/30">
                <CardHeader>
                  <CardTitle className="font-pixel text-cyan-400">🎯 How to Play</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-700 p-4 rounded">
                      <h4 className="font-pixel text-white mb-2">🎮 Controls</h4>
                      <ul className="text-gray-300 space-y-1 text-sm">
                        <li>• Arrow Keys: Move your hero</li>
                        <li>• WASD: Alternative movement</li>
                        <li>• Mouse: Click to interact after game over</li>
                      </ul>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                      <h4 className="font-pixel text-white mb-2">🏆 Objectives</h4>
                      <ul className="text-gray-300 space-y-1 text-sm">
                        <li>• Collect all {gameSpec.difficulty.collectibleCount} {gameSpec.collectible.name.toLowerCase()}</li>
                        <li>• Avoid {gameSpec.difficulty.enemyCount} enemies</li>
                        <li>• Win bonus: +100 points</li>
                      </ul>
                    </div>
                  </div>

                  <div className="bg-cyan-500/10 border border-cyan-500/30 rounded p-4">
                    <h4 className="font-pixel text-cyan-400 mb-2">💡 Pro Tips</h4>
                    <ul className="text-gray-300 space-y-1 text-sm">
                      <li>• Your hero's speed is {gameSpec.hero.speed} - use it wisely!</li>
                      <li>• Enemies bounce off walls - predict their movement</li>
                      <li>• Collect items quickly for higher scores</li>
                      <li>• Win the game to get a +100 point bonus!</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-center gap-4 mt-8 pt-6 border-t border-gray-700">
            <Button
              onClick={onPlay}
              className="font-pixel bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white px-8 py-3 text-lg"
            >
              🎮 START GAME
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="font-pixel border-gray-600 text-gray-300 hover:bg-gray-700 px-8 py-3 text-lg"
            >
              📋 Back to Menu
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
