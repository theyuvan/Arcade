"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"

export default function DreamArcadePage() {
  const [displayedText, setDisplayedText] = useState("")
  const [showButton, setShowButton] = useState(false)

  const fullTagline = "Type your dream. Play your game."

  const elements2D = [
    { emoji: "🚗", id: "car", x: 10, y: 20 },
    { emoji: "🌳", id: "tree", x: 80, y: 15 },
    { emoji: "🚲", id: "bike", x: 20, y: 70 },
    { emoji: "🧑‍🚀", id: "astronaut", x: 70, y: 60 },
    { emoji: "👤", id: "person", x: 40, y: 30 },
    { emoji: "🏠", id: "house", x: 60, y: 80 },
    { emoji: "✈️", id: "plane", x: 90, y: 40 },
    { emoji: "🎮", id: "gamepad", x: 15, y: 50 },
    { emoji: "🚀", id: "rocket", x: 85, y: 75 },
    { emoji: "🌟", id: "star", x: 25, y: 10 },
    { emoji: "🎯", id: "target", x: 75, y: 25 },
    { emoji: "⚡", id: "lightning", x: 45, y: 85 },
    { emoji: "🎪", id: "circus", x: 5, y: 65 },
    { emoji: "🎨", id: "palette", x: 95, y: 55 },
  ]

  useEffect(() => {
    let index = 0
    const timer = setInterval(() => {
      if (index < fullTagline.length) {
        setDisplayedText(fullTagline.slice(0, index + 1))
        index++
      } else {
        clearInterval(timer)
        setTimeout(() => setShowButton(true), 500)
      }
    }, 80)

    return () => clearInterval(timer)
  }, [])

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative flex flex-col items-center justify-center">
      {elements2D.map((element) => {
        return (
          <div
            key={element.id}
            className="absolute text-3xl md:text-5xl lg:text-6xl element-2d animate-float opacity-15 hover:opacity-70 hover:scale-125 transition-all duration-300 cursor-pointer"
            style={{
              left: `${element.x}%`,
              top: `${element.y}%`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          >
            {element.emoji}
          </div>
        )
      })}

      <div className="relative z-10 text-center space-y-8 px-6">
        <div className="mb-8">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-pixel text-cyan-400 mb-4">DreamArcade</h1>
        </div>

        <div className="h-20 flex items-center justify-center">
          <h2 className="text-xl md:text-3xl lg:text-4xl font-pixel text-white leading-relaxed">
            {displayedText}
            {displayedText.length < fullTagline.length && <span className="animate-pulse text-cyan-400">|</span>}
          </h2>
        </div>

        {showButton && (
          <div className="animate-fade-in">
            <Button
              onClick={() => (window.location.href = "/home")}
              className="px-8 py-4 text-lg font-pixel bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 border-2 border-cyan-400 text-white shadow-lg shadow-purple-500/25 transition-all duration-300 hover:scale-110 hover:shadow-purple-500/50 animate-bounce"
            >
              POWER UP & PLAY!
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
