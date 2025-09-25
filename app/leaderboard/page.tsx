"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function LeaderboardPage() {
  const [selectedCategory, setSelectedCategory] = useState("all")

  const leaderboardData = {
    all: [
      { rank: 1, player: "PixelMaster", score: 99999, game: "Space Explorer", avatar: "🚀" },
      { rank: 2, player: "RetroGamer", score: 87654, game: "Pixel Warrior", avatar: "⚔️" },
      { rank: 3, player: "ArcadeKing", score: 76543, game: "Neon Runner", avatar: "👑" },
      { rank: 4, player: "CyberNinja", score: 65432, game: "Digital Dojo", avatar: "🥷" },
      { rank: 5, player: "StarPilot", score: 54321, game: "Cosmic Quest", avatar: "✨" },
      { rank: 6, player: "QuantumHero", score: 43210, game: "Reality Shift", avatar: "⚡" },
      { rank: 7, player: "NeonDreamer", score: 32109, game: "Electric Dreams", avatar: "💫" },
      { rank: 8, player: "PixelPunk", score: 21098, game: "Cyber Streets", avatar: "🤖" },
    ],
    weekly: [
      { rank: 1, player: "NeonDreamer", score: 32109, game: "Electric Dreams", avatar: "💫" },
      { rank: 2, player: "CyberNinja", score: 28765, game: "Digital Dojo", avatar: "🥷" },
      { rank: 3, player: "PixelPunk", score: 21098, game: "Cyber Streets", avatar: "🤖" },
    ],
    monthly: [
      { rank: 1, player: "PixelMaster", score: 99999, game: "Space Explorer", avatar: "🚀" },
      { rank: 2, player: "RetroGamer", score: 87654, game: "Pixel Warrior", avatar: "⚔️" },
      { rank: 3, player: "ArcadeKing", score: 76543, game: "Neon Runner", avatar: "👑" },
    ],
  }

  const categories = [
    { id: "all", label: "All Time", icon: "🏆" },
    { id: "weekly", label: "This Week", icon: "📅" },
    { id: "monthly", label: "This Month", icon: "📊" },
  ]

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Animated starfield background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 100 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              opacity: Math.random() * 0.8 + 0.2,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-cyan-400/30 bg-black/80 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-pixel text-cyan-400">DreamArcade</h1>
          <nav className="hidden md:flex space-x-6">
            <Button
              onClick={() => (window.location.href = "/home")}
              variant="ghost"
              className="font-pixel text-white hover:text-cyan-400"
            >
              Dashboard
            </Button>
            <Button variant="ghost" className="font-pixel text-cyan-400">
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
          <h2 className="text-3xl md:text-5xl font-pixel text-white mb-4">🏆 Hall of Fame 🏆</h2>
          <p className="text-lg text-gray-300 mb-8">Top players across the DreamArcade universe</p>
        </section>

        {/* Category Selector */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {categories.map((category) => (
            <Button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`font-pixel px-6 py-3 ${
                selectedCategory === category.id
                  ? "bg-gradient-to-r from-purple-600 to-pink-600 border-2 border-cyan-400"
                  : "bg-gray-800 border-2 border-gray-600 hover:border-cyan-400"
              } transition-all duration-300`}
            >
              {category.icon} {category.label}
            </Button>
          ))}
        </div>

        {/* Leaderboard */}
        <div className="max-w-4xl mx-auto">
          <Card className="bg-gray-900/50 border-cyan-400/30 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-pixel text-cyan-400 text-center text-2xl">
                {categories.find((c) => c.id === selectedCategory)?.label} Champions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {leaderboardData[selectedCategory as keyof typeof leaderboardData].map((entry, index) => (
                  <div
                    key={entry.rank}
                    className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-300 hover:scale-105 ${
                      entry.rank === 1
                        ? "bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500 shadow-lg shadow-yellow-500/25"
                        : entry.rank === 2
                          ? "bg-gradient-to-r from-gray-400/20 to-gray-500/20 border-gray-400 shadow-lg shadow-gray-400/25"
                          : entry.rank === 3
                            ? "bg-gradient-to-r from-orange-600/20 to-red-600/20 border-orange-600 shadow-lg shadow-orange-600/25"
                            : "bg-black/30 border-gray-700 hover:border-cyan-400"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center font-pixel text-lg ${
                          entry.rank === 1
                            ? "bg-yellow-500 text-black animate-pulse"
                            : entry.rank === 2
                              ? "bg-gray-400 text-black"
                              : entry.rank === 3
                                ? "bg-orange-600 text-white"
                                : "bg-gray-700 text-white"
                        }`}
                      >
                        {entry.rank <= 3 ? (entry.rank === 1 ? "👑" : entry.rank === 2 ? "🥈" : "🥉") : entry.rank}
                      </div>
                      <div className="text-3xl">{entry.avatar}</div>
                      <div>
                        <p className="font-pixel text-white text-lg">{entry.player}</p>
                        <p className="text-sm text-gray-400">{entry.game}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-pixel text-cyan-400 text-xl">{entry.score.toLocaleString()}</p>
                      <p className="text-xs text-gray-400">points</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <Card className="bg-gray-900/50 border-cyan-400/30 backdrop-blur-sm text-center">
              <CardContent className="p-6">
                <div className="text-3xl mb-2">🎮</div>
                <p className="font-pixel text-2xl text-cyan-400">1,247</p>
                <p className="text-gray-400">Total Players</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900/50 border-cyan-400/30 backdrop-blur-sm text-center">
              <CardContent className="p-6">
                <div className="text-3xl mb-2">🏆</div>
                <p className="font-pixel text-2xl text-green-400">89,432</p>
                <p className="text-gray-400">Games Played</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900/50 border-cyan-400/30 backdrop-blur-sm text-center">
              <CardContent className="p-6">
                <div className="text-3xl mb-2">⚡</div>
                <p className="font-pixel text-2xl text-purple-400">24/7</p>
                <p className="text-gray-400">Live Updates</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
