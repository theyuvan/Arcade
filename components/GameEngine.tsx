"use client"

import { useEffect, useRef, useState } from 'react'
import * as Phaser from 'phaser'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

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

class DreamArcadeScene extends Phaser.Scene {
  private gameSpec: GameSpec
  private score: number = 0
  private scoreText?: Phaser.GameObjects.Text
  private hero?: Phaser.Physics.Arcade.Sprite
  private enemies?: Phaser.Physics.Arcade.Group
  private collectibles?: Phaser.Physics.Arcade.Group
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd?: { W: Phaser.Input.Keyboard.Key, A: Phaser.Input.Keyboard.Key, S: Phaser.Input.Keyboard.Key, D: Phaser.Input.Keyboard.Key }
  private readonly gameOverCallback?: (score: number) => void
  private gameRunning: boolean = true

  constructor(gameSpec: GameSpec, onGameEnd?: (score: number) => void) {
    super({ key: 'DreamArcadeScene' })
    this.gameSpec = gameSpec
    this.gameOverCallback = onGameEnd
  }

  preload() {
    // Create unique colored sprites based on game spec
    this.createSpriteTexture('hero', this.getHeroColor());
    this.createSpriteTexture('enemy', this.getEnemyColor());
    this.createSpriteTexture('collectible', this.getCollectibleColor());
  }

  private createSpriteTexture(key: string, color: number) {
    const graphics = this.add.graphics();
    
    if (key === 'hero') {
      // Create hero sprite - square with border
      graphics.fillStyle(color);
      graphics.fillRect(0, 0, 32, 32);
      graphics.lineStyle(2, 0xffffff);
      graphics.strokeRect(0, 0, 32, 32);
      // Add a simple pattern
      graphics.fillStyle(0xffffff);
      graphics.fillRect(12, 8, 8, 4);
      graphics.fillRect(12, 20, 8, 4);
    } else if (key === 'enemy') {
      // Create enemy sprite - circle with spikes
      graphics.fillStyle(color);
      graphics.fillCircle(16, 16, 14);
      graphics.lineStyle(2, 0x000000);
      graphics.strokeCircle(16, 16, 14);
      // Add spikes
      graphics.fillStyle(0x000000);
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI * 2) / 8;
        const x = 16 + Math.cos(angle) * 12;
        const y = 16 + Math.sin(angle) * 12;
        graphics.fillCircle(x, y, 2);
      }
    } else if (key === 'collectible') {
      // Create collectible sprite - diamond
      graphics.fillStyle(color);
      graphics.beginPath();
      graphics.moveTo(16, 4);
      graphics.lineTo(28, 16);
      graphics.lineTo(16, 28);
      graphics.lineTo(4, 16);
      graphics.closePath();
      graphics.fillPath();

      graphics.lineStyle(2, 0xffffff);
      graphics.beginPath();
      graphics.moveTo(16, 4);
      graphics.lineTo(28, 16);
      graphics.lineTo(16, 28);
      graphics.lineTo(4, 16);
      graphics.closePath();
      graphics.strokePath();
    }

    graphics.generateTexture(key, 32, 32);
    graphics.destroy();
  }

  private getHeroColor(): number {
    // Generate color based on hero name
    const name = this.gameSpec.hero.name.toLowerCase();
    if (name.includes('fire') || name.includes('red') || name.includes('flame')) return 0xff4444;
    if (name.includes('ice') || name.includes('blue') || name.includes('frost')) return 0x4444ff;
    if (name.includes('nature') || name.includes('green') || name.includes('earth')) return 0x44ff44;
    if (name.includes('gold') || name.includes('yellow') || name.includes('light')) return 0xffff44;
    if (name.includes('shadow') || name.includes('dark') || name.includes('night')) return 0x444444;
    if (name.includes('purple') || name.includes('magic') || name.includes('wizard')) return 0xff44ff;
    return 0x00ff88; // Default cyan-green
  }

  private getEnemyColor(): number {
    const theme = this.gameSpec.theme.toLowerCase();
    if (theme.includes('space') || theme.includes('alien')) return 0xff0088;
    if (theme.includes('forest') || theme.includes('nature')) return 0x884400;
    if (theme.includes('ocean') || theme.includes('water')) return 0x004488;
    if (theme.includes('fire') || theme.includes('volcano')) return 0xff4400;
    if (theme.includes('ice') || theme.includes('snow')) return 0x0088ff;
    return 0xff2222; // Default red
  }

  private getCollectibleColor(): number {
    const item = this.gameSpec.collectible.name.toLowerCase();
    if (item.includes('gold') || item.includes('coin')) return 0xffdd00;
    if (item.includes('gem') || item.includes('crystal')) return 0x00ddff;
    if (item.includes('star') || item.includes('light')) return 0xffffaa;
    if (item.includes('orb') || item.includes('power')) return 0xff44ff;
    if (item.includes('energy') || item.includes('electric')) return 0x44ffff;
    return 0xffff00; // Default yellow
  }

  create() {
    // Create background
    this.add.rectangle(400, 300, 800, 600, this.getThemeColor(this.gameSpec.theme))
    
    // Add game title
    this.add.text(400, 50, `${this.gameSpec.hero.name}: ${this.gameSpec.theme}`, {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5)

    // Create hero
    this.hero = this.physics.add.sprite(100, 300, 'hero')
    this.hero.setDisplaySize(32, 32)
    this.hero.setCollideWorldBounds(true)

    // Create enemies group
    this.enemies = this.physics.add.group()
    
    // Create collectibles group
    this.collectibles = this.physics.add.group()

    // Spawn enemies based on difficulty
    for (let i = 0; i < this.gameSpec.difficulty.enemyCount; i++) {
      const enemy = this.enemies.create(
        Phaser.Math.Between(400, 700),
        Phaser.Math.Between(100, 500),
        'enemy'
      )
      enemy.setDisplaySize(32, 32)
      enemy.setVelocity(
        Phaser.Math.Between(-100, 100),
        Phaser.Math.Between(-100, 100)
      )
      enemy.setCollideWorldBounds(true)
      enemy.setBounce(1)
    }

    // Spawn collectibles
    for (let i = 0; i < this.gameSpec.difficulty.collectibleCount; i++) {
      const collectible = this.collectibles.create(
        Phaser.Math.Between(200, 600),
        Phaser.Math.Between(100, 500),
        'collectible'
      )
      collectible.setDisplaySize(32, 32)
    }

    // Setup controls
    this.cursors = this.input.keyboard?.createCursorKeys()
    this.wasd = this.input.keyboard?.addKeys('W,S,A,D') as any

    // Setup collisions
    this.physics.add.overlap(this.hero, this.collectibles, this.collectItem, undefined, this)
    this.physics.add.overlap(this.hero, this.enemies, this.hitEnemy, undefined, this)

    // Score display
    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      fontSize: '18px',
      color: '#ffffff'
    })

    // Game instructions
    this.add.text(400, 560, 'Use ARROW KEYS or WASD to move • Collect items • Avoid enemies', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5)
  }

  update() {
    if (!this.gameRunning || !this.hero) return

    // Hero movement
    const speed = this.gameSpec.hero.speed * 2 || 160

    if (this.cursors?.left.isDown || this.wasd?.A.isDown) {
      this.hero.setVelocityX(-speed)
    } else if (this.cursors?.right.isDown || this.wasd?.D.isDown) {
      this.hero.setVelocityX(speed)
    } else {
      this.hero.setVelocityX(0)
    }

    if (this.cursors?.up.isDown || this.wasd?.W.isDown) {
      this.hero.setVelocityY(-speed)
    } else if (this.cursors?.down.isDown || this.wasd?.S.isDown) {
      this.hero.setVelocityY(speed)
    } else {
      this.hero.setVelocityY(0)
    }

    // Check win condition
    if (this.collectibles?.countActive() === 0) {
      this.winGame()
    }
  }

  private collectItem(hero: any, collectible: any) {
    collectible.destroy()
    this.score += this.gameSpec.collectible.points || 10
    this.scoreText?.setText(`Score: ${this.score}`)
    
    // Add visual feedback
    const collectText = this.add.text(collectible.x, collectible.y, `+${this.gameSpec.collectible.points || 10}`, {
      fontSize: '16px',
      color: '#ffff00'
    }).setOrigin(0.5)
    
    this.tweens.add({
      targets: collectText,
      y: collectible.y - 50,
      alpha: 0,
      duration: 1000,
      onComplete: () => collectText.destroy()
    })
  }

  private hitEnemy(hero: any, enemy: any) {
    this.gameOver()
  }

  private gameOver() {
    if (!this.gameRunning) return
    this.gameRunning = false

    // Stop all physics
    this.physics.pause()

    // Game over screen
    const gameOverBg = this.add.rectangle(400, 300, 400, 200, 0x000000, 0.8)
    this.add.text(400, 260, 'GAME OVER', {
      fontSize: '32px',
      color: '#ff0000',
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5)

    this.add.text(400, 300, `Final Score: ${this.score}`, {
      fontSize: '20px',
      color: '#ffffff',
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5)

    this.add.text(400, 340, 'Click to return to menu', {
      fontSize: '16px',
      color: '#aaaaaa',
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5)

    // Make clickable to return
    this.input.once('pointerdown', () => {
      this.gameOverCallback?.(this.score)
    })
  }

  private winGame() {
    if (!this.gameRunning) return
    this.gameRunning = false

    // Bonus points for winning
    this.score += 100

    // Stop all physics
    this.physics.pause()

    // Victory screen
    const victoryBg = this.add.rectangle(400, 300, 400, 200, 0x004400, 0.8)
    this.add.text(400, 260, 'VICTORY!', {
      fontSize: '32px',
      color: '#00ff00',
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5)

    this.add.text(400, 300, `Final Score: ${this.score}`, {
      fontSize: '20px',
      color: '#ffffff',
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5)

    this.add.text(400, 340, 'Click to return to menu', {
      fontSize: '16px',
      color: '#aaaaaa',
      fontFamily: 'Arial, sans-serif'
    }).setOrigin(0.5)

    // Make clickable to return
    this.input.once('pointerdown', () => {
      this.gameOverCallback?.(this.score)
    })
  }

  private getThemeColor(theme: string): number {
    const themeColors: { [key: string]: number } = {
      'space': 0x000033,
      'forest': 0x003300,
      'ocean': 0x003366,
      'desert': 0x663300,
      'city': 0x333333,
      'medieval': 0x442200,
      'futuristic': 0x004466
    }
    
    for (const [key, color] of Object.entries(themeColors)) {
      if (theme.toLowerCase().includes(key)) {
        return color
      }
    }
    
    return 0x222244 // Default dark blue
  }
}

export default function GameEngine({ gameSpec, onGameEnd, onClose }: GameEngineProps) {
  const gameRef = useRef<HTMLDivElement>(null)
  const phaserGameRef = useRef<Phaser.Game | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const gameInitialized = useRef(false)

  useEffect(() => {
    if (!gameRef.current || gameInitialized.current) return

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: gameRef.current,
      backgroundColor: '#000000',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false
        }
      },
      scene: new DreamArcadeScene(gameSpec, (score) => {
        onGameEnd?.(score)
        cleanup()
      })
    }

    phaserGameRef.current = new Phaser.Game(config)
    setIsLoading(false)
    gameInitialized.current = true

    return cleanup
  }, []) // Remove dependencies to prevent re-initialization

  const cleanup = () => {
    if (phaserGameRef.current) {
      phaserGameRef.current.destroy(true)
      phaserGameRef.current = null
    }
    gameInitialized.current = false
  }

  const handleClose = () => {
    cleanup()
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
          
          <div ref={gameRef} className={`${isLoading ? 'hidden' : ''} rounded-lg overflow-hidden`} />
          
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
