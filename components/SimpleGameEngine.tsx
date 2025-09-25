"use client"

import { useEffect, useRef, useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import styles from './SimpleGameEngine.module.css'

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

interface GameEngineProps {
  gameSpec: GameSpec
  onGameEnd?: (score: number) => void
  onClose?: () => void
}

// Simple Canvas-based Game Engine (no Phaser.js dependency issues)
class SimpleGameEngine {
  private readonly canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private gameSpec: GameSpec
  private running: boolean = false
  private score: number = 0
  private hero: { x: number, y: number, width: number, height: number }
  private enemies: Array<{ x: number, y: number, vx: number, vy: number, width: number, height: number }>
  private collectibles: Array<{ x: number, y: number, width: number, height: number }>
  private keys: { [key: string]: boolean } = {}
  private onGameEnd?: (score: number) => void

  constructor(canvas: HTMLCanvasElement, gameSpec: GameSpec, onGameEnd?: (score: number) => void) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.gameSpec = gameSpec
    this.onGameEnd = onGameEnd

    console.log('Creating game with canvas size:', canvas.width, 'x', canvas.height)
    console.log('Game spec:', gameSpec)

    // Initialize game objects
    this.hero = { x: 50, y: 300, width: 32, height: 32 }
    this.enemies = []
    this.collectibles = []

    // Create enemies based on difficulty
    const enemyCount = Math.max(1, gameSpec.difficulty.enemyCount || 3)
    for (let i = 0; i < enemyCount; i++) {
      this.enemies.push({
        x: 400 + Math.random() * 300,
        y: 100 + Math.random() * 400,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        width: 24,
        height: 24
      })
    }

    // Create collectibles based on difficulty
    const collectibleCount = Math.max(3, gameSpec.difficulty.collectibleCount || 5)
    for (let i = 0; i < collectibleCount; i++) {
      this.collectibles.push({
        x: 150 + Math.random() * 500,
        y: 100 + Math.random() * 400,
        width: 20,
        height: 20
      })
    }

    console.log('Created', this.enemies.length, 'enemies and', this.collectibles.length, 'collectibles')

    this.setupEventListeners()
  }

  private setupEventListeners() {
    const handleKeyDown = (e: KeyboardEvent) => {
      this.keys[e.key.toLowerCase()] = true
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      this.keys[e.key.toLowerCase()] = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    // Store references for cleanup
    this.canvas.dataset.keyDownHandler = 'true'
  }

  start() {
    console.log('Starting game engine...')
    this.running = true
    this.gameLoop()
  }

  stop() {
    console.log('Stopping game engine...')
    this.running = false
  }

  private gameLoop() {
    if (!this.running) return

    this.update()
    this.render()
    requestAnimationFrame(() => this.gameLoop())
  }

  private update() {
    // Hero movement
    const speed = this.gameSpec.hero.speed * 3 || 4
    if (this.keys['arrowleft'] || this.keys['a']) this.hero.x -= speed
    if (this.keys['arrowright'] || this.keys['d']) this.hero.x += speed
    if (this.keys['arrowup'] || this.keys['w']) this.hero.y -= speed
    if (this.keys['arrowdown'] || this.keys['s']) this.hero.y += speed

    // Keep hero in bounds
    this.hero.x = Math.max(0, Math.min(this.canvas.width - this.hero.width, this.hero.x))
    this.hero.y = Math.max(0, Math.min(this.canvas.height - this.hero.height, this.hero.y))

    // Update enemies
    this.enemies.forEach(enemy => {
      enemy.x += enemy.vx
      enemy.y += enemy.vy

      // Bounce off walls
      if (enemy.x <= 0 || enemy.x >= this.canvas.width - enemy.width) enemy.vx *= -1
      if (enemy.y <= 0 || enemy.y >= this.canvas.height - enemy.height) enemy.vy *= -1
    })

    // Check collisions with enemies
    for (const enemy of this.enemies) {
      if (this.checkCollision(this.hero, enemy)) {
        this.endGame()
        return
      }
    }

    // Check collisions with collectibles
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const collectible = this.collectibles[i]
      if (this.checkCollision(this.hero, collectible)) {
        this.collectibles.splice(i, 1)
        this.score += this.gameSpec.collectible.points || 10
      }
    }

    // Check win condition
    if (this.collectibles.length === 0) {
      this.score += 100 // Victory bonus
      this.endGame(true)
    }
  }

  private checkCollision(a: any, b: any): boolean {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y
  }

  private render() {
    // Clear canvas with theme background
    this.ctx.fillStyle = this.getThemeColor()
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)

    // Draw hero (player character)
    this.ctx.fillStyle = this.getHeroColor()
    this.ctx.fillRect(this.hero.x, this.hero.y, this.hero.width, this.hero.height)
    this.ctx.strokeStyle = '#ffffff'
    this.ctx.lineWidth = 2
    this.ctx.strokeRect(this.hero.x, this.hero.y, this.hero.width, this.hero.height)

    // Draw enemies (red squares with black borders)
    this.ctx.fillStyle = this.getEnemyColor()
    this.enemies.forEach(enemy => {
      this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height)
      this.ctx.strokeStyle = '#000000'
      this.ctx.lineWidth = 1
      this.ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height)
    })

    // Draw collectibles (yellow diamonds with white borders)
    this.ctx.fillStyle = this.getCollectibleColor()
    this.collectibles.forEach(collectible => {
      // Draw diamond shape
      this.ctx.beginPath()
      const centerX = collectible.x + collectible.width / 2
      const centerY = collectible.y + collectible.height / 2
      const halfWidth = collectible.width / 2
      const halfHeight = collectible.height / 2
      
      this.ctx.moveTo(centerX, centerY - halfHeight) // top
      this.ctx.lineTo(centerX + halfWidth, centerY) // right
      this.ctx.lineTo(centerX, centerY + halfHeight) // bottom
      this.ctx.lineTo(centerX - halfWidth, centerY) // left
      this.ctx.closePath()
      this.ctx.fill()
      
      // Add border
      this.ctx.strokeStyle = '#ffffff'
      this.ctx.lineWidth = 1
      this.ctx.stroke()
    })

    // Draw UI elements
    this.ctx.fillStyle = '#ffffff'
    this.ctx.font = 'bold 18px Arial'
    this.ctx.fillText(`Score: ${this.score}`, 20, 30)
    this.ctx.fillText(`Items Left: ${this.collectibles.length}`, 20, 55)
    
    // Draw controls instruction
    this.ctx.font = '14px Arial'
    this.ctx.fillText('Use WASD or Arrow Keys to move', 20, this.canvas.height - 30)
    this.ctx.fillText('Collect all items while avoiding enemies!', 20, this.canvas.height - 10)
  }

  private getThemeColor(): string {
    const theme = this.gameSpec.theme.toLowerCase()
    if (theme.includes('space')) return '#000033'
    if (theme.includes('forest')) return '#003300'
    if (theme.includes('ocean')) return '#003366'
    if (theme.includes('desert')) return '#663300'
    if (theme.includes('city')) return '#333333'
    return '#222244'
  }

  private getHeroColor(): string {
    const name = this.gameSpec.hero.name.toLowerCase()
    if (name.includes('fire') || name.includes('red')) return '#ff4444'
    if (name.includes('ice') || name.includes('blue')) return '#4444ff'
    if (name.includes('nature') || name.includes('green')) return '#44ff44'
    if (name.includes('gold') || name.includes('yellow')) return '#ffff44'
    return '#00ff88'
  }

  private getEnemyColor(): string {
    const theme = this.gameSpec.theme.toLowerCase()
    if (theme.includes('space')) return '#ff0088'
    if (theme.includes('forest')) return '#884400'
    if (theme.includes('ocean')) return '#004488'
    return '#ff2222'
  }

  private getCollectibleColor(): string {
    const item = this.gameSpec.collectible.name.toLowerCase()
    if (item.includes('gold') || item.includes('coin')) return '#ffdd00'
    if (item.includes('gem') || item.includes('crystal')) return '#00ddff'
    if (item.includes('star') || item.includes('light')) return '#ffffaa'
    return '#ffff00'
  }

  private endGame(won = false) {
    this.running = false
    
    // Show end game message
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
    
    this.ctx.fillStyle = won ? '#00ff00' : '#ff0000'
    this.ctx.font = 'bold 32px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.fillText(won ? 'VICTORY!' : 'GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 40)
    
    this.ctx.fillStyle = '#ffffff'
    this.ctx.font = '20px Arial'
    this.ctx.fillText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2)
    this.ctx.fillText('Click to close', this.canvas.width / 2, this.canvas.height / 2 + 40)
    
    // Add click listener to close
    this.canvas.addEventListener('click', () => {
      this.onGameEnd?.(this.score)
    }, { once: true })
  }
}

export default function GameEngineComponent({ gameSpec, onGameEnd, onClose }: GameEngineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameEngineRef = useRef<SimpleGameEngine | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!canvasRef.current) return

    console.log('Initializing SimpleGameEngine with:', gameSpec)

    // Initialize game engine
    gameEngineRef.current = new SimpleGameEngine(
      canvasRef.current,
      gameSpec,
      (score) => {
        console.log('Game ended with score:', score)
        onGameEnd?.(score)
      }
    )

    // Start the game
    gameEngineRef.current.start()
    setIsLoading(false)
    
    console.log('Game engine started successfully')

    return () => {
      if (gameEngineRef.current) {
        console.log('Cleaning up game engine')
        gameEngineRef.current.stop()
      }
    }
  }, [gameSpec])

  const handleClose = () => {
    if (gameEngineRef.current) {
      gameEngineRef.current.stop()
    }
    onClose?.()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <Card className="bg-gray-900 border-cyan-400 max-w-4xl w-full max-h-full overflow-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-pixel text-cyan-400">
            🎮 {gameSpec.hero.name}: {gameSpec.theme}
          </CardTitle>
          <Button
            onClick={handleClose}
            variant="outline"
            size="sm"
            className="font-pixel border-red-400 text-red-400 hover:bg-red-400 hover:text-black"
          >
            ✕ Close
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-cyan-400 font-pixel">Loading Game...</p>
              </div>
            </div>
          )}
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className={`${isLoading ? 'hidden' : ''} rounded-lg border-2 border-cyan-400 bg-black block mx-auto pixel-canvas`}
          />
          
          
          {!isLoading && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="bg-gray-800 p-3 rounded border border-cyan-400/30">
                <p className="text-gray-400">Hero</p>
                <p className="text-white font-pixel">{gameSpec.hero.name}</p>
                <p className="text-cyan-400 text-xs">Speed: {gameSpec.hero.speed}</p>
              </div>
              <div className="bg-gray-800 p-3 rounded border border-red-400/30">
                <p className="text-gray-400">Enemy</p>
                <p className="text-white font-pixel">{gameSpec.enemy?.name || 'None'}</p>
                <p className="text-red-400 text-xs">Count: {gameSpec.difficulty.enemyCount}</p>
              </div>
              <div className="bg-gray-800 p-3 rounded border border-yellow-400/30">
                <p className="text-gray-400">Collectible</p>
                <p className="text-white font-pixel">{gameSpec.collectible.name}</p>
                <p className="text-yellow-400 text-xs">Points: {gameSpec.collectible.points}</p>
              </div>
              <div className="bg-gray-800 p-3 rounded border border-green-400/30">
                <p className="text-gray-400">Difficulty</p>
                <p className="text-white font-pixel">Level {gameSpec.difficulty.level}</p>
                <p className="text-green-400 text-xs">Items: {gameSpec.difficulty.collectibleCount}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
