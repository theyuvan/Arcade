"use client"

import React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export default function AssetsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")

  const assetCategories = [
    { id: "all", label: "All Assets", icon: "🎨", count: 247 },
    { id: "characters", label: "Characters", icon: "👾", count: 89 },
    { id: "backgrounds", label: "Backgrounds", icon: "🌌", count: 45 },
    { id: "items", label: "Items", icon: "💎", count: 67 },
    { id: "effects", label: "Effects", icon: "✨", count: 46 },
  ]

  const assets = {
    characters: [
      { id: 1, name: "Space Warrior", type: "Hero", rarity: "Epic", preview: "🚀" },
      { id: 2, name: "Cyber Ninja", type: "Hero", rarity: "Legendary", preview: "🥷" },
      { id: 3, name: "Robot Guardian", type: "Ally", rarity: "Rare", preview: "🤖" },
      { id: 4, name: "Alien Scout", type: "Enemy", rarity: "Common", preview: "👽" },
      { id: 5, name: "Pixel Mage", type: "Hero", rarity: "Epic", preview: "🧙‍♂️" },
      { id: 6, name: "Quantum Knight", type: "Hero", rarity: "Legendary", preview: "⚔️" },
    ],
    backgrounds: [
      { id: 7, name: "Neon City", type: "Urban", rarity: "Epic", preview: "🏙️" },
      { id: 8, name: "Space Station", type: "Sci-Fi", rarity: "Rare", preview: "🛸" },
      { id: 9, name: "Pixel Forest", type: "Nature", rarity: "Common", preview: "🌲" },
      { id: 10, name: "Cyber Grid", type: "Digital", rarity: "Epic", preview: "🔷" },
    ],
    items: [
      { id: 11, name: "Energy Sword", type: "Weapon", rarity: "Legendary", preview: "⚡" },
      { id: 12, name: "Shield Generator", type: "Defense", rarity: "Epic", preview: "🛡️" },
      { id: 13, name: "Health Potion", type: "Consumable", rarity: "Common", preview: "🧪" },
      { id: 14, name: "Power Core", type: "Upgrade", rarity: "Rare", preview: "💎" },
    ],
    effects: [
      { id: 15, name: "Explosion", type: "Combat", rarity: "Common", preview: "💥" },
      { id: 16, name: "Teleport", type: "Movement", rarity: "Epic", preview: "✨" },
      { id: 17, name: "Lightning", type: "Magic", rarity: "Rare", preview: "⚡" },
      { id: 18, name: "Smoke Cloud", type: "Stealth", rarity: "Common", preview: "💨" },
    ],
  }

  const getAllAssets = () => {
    return Object.values(assets).flat()
  }

  const getFilteredAssets = () => {
    const assetList =
      selectedCategory === "all" ? getAllAssets() : assets[selectedCategory as keyof typeof assets] || []
    return assetList.filter(
      (asset) =>
        asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.type.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "Common":
        return "border-gray-500 text-gray-400"
      case "Rare":
        return "border-blue-500 text-blue-400"
      case "Epic":
        return "border-purple-500 text-purple-400"
      case "Legendary":
        return "border-yellow-500 text-yellow-400"
      default:
        return "border-gray-500 text-gray-400"
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Animated starfield background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 80 }).map((_, i) => (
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
            <Button
              onClick={() => (window.location.href = "/leaderboard")}
              variant="ghost"
              className="font-pixel text-white hover:text-cyan-400"
            >
              Leaderboard
            </Button>
            <Button variant="ghost" className="font-pixel text-cyan-400">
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
          <h2 className="text-3xl md:text-5xl font-pixel text-white mb-4">🎨 Asset Library 🎨</h2>
          <p className="text-lg text-gray-300 mb-8">Discover and collect amazing game assets</p>

          {/* Search Bar */}
          <div className="max-w-md mx-auto mb-8">
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search assets..."
              className="bg-black/50 border-cyan-400/50 text-white placeholder-gray-400 font-pixel"
            />
          </div>
        </section>

        {/* Category Selector */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {assetCategories.map((category) => (
            <Button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`font-pixel px-6 py-3 ${
                selectedCategory === category.id
                  ? "bg-gradient-to-r from-purple-600 to-pink-600 border-2 border-cyan-400"
                  : "bg-gray-800 border-2 border-gray-600 hover:border-cyan-400"
              } transition-all duration-300`}
            >
              {category.icon} {category.label} ({category.count})
            </Button>
          ))}
        </div>

        {/* Assets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {getFilteredAssets().map((asset) => (
            <Card
              key={asset.id}
              className="bg-gray-900/50 border-cyan-400/30 backdrop-blur-sm hover:border-cyan-400 transition-all duration-300 hover:scale-105 cursor-pointer"
            >
              <CardContent className="p-6 text-center">
                <div className="text-6xl mb-4">{asset.preview}</div>
                <h3 className="font-pixel text-white text-lg mb-2">{asset.name}</h3>
                <p className="text-gray-400 text-sm mb-3">{asset.type}</p>
                <div
                  className={`inline-block px-3 py-1 rounded border text-xs font-pixel ${getRarityColor(asset.rarity)}`}
                >
                  {asset.rarity}
                </div>
                <div className="mt-4 space-y-2">
                  <Button size="sm" className="w-full font-pixel bg-green-600 hover:bg-green-500">
                    🎮 USE IN GAME
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full font-pixel border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black bg-transparent"
                  >
                    📱 PREVIEW
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {getFilteredAssets().length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <p className="font-pixel text-gray-400">No assets found matching your search</p>
          </div>
        )}
      </main>
    </div>
  )
}
