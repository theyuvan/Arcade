"use client"

import { useEffect, useRef, useState } from 'react'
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

// Enhanced Game Engine with Sprites and Interactive World
class EnhancedGameEngine {
  private readonly canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private gameSpec: GameSpec
  private running: boolean = false
  private score: number = 0
  private lives: number = 3
  private level: number = 1
  private gameTime: number = 0
  
  // Game objects
  private hero: { 
    x: number, y: number, width: number, height: number, 
    vx: number, vy: number, invulnerable: number, animation: number 
  }
  private enemies: Array<{ 
    x: number, y: number, vx: number, vy: number, width: number, height: number,
    type: string, sprite: string, health: number, animation: number, lastShot: number
  }>
  private collectibles: Array<{ 
    x: number, y: number, width: number, height: number,
    type: string, value: number, animation: number, floating: number
  }>
  private projectiles: Array<{
    x: number, y: number, vx: number, vy: number, width: number, height: number,
    friendly: boolean, damage: number
  }>
  private particles: Array<{
    x: number, y: number, vx: number, vy: number, life: number, maxLife: number,
    color: string, size: number
  }>
  private powerups: Array<{
    x: number, y: number, width: number, height: number,
    type: string, duration: number, animation: number
  }>
  private backgroundElements: Array<{
    x: number, y: number, width: number, height: number,
    sprite: string, layer: number, scale: number
  }>
  
  // Game state
  private keys: { [key: string]: boolean } = {}
  private onGameEnd?: (score: number) => void
  private camera: { x: number, y: number } = { x: 0, y: 0 }
  private worldWidth: number = 1600
  private worldHeight: number = 1200
  
  // Game Type Detection and Physics
  private gameType: 'platformer' | 'racing' | 'space' | 'rpg' | 'default' | 'space_shooter' | 'pirate_adventure' | 'medieval_fantasy' | 'cyberpunk_runner' = 'medieval_fantasy'
  private physicsMode: 'gravity' | 'momentum' | 'space' | 'racing' | 'platformer' | 'ocean' | 'runner' = 'gravity'
  private raceTrack: Array<{ x: number, y: number, width: number, height: number, type: 'road' | 'barrier' | 'start' | 'finish' | 'checkpoint' }> = []
  private raceCars: Array<{ 
    x: number, y: number, vx: number, vy: number, width: number, height: number,
    isPlayer: boolean, lap: number, checkpoints: number[], speed: number, boost: number,
    name: string, sprite: string, rotation: number
  }> = []
  private raceState: {
    laps: number, totalLaps: number, positions: number[], raceStarted: boolean, 
    raceFinished: boolean, winner: string, trackCheckpoints: Array<{ x: number, y: number }>
  } = { laps: 0, totalLaps: 3, positions: [], raceStarted: false, raceFinished: false, winner: '', trackCheckpoints: [] }
  
  // Sprites (loaded images)
  private sprites: { [key: string]: HTMLImageElement } = {}
  private spritesLoaded: boolean = false

  constructor(canvas: HTMLCanvasElement, gameSpec: GameSpec, onGameEnd?: (score: number) => void) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.gameSpec = gameSpec
    this.onGameEnd = onGameEnd

    console.log('Creating enhanced game world...')

    // Initialize game objects
    this.hero = { 
      x: 100, y: 500, width: 32, height: 32, 
      vx: 0, vy: 0, invulnerable: 0, animation: 0 
    }
    this.enemies = []
    this.collectibles = []
    this.projectiles = []
    this.particles = []
    this.powerups = []
    this.backgroundElements = []
    this.raceTrack = []
    this.raceCars = []

    // Detect game type and set appropriate physics
    this.detectGameType()
    this.setupEventListeners()
    this.loadSprites()
    this.createGameWorld()
  }

  private async loadSprites() {
    // Create dynamic asset mapping based on the generated game spec
    const spriteMap = this.createDynamicAssetMapping()

    const loadPromises = Object.entries(spriteMap).map(([key, path]) => {
      return new Promise<void>((resolve, reject) => {
        const img = new Image()
        img.onload = () => {
          this.sprites[key] = img
          resolve()
        }
        img.onerror = () => {
          console.warn(`Failed to load sprite: ${path}`)
          resolve() // Continue even if some sprites fail
        }
        // Try backend first, then fallback to frontend public folder
        img.src = `http://localhost:3005${path}`
      })
    })

    await Promise.all(loadPromises)
    this.spritesLoaded = true
    console.log('🎨 Dynamic sprites loaded for:', this.gameSpec.theme)
    console.log('Sprites loaded:', Object.keys(this.sprites))
  }

  private createDynamicAssetMapping(): { [key: string]: string } {
    const theme = this.gameSpec.theme?.toLowerCase() || ''
    const heroName = this.gameSpec.hero.name?.toLowerCase() || ''
    const enemyName = this.gameSpec.enemy?.name?.toLowerCase() || ''
    const collectibleName = this.gameSpec.collectible.name?.toLowerCase() || ''

    console.log('🎯 Creating dynamic assets for:', {
      theme,
      hero: heroName,
      enemy: enemyName,
      collectible: collectibleName
    })

    const spriteMap: { [key: string]: string } = {}

    // === DYNAMIC HERO SELECTION ===
    if (heroName.includes('knight') || heroName.includes('warrior') || heroName.includes('sword')) {
      spriteMap['hero_knight'] = '/assets/heroes/knight.png'
      spriteMap['hero_warrior'] = '/assets/heroes/warrior.png'
    } else if (heroName.includes('wizard') || heroName.includes('magic') || heroName.includes('mage')) {
      spriteMap['hero_wizard'] = '/assets/heroes/wizard.png'
    } else if (heroName.includes('ninja') || heroName.includes('assassin') || heroName.includes('shadow')) {
      spriteMap['hero_ninja'] = '/assets/heroes/ninja.png'
    } else if (heroName.includes('astronaut') || heroName.includes('space') || heroName.includes('pilot')) {
      spriteMap['hero_astronaut'] = '/assets/heroes/astronaut.png'
      spriteMap['hero_astronaut_alt'] = '/assets/heroes/astronaut_alt.png'
    } else if (heroName.includes('robot') || heroName.includes('mech') || heroName.includes('android')) {
      spriteMap['hero_robot'] = '/assets/heroes/robot.png'
    } else if (heroName.includes('pirate') || heroName.includes('captain') || heroName.includes('sailor')) {
      spriteMap['hero_pirate'] = '/assets/heroes/pirate.png'
    } else if (heroName.includes('archer') || heroName.includes('bow') || heroName.includes('ranger')) {
      spriteMap['hero_archer'] = '/assets/heroes/archer.png'
    } else if (heroName.includes('clown') || heroName.includes('jester') || heroName.includes('comedian')) {
      spriteMap['hero_clown'] = '/assets/heroes/clown.png'
    } else if (heroName.includes('driver') || heroName.includes('racer') || heroName.includes('car')) {
      // For racing games, use various heroes as car drivers
      spriteMap['hero_knight'] = '/assets/heroes/knight.png'
      spriteMap['hero_ninja'] = '/assets/heroes/ninja.png'
      spriteMap['hero_robot'] = '/assets/heroes/robot.png'
    } else {
      // Default heroes based on theme
      if (theme.includes('medieval') || theme.includes('fantasy')) {
        spriteMap['hero_knight'] = '/assets/heroes/knight.png'
        spriteMap['hero_wizard'] = '/assets/heroes/wizard.png'
      } else if (theme.includes('space') || theme.includes('futuristic')) {
        spriteMap['hero_astronaut'] = '/assets/heroes/astronaut.png'
        spriteMap['hero_robot'] = '/assets/heroes/robot.png'
      } else {
        spriteMap['hero_ninja'] = '/assets/heroes/ninja.png'
        spriteMap['hero_warrior'] = '/assets/heroes/warrior.png'
      }
    }

    // === DYNAMIC ENEMY SELECTION ===
    if (enemyName.includes('orc') || enemyName.includes('goblin') || enemyName.includes('monster')) {
      spriteMap['enemy_basic'] = '/assets/obstacles/enemy_basic.png'
      spriteMap['enemy_magic'] = '/assets/obstacles/enemy_magic.png'
    } else if (enemyName.includes('wizard') || enemyName.includes('mage') || enemyName.includes('sorcerer')) {
      spriteMap['enemy_magic'] = '/assets/obstacles/enemy_magic.png'
    } else if (enemyName.includes('rogue') || enemyName.includes('thief') || enemyName.includes('assassin')) {
      spriteMap['enemy_rogue_magenta'] = '/assets/obstacles/roguelikeChar_magenta.png'
      spriteMap['enemy_rogue_transparent'] = '/assets/obstacles/roguelikeChar_transparent.png'
    } else if (enemyName.includes('alien') || enemyName.includes('robot') || enemyName.includes('drone')) {
      spriteMap['enemy_rogue_transparent'] = '/assets/obstacles/roguelikeChar_transparent.png'
    } else {
      // Default enemies based on theme
      if (theme.includes('space') || theme.includes('alien')) {
        spriteMap['enemy_rogue_transparent'] = '/assets/obstacles/roguelikeChar_transparent.png'
      } else if (theme.includes('magic') || theme.includes('fantasy')) {
        spriteMap['enemy_magic'] = '/assets/obstacles/enemy_magic.png'
      } else {
        spriteMap['enemy_basic'] = '/assets/obstacles/enemy_basic.png'
        spriteMap['enemy_rogue_magenta'] = '/assets/obstacles/roguelikeChar_magenta.png'
      }
    }

    // === DYNAMIC COLLECTIBLE SELECTION ===
    if (collectibleName.includes('coin') || collectibleName.includes('gold') || collectibleName.includes('money')) {
      spriteMap['collectible_gold_medal'] = '/assets/collectibles/gold_medal.png'
      spriteMap['collectible_trophy'] = '/assets/collectibles/trophy.png'
    } else if (collectibleName.includes('fruit') || collectibleName.includes('food')) {
      spriteMap['collectible_apple'] = '/assets/collectibles/apple.png'
      spriteMap['collectible_banana'] = '/assets/collectibles/banana.png'
      spriteMap['collectible_cherry'] = '/assets/collectibles/cherry.png'
      spriteMap['collectible_orange'] = '/assets/collectibles/orange.png'
      spriteMap['collectible_strawberry'] = '/assets/collectibles/strawberry.png'
    } else if (collectibleName.includes('gem') || collectibleName.includes('crystal') || collectibleName.includes('jewel')) {
      spriteMap['collectible_star'] = '/assets/collectibles/star.png'
      spriteMap['collectible_trophy'] = '/assets/collectibles/trophy.png'
    } else if (collectibleName.includes('fuel') || collectibleName.includes('boost') || collectibleName.includes('energy')) {
      spriteMap['collectible_star'] = '/assets/collectibles/star.png'
      spriteMap['collectible_target'] = '/assets/collectibles/target.png'
    } else {
      // Default collectibles based on theme
      if (theme.includes('race') || theme.includes('car') || theme.includes('speed')) {
        spriteMap['collectible_target'] = '/assets/collectibles/target.png'
        spriteMap['collectible_star'] = '/assets/collectibles/star.png'
      } else if (theme.includes('fantasy') || theme.includes('medieval')) {
        spriteMap['collectible_trophy'] = '/assets/collectibles/trophy.png'
        spriteMap['collectible_gold_medal'] = '/assets/collectibles/gold_medal.png'
      } else {
        spriteMap['collectible_apple'] = '/assets/collectibles/apple.png'
        spriteMap['collectible_cherry'] = '/assets/collectibles/cherry.png'
        spriteMap['collectible_star'] = '/assets/collectibles/star.png'
      }
    }

    // === DYNAMIC BACKGROUND SELECTION ===
    if (theme.includes('forest') || theme.includes('nature') || theme.includes('tree')) {
      spriteMap['bg_forest'] = '/assets/backgrounds/Samples/colored_forest.png'
      spriteMap['bg_talltrees'] = '/assets/backgrounds/Samples/colored_talltrees.png'
    } else if (theme.includes('castle') || theme.includes('medieval') || theme.includes('kingdom')) {
      spriteMap['bg_castle'] = '/assets/backgrounds/Samples/colored_castle.png'
    } else if (theme.includes('desert') || theme.includes('sand') || theme.includes('egypt')) {
      spriteMap['bg_desert'] = '/assets/backgrounds/Samples/colored_desert.png'
      spriteMap['bg_piramids'] = '/assets/backgrounds/Samples/uncolored_piramids.png'
    } else if (theme.includes('mountain') || theme.includes('hill') || theme.includes('peak')) {
      spriteMap['bg_hills'] = '/assets/backgrounds/Samples/uncolored_hills.png'
      spriteMap['bg_peaks'] = '/assets/backgrounds/Samples/uncolored_peaks.png'
    } else {
      // Default varied backgrounds
      spriteMap['bg_forest'] = '/assets/backgrounds/Samples/colored_forest.png'
      spriteMap['bg_hills'] = '/assets/backgrounds/Samples/uncolored_hills.png'
    }

    // === BACKGROUND ELEMENTS (THEME-SPECIFIC) ===
    if (theme.includes('forest')) {
      spriteMap['elem_tree'] = '/assets/backgrounds/Png1/Retina/tree.png'
      spriteMap['elem_treePine'] = '/assets/backgrounds/Png1/Retina/treePine.png'
      spriteMap['elem_bush1'] = '/assets/backgrounds/Png1/Retina/bush1.png'
      spriteMap['elem_bush2'] = '/assets/backgrounds/Png1/Retina/bush2.png'
    } else if (theme.includes('desert')) {
      spriteMap['elem_cactus1'] = '/assets/backgrounds/Png1/Retina/cactus1.png'
      spriteMap['elem_pyramid'] = '/assets/backgrounds/Png1/Retina/pyramid.png'
      spriteMap['elem_sun'] = '/assets/backgrounds/Png1/Retina/sun.png'
    } else if (theme.includes('castle') || theme.includes('medieval')) {
      spriteMap['elem_castle'] = '/assets/backgrounds/Png1/Retina/castleSmall.png'
      spriteMap['elem_tower'] = '/assets/backgrounds/Png1/Retina/tower.png'
      spriteMap['elem_house1'] = '/assets/backgrounds/Png1/Retina/house1.png'
    } else if (theme.includes('tropical') || theme.includes('island')) {
      spriteMap['elem_treePalm'] = '/assets/backgrounds/Png1/Retina/treePalm.png'
      spriteMap['elem_sun'] = '/assets/backgrounds/Png1/Retina/sun.png'
    } else {
      // Default nature elements
      spriteMap['elem_cloud1'] = '/assets/backgrounds/Png1/Retina/cloud1.png'
      spriteMap['elem_cloud2'] = '/assets/backgrounds/Png1/Retina/cloud2.png'
      spriteMap['elem_tree'] = '/assets/backgrounds/Png1/Retina/tree.png'
      spriteMap['elem_sun'] = '/assets/backgrounds/Png1/Retina/sun.png'
    }

    // Add terrain and fallbacks
    spriteMap['terrain_tile'] = '/assets/powerups/Terrain/Terrain (16x16).png'
    spriteMap['hero_default'] = '/assets/heroes/hero_1.png'
    spriteMap['collectible_default'] = '/assets/collectibles/target.png'
    spriteMap['enemy_default'] = '/assets/obstacles/enemy_basic.png'

    console.log('✨ Generated dynamic sprite mapping:', Object.keys(spriteMap))
    return spriteMap
  }

  private getAIBasedHeroSprite(): string {
    const heroName = this.gameSpec.hero.name?.toLowerCase() || ''
    const theme = this.gameSpec.theme?.toLowerCase() || ''

    // Match hero name to appropriate sprite key
    if (heroName.includes('knight') || heroName.includes('warrior') || heroName.includes('sword')) {
      return 'knight'
    } else if (heroName.includes('wizard') || heroName.includes('magic') || heroName.includes('mage')) {
      return 'wizard'
    } else if (heroName.includes('ninja') || heroName.includes('assassin') || heroName.includes('shadow')) {
      return 'ninja'
    } else if (heroName.includes('astronaut') || heroName.includes('space') || heroName.includes('pilot')) {
      return 'astronaut'
    } else if (heroName.includes('robot') || heroName.includes('mech') || heroName.includes('android')) {
      return 'robot'
    } else if (heroName.includes('pirate') || heroName.includes('captain') || heroName.includes('sailor')) {
      return 'pirate'
    } else if (heroName.includes('archer') || heroName.includes('bow') || heroName.includes('ranger')) {
      return 'archer'
    } else if (heroName.includes('clown') || heroName.includes('jester') || heroName.includes('comedian')) {
      return 'clown'
    } else {
      // Default based on theme
      if (theme.includes('medieval') || theme.includes('fantasy')) {
        return 'knight'
      } else if (theme.includes('space') || theme.includes('futuristic')) {
        return 'astronaut'
      } else {
        return 'ninja' // Default hero
      }
    }
  }

  private getAIBasedEnemySprite(): string {
    const enemyName = this.gameSpec.enemy?.name?.toLowerCase() || ''
    const theme = this.gameSpec.theme?.toLowerCase() || ''

    // Match enemy name to appropriate sprite key
    if (enemyName.includes('orc') || enemyName.includes('goblin') || enemyName.includes('monster')) {
      return 'basic'
    } else if (enemyName.includes('wizard') || enemyName.includes('mage') || enemyName.includes('sorcerer')) {
      return 'magic'
    } else if (enemyName.includes('rogue') || enemyName.includes('thief') || enemyName.includes('assassin')) {
      return 'rogue_magenta'
    } else if (enemyName.includes('alien') || enemyName.includes('robot') || enemyName.includes('drone')) {
      return 'rogue_transparent'
    } else {
      // Default based on theme
      if (theme.includes('space') || theme.includes('alien')) {
        return 'rogue_transparent'
      } else if (theme.includes('magic') || theme.includes('fantasy')) {
        return 'magic'
      } else {
        return 'basic'
      }
    }
  }

  private getAIBasedCollectibleSprite(): { type: string, value: number } {
    const collectibleName = this.gameSpec.collectible.name?.toLowerCase() || ''
    const theme = this.gameSpec.theme?.toLowerCase() || ''

    // Match collectible name to appropriate type and value
    if (collectibleName.includes('coin') || collectibleName.includes('gold') || collectibleName.includes('money')) {
      return Math.random() > 0.5 ? { type: 'gold_medal', value: 50 } : { type: 'trophy', value: 100 }
    } else if (collectibleName.includes('fruit') || collectibleName.includes('food')) {
      const fruits = [
        { type: 'apple', value: 10 },
        { type: 'banana', value: 12 },
        { type: 'cherry', value: 8 },
        { type: 'orange', value: 10 },
        { type: 'strawberry', value: 12 }
      ]
      return fruits[Math.floor(Math.random() * fruits.length)]
    } else if (collectibleName.includes('gem') || collectibleName.includes('crystal') || collectibleName.includes('jewel')) {
      return Math.random() > 0.5 ? { type: 'star', value: 25 } : { type: 'trophy', value: 100 }
    } else if (collectibleName.includes('fuel') || collectibleName.includes('boost') || collectibleName.includes('energy')) {
      return { type: 'star', value: 20 }
    } else {
      // Default based on theme
      if (theme.includes('race') || theme.includes('car') || theme.includes('speed')) {
        return { type: 'target', value: 15 }
      } else if (theme.includes('fantasy') || theme.includes('medieval')) {
        return { type: 'trophy', value: 75 }
      } else {
        return { type: 'star', value: 15 }
      }
    }
  }

  private detectGameType() {
    const theme = this.gameSpec.theme.toLowerCase()
    const heroName = this.gameSpec.hero.name.toLowerCase()
    const collectible = this.gameSpec.collectible.name.toLowerCase()
    const enemy = this.gameSpec.enemy?.name?.toLowerCase() || ''
    
    console.log('🎯 Analyzing game for type detection:', { theme, heroName, collectible, enemy })
    
    // 1. RACING GAME - High speed, oval tracks, cars
    if (theme.includes('race') || theme.includes('car') || theme.includes('speed') ||
        heroName.includes('car') || heroName.includes('driver') || heroName.includes('racer') ||
        collectible.includes('boost') || collectible.includes('fuel') || collectible.includes('lap')) {
      this.gameType = 'racing'
      this.physicsMode = 'racing'
      this.worldWidth = 2400
      this.worldHeight = 1600
      console.log('🏎️ RACING GAME MODE ACTIVATED!')
    }
    // 2. SPACE SHOOTER - Vertical scrolling, alien enemies, energy weapons
    else if (theme.includes('space') || theme.includes('galaxy') || theme.includes('cosmic') ||
        heroName.includes('astronaut') || heroName.includes('pilot') || heroName.includes('space') ||
        enemy.includes('alien') || enemy.includes('ufo') || enemy.includes('invader')) {
      this.gameType = 'space_shooter'
      this.physicsMode = 'space'
      this.worldWidth = 1200
      this.worldHeight = 2000
      console.log('🚀 SPACE SHOOTER MODE ACTIVATED!')
    }
    // 3. PIRATE ADVENTURE - Ocean setting, treasure hunting, ship battles
    else if (theme.includes('pirate') || theme.includes('ocean') || theme.includes('sea') ||
        heroName.includes('pirate') || heroName.includes('captain') || heroName.includes('sailor') ||
        collectible.includes('treasure') || collectible.includes('gold') || collectible.includes('chest')) {
      this.gameType = 'pirate_adventure'
      this.physicsMode = 'ocean'
      this.worldWidth = 2000
      this.worldHeight = 1200
      console.log('🏴‍☠️ PIRATE ADVENTURE MODE ACTIVATED!')
    }
    // 4. MEDIEVAL FANTASY - Castle settings, knights, magic
    else if (theme.includes('medieval') || theme.includes('fantasy') || theme.includes('castle') ||
        heroName.includes('knight') || heroName.includes('warrior') || heroName.includes('wizard') ||
        enemy.includes('dragon') || enemy.includes('orc') || enemy.includes('goblin')) {
      this.gameType = 'medieval_fantasy'
      this.physicsMode = 'platformer'
      this.worldWidth = 1800
      this.worldHeight = 1200
      console.log('⚔️ MEDIEVAL FANTASY MODE ACTIVATED!')
    }
    // 5. CYBERPUNK RUNNER - Neon cities, robots, futuristic
    else if (theme.includes('cyber') || theme.includes('neon') || theme.includes('future') ||
        heroName.includes('robot') || heroName.includes('cyber') || heroName.includes('android') ||
        enemy.includes('robot') || enemy.includes('drone') || enemy.includes('cyber')) {
      this.gameType = 'cyberpunk_runner'
      this.physicsMode = 'runner'
      this.worldWidth = 3000
      this.worldHeight = 800
      console.log('🤖 CYBERPUNK RUNNER MODE ACTIVATED!')
    }
    else {
      // Default to medieval fantasy if no specific type detected
      this.gameType = 'medieval_fantasy'
      this.physicsMode = 'platformer'
      this.worldWidth = 1800
      this.worldHeight = 1200
      console.log('⚔️ DEFAULT MEDIEVAL FANTASY MODE!')
    }
  }

  private createGameWorld() {
    // Create different game worlds based on detected type
    switch (this.gameType) {
      case 'racing':
        this.createRacingWorld()
        break
      case 'space_shooter':
        this.createSpaceShooterWorld()
        break
      case 'pirate_adventure':
        this.createPirateAdventureWorld()
        break
      case 'medieval_fantasy':
        this.createMedievalFantasyWorld()
        break
      case 'cyberpunk_runner':
        this.createCyberpunkRunnerWorld()
        break
      default:
        this.createMedievalFantasyWorld() // Default fallback
    }

    // Create background decorative elements for all game types
    this.createBackgroundElements()
  }

  private createRacingWorld() {
    console.log('🏁 Creating Racing World with Track and AI Cars...')
    
    // Create oval race track
    this.createRaceTrack()
    
    // Create 3 racing cars (1 player + 2 AI)
    const carTypes = [
      { name: 'Player', sprite: 'hero_knight', isPlayer: true, color: '#00ff00' },
      { name: 'Speed Demon', sprite: 'hero_ninja', isPlayer: false, color: '#ff0000' },
      { name: 'Thunder Bolt', sprite: 'hero_robot', isPlayer: false, color: '#0066ff' }
    ]

    carTypes.forEach((carData, index) => {
      this.raceCars.push({
        x: 150 + (index * 40), // Start line positions
        y: 400,
        vx: 0, vy: 0,
        width: 32, height: 20,
        isPlayer: carData.isPlayer,
        lap: 0, checkpoints: [],
        speed: 0, boost: 0,
        name: carData.name,
        sprite: carData.sprite,
        rotation: 0
      })
    })

    // Create speed boost power-ups along the track
    for (let i = 0; i < 6; i++) {
      this.powerups.push({
        x: 300 + (i * 200) + Math.random() * 100,
        y: 300 + Math.random() * 200,
        width: 24, height: 24,
        type: 'speed_boost',
        duration: 0,
        animation: 0
      })
    }

    // Racing collectibles (fuel, turbo, etc.)
    for (let i = 0; i < 4; i++) {
      this.collectibles.push({
        x: 400 + Math.random() * 800,
        y: 200 + Math.random() * 400,
        width: 20, height: 20,
        type: 'fuel',
        value: 25,
        animation: 0,
        floating: 0
      })
    }

    // Set race parameters
    this.raceState.totalLaps = 3
    // For racing mode, we'll handle hero separately in the racing car system
  }

  private createRaceTrack() {
    const centerX = this.worldWidth / 2
    const centerY = this.worldHeight / 2
    const trackWidth = 120
    const outerRadius = 350
    const innerRadius = outerRadius - trackWidth

    // Create oval track segments
    const segments = 32
    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2
      const x = centerX + Math.cos(angle) * ((outerRadius + innerRadius) / 2)
      const y = centerY + Math.sin(angle) * ((outerRadius + innerRadius) / 2) * 0.7 // Make it more oval

      this.raceTrack.push({
        x: x - trackWidth/2, y: y - trackWidth/2,
        width: trackWidth, height: trackWidth,
        type: 'road'
      })
    }

    // Add checkpoints around the track
    const checkpointCount = 4
    for (let i = 0; i < checkpointCount; i++) {
      const angle = (i / checkpointCount) * Math.PI * 2
      const x = centerX + Math.cos(angle) * ((outerRadius + innerRadius) / 2)
      const y = centerY + Math.sin(angle) * ((outerRadius + innerRadius) / 2) * 0.7

      this.raceState.trackCheckpoints.push({ x, y })
    }

    // Start/Finish line
    this.raceTrack.push({
      x: centerX - 60, y: centerY + 200,
      width: 120, height: 10,
      type: 'start'
    })
  }

  private createSpaceShooterWorld() {
    console.log('🚀 Creating Space Shooter World - Vertical combat with aliens!')
    
    // Create vertical formation of alien enemies
    const enemyCount = Math.max(6, this.gameSpec.difficulty.enemyCount || 10)
    for (let i = 0; i < enemyCount; i++) {
      this.enemies.push({
        x: 100 + (i % 4) * 200, // 4 columns
        y: 50 + Math.floor(i / 4) * 150, // Rows
        vx: (Math.random() - 0.5) * 2,
        vy: Math.random() * 1 + 0.5, // Slow downward movement
        width: 40,
        height: 40,
        type: 'alien',
        sprite: 'rogue_transparent',
        health: 1,
        animation: 0,
        lastShot: Date.now() + Math.random() * 2000
      })
    }

    // Create energy crystals floating in space
    const collectibleCount = Math.max(8, this.gameSpec.difficulty.collectibleCount || 12)
    for (let i = 0; i < collectibleCount; i++) {
      this.collectibles.push({
        x: 50 + Math.random() * (this.worldWidth - 100),
        y: 100 + Math.random() * (this.worldHeight - 300),
        width: 20,
        height: 20,
        type: 'star',
        value: 25,
        animation: Math.random() * Math.PI * 2,
        floating: Math.random() * 2
      })
    }

    // Add power-ups for space weapons
    for (let i = 0; i < 3; i++) {
      this.powerups.push({
        x: 200 + i * 400,
        y: 400 + Math.random() * 200,
        width: 30, height: 30,
        type: 'weapon_boost',
        duration: 5000,
        animation: 0
      })
    }
  }

  private createPirateAdventureWorld() {
    console.log('🏴‍☠️ Creating Pirate Adventure - Ocean treasure hunt!')
    
    // Create enemy pirate ships
    const enemyCount = Math.max(3, this.gameSpec.difficulty.enemyCount || 5)
    for (let i = 0; i < enemyCount; i++) {
      this.enemies.push({
        x: 800 + i * 300,
        y: 300 + Math.random() * 200,
        vx: (Math.random() - 0.5) * 2,
        vy: Math.sin(i) * 1,
        width: 50,
        height: 35,
        type: 'pirate_ship',
        sprite: 'rogue_magenta',
        health: 2,
        animation: 0,
        lastShot: 0
      })
    }

    // Create treasure chests and gold coins
    const collectibleCount = Math.max(6, this.gameSpec.difficulty.collectibleCount || 10)
    for (let i = 0; i < collectibleCount; i++) {
      const collectibleData = Math.random() > 0.5 ? 
        { type: 'gold_medal', value: 100 } : 
        { type: 'trophy', value: 150 }
      
      this.collectibles.push({
        x: 200 + Math.random() * (this.worldWidth - 400),
        y: 200 + Math.random() * (this.worldHeight - 400),
        width: 28,
        height: 28,
        type: collectibleData.type,
        value: collectibleData.value,
        animation: Math.random() * Math.PI * 2,
        floating: Math.sin(i) * 0.5
      })
    }

    // Add ocean power-ups
    for (let i = 0; i < 2; i++) {
      this.powerups.push({
        x: 300 + i * 600,
        y: 500,
        width: 25, height: 25,
        type: 'ocean_boost',
        duration: 4000,
        animation: 0
      })
    }
  }

  private createMedievalFantasyWorld() {
    console.log('⚔️ Creating Medieval Fantasy - Castle adventure with knights and magic!')
    
    // Create medieval enemies (orcs, goblins, dark knights)
    const enemyCount = Math.max(4, this.gameSpec.difficulty.enemyCount || 6)
    for (let i = 0; i < enemyCount; i++) {
      const enemyTypes = ['basic', 'magic', 'rogue_magenta']
      const enemyType = enemyTypes[i % enemyTypes.length]
      
      this.enemies.push({
        x: 500 + i * 200 + Math.random() * 100,
        y: 200 + Math.random() * 300,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 1,
        width: 35,
        height: 35,
        type: enemyType === 'magic' ? 'wizard' : 'warrior',
        sprite: enemyType,
        health: enemyType === 'magic' ? 2 : 1,
        animation: 0,
        lastShot: 0
      })
    }

    // Create medieval collectibles (coins, gems, potions)
    const collectibleCount = Math.max(7, this.gameSpec.difficulty.collectibleCount || 10)
    for (let i = 0; i < collectibleCount; i++) {
      const medievalItems = [
        { type: 'trophy', value: 100 },
        { type: 'gold_medal', value: 75 },
        { type: 'star', value: 50 }
      ]
      const item = medievalItems[i % medievalItems.length]
      
      this.collectibles.push({
        x: 150 + Math.random() * (this.worldWidth - 300),
        y: 150 + Math.random() * (this.worldHeight - 300),
        width: 24,
        height: 24,
        type: item.type,
        value: item.value,
        animation: Math.random() * Math.PI * 2,
        floating: Math.sin(i * 0.5) * 0.3
      })
    }

    // Add magical power-ups
    for (let i = 0; i < 3; i++) {
      this.powerups.push({
        x: 250 + i * 400,
        y: 350,
        width: 30, height: 30,
        type: 'magic_boost',
        duration: 6000,
        animation: 0
      })
    }
  }

  private createCyberpunkRunnerWorld() {
    console.log('🤖 Creating Cyberpunk Runner - High-speed neon chase!')
    
    // Create cyber enemies in formation (robots, drones)
    const enemyCount = Math.max(5, this.gameSpec.difficulty.enemyCount || 8)
    for (let i = 0; i < enemyCount; i++) {
      this.enemies.push({
        x: 1000 + i * 300,
        y: 200 + (i % 3) * 150, // 3 lanes
        vx: -2 - Math.random() * 2, // Moving left (runner style)
        vy: (Math.random() - 0.5) * 0.5,
        width: 30,
        height: 30,
        type: 'cyber_drone',
        sprite: 'rogue_transparent',
        health: 1,
        animation: 0,
        lastShot: Date.now() + Math.random() * 1500
      })
    }

    // Create cyber collectibles (data chips, energy cores)
    const collectibleCount = Math.max(10, this.gameSpec.difficulty.collectibleCount || 15)
    for (let i = 0; i < collectibleCount; i++) {
      this.collectibles.push({
        x: 400 + i * 180,
        y: 150 + (i % 4) * 120, // 4 lanes
        width: 18,
        height: 18,
        type: 'target',
        value: 20,
        animation: Math.random() * Math.PI * 2,
        floating: Math.sin(i * 0.3) * 0.2
      })
    }

    // Add cyber power-ups
    for (let i = 0; i < 4; i++) {
      this.powerups.push({
        x: 600 + i * 500,
        y: 250 + (i % 2) * 200,
        width: 25, height: 25,
        type: 'cyber_boost',
        duration: 3000,
        animation: 0
      })
    }
  }



  private createBackgroundElements() {
    // Determine theme-based decorations
    const theme = this.gameSpec.theme?.toLowerCase() || 'default'
    
    // Far background elements (layer 0)
    this.backgroundElements.push({
      x: 200, y: 50, width: 200, height: 150,
      sprite: 'elem_sun', layer: 0, scale: 1.5
    })

    // Add clouds in far background
    for (let i = 0; i < 6; i++) {
      const cloudSprites = ['elem_cloud1', 'elem_cloud2', 'elem_cloud3']
      this.backgroundElements.push({
        x: Math.random() * this.worldWidth,
        y: 50 + Math.random() * 200,
        width: 120 + Math.random() * 80,
        height: 60 + Math.random() * 40,
        sprite: cloudSprites[Math.floor(Math.random() * cloudSprites.length)],
        layer: 0,
        scale: 0.8 + Math.random() * 0.4
      })
    }

    // Mid-background structures (layer 1)
    if (theme.includes('castle') || theme.includes('medieval')) {
      // Add castles and towers
      this.backgroundElements.push({
        x: this.worldWidth * 0.7, y: this.worldHeight * 0.3,
        width: 120, height: 180,
        sprite: 'elem_castle', layer: 1, scale: 1.2
      })
      this.backgroundElements.push({
        x: this.worldWidth * 0.8, y: this.worldHeight * 0.4,
        width: 80, height: 140,
        sprite: 'elem_tower', layer: 1, scale: 1.0
      })
    } else if (theme.includes('desert') || theme.includes('egypt')) {
      // Add pyramids and cacti
      this.backgroundElements.push({
        x: this.worldWidth * 0.6, y: this.worldHeight * 0.5,
        width: 150, height: 120,
        sprite: 'elem_pyramid', layer: 1, scale: 1.3
      })
      for (let i = 0; i < 4; i++) {
        this.backgroundElements.push({
          x: 400 + Math.random() * (this.worldWidth - 600),
          y: this.worldHeight * 0.6 + Math.random() * 200,
          width: 40, height: 80,
          sprite: 'elem_cactus1', layer: 1, scale: 0.8 + Math.random() * 0.4
        })
      }
    } else {
      // Forest/nature theme - add houses and trees
      this.backgroundElements.push({
        x: this.worldWidth * 0.75, y: this.worldHeight * 0.4,
        width: 100, height: 120,
        sprite: 'elem_house1', layer: 1, scale: 1.1
      })
      this.backgroundElements.push({
        x: this.worldWidth * 0.85, y: this.worldHeight * 0.45,
        width: 90, height: 110,
        sprite: 'elem_house2', layer: 1, scale: 0.9
      })
    }

    // Foreground trees and bushes (layer 2)
    const treeSprites = ['elem_tree', 'elem_treePine', 'elem_treePalm']
    for (let i = 0; i < 8; i++) {
      const treeSprite = theme.includes('desert') ? 'elem_treePalm' : 
                        theme.includes('winter') ? 'elem_treePine' : 
                        treeSprites[Math.floor(Math.random() * 2)] // tree or treePine
      
      this.backgroundElements.push({
        x: 100 + Math.random() * (this.worldWidth - 200),
        y: this.worldHeight * 0.5 + Math.random() * (this.worldHeight * 0.4),
        width: 60 + Math.random() * 40,
        height: 100 + Math.random() * 60,
        sprite: treeSprite,
        layer: 2,
        scale: 0.7 + Math.random() * 0.6
      })
    }

    // Add bushes for ground cover
    for (let i = 0; i < 12; i++) {
      const bushSprites = ['elem_bush1', 'elem_bush2']
      this.backgroundElements.push({
        x: Math.random() * this.worldWidth,
        y: this.worldHeight * 0.7 + Math.random() * (this.worldHeight * 0.2),
        width: 30 + Math.random() * 20,
        height: 20 + Math.random() * 15,
        sprite: bushSprites[Math.floor(Math.random() * bushSprites.length)],
        layer: 2,
        scale: 0.6 + Math.random() * 0.4
      })
    }
  }

  private setupEventListeners() {
    const handleKeyDown = (e: KeyboardEvent) => {
      this.keys[e.key.toLowerCase()] = true
      
      // Shooting with spacebar
      if (e.key === ' ' && this.running) {
        e.preventDefault()
        this.heroShoot()
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      this.keys[e.key.toLowerCase()] = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
  }

  private heroShoot() {
    // Hero can shoot projectiles
    this.projectiles.push({
      x: this.hero.x + this.hero.width / 2,
      y: this.hero.y,
      vx: 0,
      vy: -8,
      width: 4,
      height: 8,
      friendly: true,
      damage: 1
    })
    
    // Add muzzle flash particle
    this.addParticle(this.hero.x + this.hero.width / 2, this.hero.y, '#ffff00', 8)
  }

  private addParticle(x: number, y: number, color: string, count: number = 5) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        life: 30,
        maxLife: 30,
        color: color,
        size: 2 + Math.random() * 3
      })
    }
  }

  start() {
    console.log('Starting enhanced game engine...')
    this.running = true
    this.gameLoop()
  }

  stop() {
    console.log('Stopping enhanced game engine...')
    this.running = false
  }

  private gameLoop() {
    if (!this.running) return

    this.update()
    this.render()
    requestAnimationFrame(() => this.gameLoop())
  }

  private update() {
    if (!this.spritesLoaded) return

    this.gameTime++

    // Handle different physics based on game type
    if (this.gameType === 'racing') {
      this.updateRacingGame()
    } else {
      this.updateDefaultGame()
    }

    // Update common game elements
    this.updateProjectiles()
    this.updateParticles()
    this.updatePowerups()
    
    // Check collisions
    this.checkCollisions()

    // Reduce hero invulnerability
    if (this.hero.invulnerable > 0) this.hero.invulnerable--
  }

  private updateRacingGame() {
    // Racing physics: momentum-based car movement
    const playerCar = this.raceCars.find(car => car.isPlayer)
    if (!playerCar) return

    const acceleration = 0.3
    const maxSpeed = 8
    const friction = 0.92
    const turnSpeed = 0.08

    let accelerating = false
    let turning = 0

    // Car controls
    if (this.keys['arrowup'] || this.keys['w']) {
      playerCar.speed = Math.min(maxSpeed, playerCar.speed + acceleration)
      accelerating = true
    }
    if (this.keys['arrowdown'] || this.keys['s']) {
      playerCar.speed = Math.max(-maxSpeed * 0.5, playerCar.speed - acceleration)
    }
    if (this.keys['arrowleft'] || this.keys['a']) {
      turning = -turnSpeed * (playerCar.speed / maxSpeed)
    }
    if (this.keys['arrowright'] || this.keys['d']) {
      turning = turnSpeed * (playerCar.speed / maxSpeed)
    }

    // Apply friction when not accelerating
    if (!accelerating) {
      playerCar.speed *= friction
    }

    // Apply turning
    playerCar.rotation += turning
    
    // Update car position based on rotation and speed
    playerCar.vx = Math.cos(playerCar.rotation) * playerCar.speed
    playerCar.vy = Math.sin(playerCar.rotation) * playerCar.speed
    
    playerCar.x += playerCar.vx
    playerCar.y += playerCar.vy

    // Keep car on track or respawn if too far off
    this.checkCarOnTrack(playerCar)

    // Update AI cars
    this.updateAICars()

    // Update race positions and check win conditions
    this.updateRaceState()

    // Camera follows player car
    this.camera.x = playerCar.x - this.canvas.width / 2
    this.camera.y = playerCar.y - this.canvas.height / 2
    this.camera.x = Math.max(0, Math.min(this.worldWidth - this.canvas.width, this.camera.x))
    this.camera.y = Math.max(0, Math.min(this.worldHeight - this.canvas.height, this.camera.y))

    // Sync hero position for compatibility
    this.hero.x = playerCar.x
    this.hero.y = playerCar.y
  }

  private updateDefaultGame() {
    // Original platformer/adventure game physics
    const speed = (this.gameSpec.hero.speed || 3) * 2
    let targetVx = 0, targetVy = 0

    if (this.keys['arrowleft'] || this.keys['a']) targetVx = -speed
    if (this.keys['arrowright'] || this.keys['d']) targetVx = speed
    if (this.keys['arrowup'] || this.keys['w']) targetVy = -speed
    if (this.keys['arrowdown'] || this.keys['s']) targetVy = speed

    // Smooth movement
    this.hero.vx = this.hero.vx * 0.8 + targetVx * 0.2
    this.hero.vy = this.hero.vy * 0.8 + targetVy * 0.2

    this.hero.x += this.hero.vx
    this.hero.y += this.hero.vy

    // Keep hero in world bounds
    this.hero.x = Math.max(0, Math.min(this.worldWidth - this.hero.width, this.hero.x))
    this.hero.y = Math.max(0, Math.min(this.worldHeight - this.hero.height, this.hero.y))

    // Update camera to follow hero
    this.camera.x = this.hero.x - this.canvas.width / 2
    this.camera.y = this.hero.y - this.canvas.height / 2
    this.camera.x = Math.max(0, Math.min(this.worldWidth - this.canvas.width, this.camera.x))
    this.camera.y = Math.max(0, Math.min(this.worldHeight - this.canvas.height, this.camera.y))

    // Update enemies with AI behaviors
    this.updateEnemies()

    // Check win condition (for default games)
    if (this.collectibles.length === 0) {
      this.level++
      this.score += 200 * this.level
      this.createGameWorld() // Generate new level using appropriate world type
    }

    // Check game over
    if (this.lives <= 0) {
      this.endGame(false)
    }
  }

  private updateEnemies() {
    // Update enemies with AI behaviors
    this.enemies.forEach((enemy, index) => {
      enemy.animation += 0.1

      if (enemy.type === 'chaser') {
        // Chase the player
        const dx = this.hero.x - enemy.x
        const dy = this.hero.y - enemy.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist > 0) {
          enemy.vx = (dx / dist) * 2
          enemy.vy = (dy / dist) * 2
        }
      } else if (enemy.type === 'patrol') {
        // Patrol in patterns
        enemy.vx = Math.sin(this.gameTime * 0.02 + index) * 3
        enemy.vy = Math.cos(this.gameTime * 0.015 + index) * 2
      } else if (enemy.type === 'shooter') {
        // Shoot at player occasionally
        if (this.gameTime - enemy.lastShot > 120) { // Every 2 seconds
          const dx = this.hero.x - enemy.x
          const dy = this.hero.y - enemy.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 300 && dist > 0) {
            this.projectiles.push({
              x: enemy.x + enemy.width / 2,
              y: enemy.y + enemy.height / 2,
              vx: (dx / dist) * 4,
              vy: (dy / dist) * 4,
              width: 6,
              height: 6,
              friendly: false,
              damage: 1
            })
            enemy.lastShot = this.gameTime
          }
        }
      }

      enemy.x += enemy.vx
      enemy.y += enemy.vy

      // Bounce off world bounds
      if (enemy.x <= 0 || enemy.x >= this.worldWidth - enemy.width) enemy.vx *= -1
      if (enemy.y <= 0 || enemy.y >= this.worldHeight - enemy.height) enemy.vy *= -1
    })
  }

  private updateProjectiles() {
    // Update projectiles
    this.projectiles.forEach((projectile, index) => {
      projectile.x += projectile.vx
      projectile.y += projectile.vy

      // Remove projectiles that go out of bounds
      if (projectile.x < -50 || projectile.x > this.worldWidth + 50 ||
          projectile.y < -50 || projectile.y > this.worldHeight + 50) {
        this.projectiles.splice(index, 1)
      }
    })
  }

  private updateParticles() {
    // Update particles
    this.particles.forEach((particle, index) => {
      particle.x += particle.vx
      particle.y += particle.vy
      particle.life--

      if (particle.life <= 0) {
        this.particles.splice(index, 1)
      }
    })
  }

  private updatePowerups() {
    // Update powerups
    this.powerups.forEach(powerup => {
      powerup.animation += 0.2
    })

    // Update collectibles with floating animation
    this.collectibles.forEach(collectible => {
      collectible.animation += 0.15
      collectible.floating = Math.sin(collectible.animation) * 3
    })

    // Update hero animation
    this.hero.animation += 0.2
  }

  // Racing-specific methods
  private checkCarOnTrack(car: any) {
    // Simple track bounds checking - if car goes too far off track, respawn
    const centerX = this.worldWidth / 2
    const centerY = this.worldHeight / 2
    const maxDistance = 450 // Maximum distance from track center

    const dx = car.x - centerX
    const dy = car.y - centerY
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance > maxDistance) {
      // Respawn car at start line
      car.x = 150
      car.y = 400
      car.vx = 0
      car.vy = 0
      car.speed = 0
      car.rotation = 0
      this.addParticle(car.x, car.y, '#ff4444', 8) // Crash effect
    }
  }

  private updateAICars() {
    this.raceCars.forEach((car, index) => {
      if (car.isPlayer) return

      // AI car behavior: follow a simple path around the track
      const centerX = this.worldWidth / 2
      const centerY = this.worldHeight / 2
      const targetRadius = 280 + (index * 30) // Different lanes for AI cars

      // Calculate target position on track
      const aiProgress = (this.gameTime * 0.01 + index * 2) % (Math.PI * 2)
      const targetX = centerX + Math.cos(aiProgress) * targetRadius
      const targetY = centerY + Math.sin(aiProgress) * targetRadius * 0.7

      // Move AI car towards target
      const dx = targetX - car.x
      const dy = targetY - car.y
      const distance = Math.sqrt(dx * dx + dy * dy)

      if (distance > 0) {
        const aiSpeed = 3 + Math.random() * 2 // AI cars have varying speeds
        car.vx = (dx / distance) * aiSpeed
        car.vy = (dy / distance) * aiSpeed
        car.rotation = Math.atan2(dy, dx)
      }

      car.x += car.vx
      car.y += car.vy
    })
  }

  private updateRaceState() {
    // Check checkpoints and lap completion
    const playerCar = this.raceCars.find(car => car.isPlayer)
    if (!playerCar) return

    // Simple lap counting based on position
    // In a real implementation, you'd check specific checkpoint crossings
    
    // Check if player completed the race
    if (playerCar.lap >= this.raceState.totalLaps && !this.raceState.raceFinished) {
      this.raceState.raceFinished = true
      this.raceState.winner = 'Player'
      this.score += 1000
      this.endGame(true)
    }
  }

  private checkCollisions() {
    // Hero vs Enemies
    if (this.hero.invulnerable === 0) {
      this.enemies.forEach(enemy => {
        if (this.checkCollision(this.hero, enemy)) {
          this.lives--
          this.hero.invulnerable = 120 // 2 seconds
          this.addParticle(this.hero.x + this.hero.width / 2, this.hero.y + this.hero.height / 2, '#ff0000', 10)
        }
      })
    }

    // Hero vs Collectibles
    this.collectibles.forEach((collectible, index) => {
      if (this.checkCollision(this.hero, collectible)) {
        this.collectibles.splice(index, 1)
        this.score += collectible.value
        this.addParticle(collectible.x + collectible.width / 2, collectible.y + collectible.height / 2, '#ffff00', 8)
      }
    })

    // Hero vs Powerups
    this.powerups.forEach((powerup, index) => {
      if (this.checkCollision(this.hero, powerup)) {
        this.powerups.splice(index, 1)
        this.score += 25
        this.addParticle(powerup.x + powerup.width / 2, powerup.y + powerup.height / 2, '#00ff00', 12)
      }
    })

    // Projectiles vs Enemies
    this.projectiles.forEach((projectile, pIndex) => {
      if (projectile.friendly) {
        this.enemies.forEach((enemy, eIndex) => {
          if (this.checkCollision(projectile, enemy)) {
            this.projectiles.splice(pIndex, 1)
            enemy.health -= projectile.damage
            
            if (enemy.health <= 0) {
              this.enemies.splice(eIndex, 1)
              this.score += 20
              this.addParticle(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ff8800', 15)
            } else {
              this.addParticle(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ffff00', 5)
            }
          }
        })
      }
    })

    // Enemy projectiles vs Hero
    this.projectiles.forEach((projectile, index) => {
      if (!projectile.friendly && this.hero.invulnerable === 0) {
        if (this.checkCollision(projectile, this.hero)) {
          this.projectiles.splice(index, 1)
          this.lives--
          this.hero.invulnerable = 120
          this.addParticle(this.hero.x + this.hero.width / 2, this.hero.y + this.hero.height / 2, '#ff0000', 8)
        }
      }
    })
  }

  private checkCollision(a: any, b: any): boolean {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y
  }

  private render() {
    if (!this.spritesLoaded) {
      // Show loading screen
      this.ctx.fillStyle = '#000033'
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
      this.ctx.fillStyle = '#ffffff'
      this.ctx.font = '24px Arial'
      this.ctx.textAlign = 'center'
      this.ctx.fillText('Loading Game Assets...', this.canvas.width / 2, this.canvas.height / 2)
      return
    }

    // Clear with theme background
    this.ctx.fillStyle = this.getThemeColor()
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)

    // Draw background pattern
    this.drawBackground()

    // Save context for camera transform
    this.ctx.save()
    this.ctx.translate(-this.camera.x, -this.camera.y)

    // Render based on game type
    if (this.gameType === 'racing') {
      this.drawRaceTrack()
      this.drawRaceCars()
    } else {
      this.drawDefaultGameObjects()
    }

    // Draw background decorations (all game types)
    this.drawBackgroundElements()

    // Restore context
    this.ctx.restore()

    // Draw UI (fixed position)
    this.drawUI()
  }

  private drawRaceTrack() {
    // Draw track segments
    this.ctx.fillStyle = '#444444'
    this.raceTrack.forEach(segment => {
      if (segment.type === 'road') {
        this.ctx.fillRect(segment.x, segment.y, segment.width, segment.height)
      } else if (segment.type === 'start') {
        // Start/finish line
        this.ctx.fillStyle = '#ffffff'
        this.ctx.fillRect(segment.x, segment.y, segment.width, segment.height)
        // Checkered pattern
        this.ctx.fillStyle = '#000000'
        for (let i = 0; i < segment.width; i += 20) {
          if (Math.floor(i / 20) % 2 === 0) {
            this.ctx.fillRect(segment.x + i, segment.y, 10, segment.height)
          }
        }
        this.ctx.fillStyle = '#444444' // Reset for next segments
      }
    })

    // Draw track borders
    this.ctx.strokeStyle = '#ff0000'
    this.ctx.lineWidth = 4
    const centerX = this.worldWidth / 2
    const centerY = this.worldHeight / 2
    
    // Outer border
    this.ctx.beginPath()
    this.ctx.ellipse(centerX, centerY, 350, 245, 0, 0, Math.PI * 2)
    this.ctx.stroke()
    
    // Inner border
    this.ctx.beginPath()
    this.ctx.ellipse(centerX, centerY, 230, 161, 0, 0, Math.PI * 2)
    this.ctx.stroke()
  }

  private drawRaceCars() {
    this.raceCars.forEach((car, index) => {
      const sprite = this.sprites[car.sprite] || this.sprites['hero_default']
      if (sprite) {
        this.ctx.save()
        this.ctx.translate(car.x + car.width / 2, car.y + car.height / 2)
        this.ctx.rotate(car.rotation)
        
        // Add glow effect for player car
        if (car.isPlayer) {
          this.ctx.shadowColor = '#00ff00'
          this.ctx.shadowBlur = 10
        }
        
        this.ctx.drawImage(sprite, -car.width / 2, -car.height / 2, car.width, car.height)
        this.ctx.restore()

        // Draw car name
        this.ctx.fillStyle = car.isPlayer ? '#00ff00' : '#ffffff'
        this.ctx.font = '12px Arial'
        this.ctx.textAlign = 'center'
        this.ctx.fillText(car.name, car.x + car.width / 2, car.y - 5)
      }
    })
  }

  private drawDefaultGameObjects() {

    // Draw collectibles with sprites and animation
    this.collectibles.forEach(collectible => {
      const sprite = this.sprites[`collectible_${collectible.type}`] || this.sprites['collectible_default']
      if (sprite) {
        const y = collectible.y + collectible.floating
        this.ctx.save()
        this.ctx.translate(collectible.x + collectible.width / 2, y + collectible.height / 2)
        this.ctx.rotate(collectible.animation * 0.5)
        this.ctx.drawImage(sprite, -collectible.width / 2, -collectible.height / 2, collectible.width, collectible.height)
        this.ctx.restore()
      }
    })

    // Draw powerups
    this.powerups.forEach(powerup => {
      this.ctx.fillStyle = powerup.type === 'speed' ? '#00ff00' : '#0088ff'
      this.ctx.globalAlpha = 0.8 + 0.2 * Math.sin(powerup.animation)
      this.ctx.fillRect(powerup.x, powerup.y, powerup.width, powerup.height)
      this.ctx.globalAlpha = 1
    })

    // Draw enemies with sprite images
    this.enemies.forEach(enemy => {
      const sprite = this.sprites[`enemy_${enemy.sprite}`] || this.sprites['enemy_default']
      
      if (sprite) {
        // Draw enemy sprite with slight bounce animation
        const bounceY = Math.sin(enemy.animation * 2) * 2
        this.ctx.drawImage(sprite, enemy.x, enemy.y + bounceY, enemy.width, enemy.height)
      } else {
        // Fallback to colored rectangles if sprite fails
        let color = '#ff2222'
        if (enemy.type === 'chaser') color = '#ff8800'
        else if (enemy.type === 'patrol') color = '#8800ff'
        else if (enemy.type === 'shooter') color = '#ff0088'

        this.ctx.fillStyle = color
        this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height)
        this.ctx.strokeStyle = '#000000'
        this.ctx.lineWidth = 1
        this.ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height)
      }

      // Health indicator for enemies with multiple health
      if (enemy.health > 1) {
        this.ctx.fillStyle = '#00ff00'
        this.ctx.fillRect(enemy.x, enemy.y - 8, (enemy.width * enemy.health) / 2, 4)
        this.ctx.strokeStyle = '#000000'
        this.ctx.lineWidth = 1
        this.ctx.strokeRect(enemy.x, enemy.y - 8, (enemy.width * enemy.health) / 2, 4)
      }
      
      // Add enemy type indicator (small colored dot)
      this.ctx.fillStyle = enemy.type === 'shooter' ? '#ff0000' : 
                          enemy.type === 'chaser' ? '#ffff00' : 
                          enemy.type === 'patrol' ? '#ff00ff' : '#00ff00'
      this.ctx.fillRect(enemy.x + enemy.width - 8, enemy.y, 6, 6)
    })

    // Draw hero with sprite and invulnerability flashing
    if (this.hero.invulnerable === 0 || Math.floor(this.hero.invulnerable / 10) % 2 === 0) {
      const heroType = this.getHeroType()
      const sprite = this.sprites[`hero_${heroType}`] || this.sprites['hero_default']
      
      if (sprite) {
        this.ctx.drawImage(sprite, this.hero.x, this.hero.y, this.hero.width, this.hero.height)
      } else {
        // Fallback rendering
        this.ctx.fillStyle = this.getHeroColor()
        this.ctx.fillRect(this.hero.x, this.hero.y, this.hero.width, this.hero.height)
        this.ctx.strokeStyle = '#ffffff'
        this.ctx.lineWidth = 2
        this.ctx.strokeRect(this.hero.x, this.hero.y, this.hero.width, this.hero.height)
      }
    }

    // Draw projectiles
    this.projectiles.forEach(projectile => {
      this.ctx.fillStyle = projectile.friendly ? '#00ffff' : '#ff4444'
      this.ctx.fillRect(projectile.x, projectile.y, projectile.width, projectile.height)
    })

    // Draw particles
    this.particles.forEach(particle => {
      this.ctx.fillStyle = particle.color
      this.ctx.globalAlpha = particle.life / particle.maxLife
      this.ctx.fillRect(particle.x, particle.y, particle.size, particle.size)
      this.ctx.globalAlpha = 1
    })
  }

  private drawBackground() {
    // Determine background image based on theme
    const theme = this.gameSpec.theme?.toLowerCase() || 'default'
    let bgSprite = null
    
    if (theme.includes('forest') || theme.includes('nature')) {
      bgSprite = this.sprites['bg_forest'] || this.sprites['bg_talltrees']
    } else if (theme.includes('castle') || theme.includes('medieval')) {
      bgSprite = this.sprites['bg_castle']
    } else if (theme.includes('desert') || theme.includes('egypt')) {
      bgSprite = this.sprites['bg_desert'] || this.sprites['bg_piramids']
    } else if (theme.includes('mountain') || theme.includes('hill')) {
      bgSprite = this.sprites['bg_hills'] || this.sprites['bg_peaks']
    } else {
      // Default to forest or first available
      bgSprite = this.sprites['bg_forest'] || this.sprites['bg_talltrees'] || this.sprites['bg_castle']
    }

    // Draw tiled background image if available
    if (bgSprite) {
      const bgWidth = bgSprite.width
      const bgHeight = bgSprite.height
      
      // Calculate how many tiles we need to cover the screen plus camera offset
      const tilesX = Math.ceil((this.canvas.width + this.camera.x) / bgWidth) + 2
      const tilesY = Math.ceil((this.canvas.height + this.camera.y) / bgHeight) + 2
      
      const startX = Math.floor(this.camera.x / bgWidth) * bgWidth
      const startY = Math.floor(this.camera.y / bgHeight) * bgHeight
      
      // Draw repeating background
      for (let x = 0; x < tilesX; x++) {
        for (let y = 0; y < tilesY; y++) {
          this.ctx.drawImage(
            bgSprite,
            startX + (x * bgWidth) - this.camera.x,
            startY + (y * bgHeight) - this.camera.y,
            bgWidth,
            bgHeight
          )
        }
      }
    } else {
      // Fallback to gradient if no background image loaded
      const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height)
      const baseColor = this.getThemeColor()
      
      if (baseColor === '#000033') { // Space theme
        gradient.addColorStop(0, '#001122')
        gradient.addColorStop(0.5, '#000033')
        gradient.addColorStop(1, '#000044')
      } else if (baseColor === '#003300') { // Forest theme
        gradient.addColorStop(0, '#004400')
        gradient.addColorStop(0.5, '#003300')
        gradient.addColorStop(1, '#002200')
      } else {
        gradient.addColorStop(0, baseColor)
        gradient.addColorStop(1, this.lightenColor(baseColor, 20))
      }
      
      this.ctx.fillStyle = gradient
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
    }

    // Draw background decorative elements in layers
    this.drawBackgroundElements()

    // Add subtle atmospheric effects
    this.drawAtmosphericEffects()
  }

  private drawBackgroundElements() {
    // Sort by layer (0 = farthest back, 2 = closest)
    const sortedElements = [...this.backgroundElements].sort((a, b) => a.layer - b.layer)
    
    for (const element of sortedElements) {
      const sprite = this.sprites[element.sprite]
      if (!sprite) continue

      // Check if element is visible on screen
      const screenX = element.x - this.camera.x
      const screenY = element.y - this.camera.y
      
      if (screenX + element.width < 0 || screenX > this.canvas.width ||
          screenY + element.height < 0 || screenY > this.canvas.height) {
        continue // Skip off-screen elements
      }

      // Apply layer-based transparency for depth
      this.ctx.globalAlpha = element.layer === 0 ? 0.7 : element.layer === 1 ? 0.85 : 0.95
      
      // Draw the sprite with scaling
      const scaledWidth = element.width * element.scale
      const scaledHeight = element.height * element.scale
      
      this.ctx.drawImage(
        sprite,
        screenX - (scaledWidth - element.width) / 2, // Center the scaled sprite
        screenY - (scaledHeight - element.height) / 2,
        scaledWidth,
        scaledHeight
      )
    }
    
    this.ctx.globalAlpha = 1 // Reset alpha
  }

  private drawAtmosphericEffects() {
    // Add stars for space theme
    if (this.getThemeColor() === '#000033') {
      this.ctx.fillStyle = '#ffffff'
      for (let i = 0; i < 50; i++) {
        const x = (i * 123) % this.canvas.width
        const y = (i * 456) % this.canvas.height
        const size = (Math.sin(this.gameTime * 0.01 + i) + 1) * 1.5
        this.ctx.globalAlpha = 0.3 + 0.4 * Math.sin(this.gameTime * 0.02 + i)
        this.ctx.fillRect(x, y, size, size)
      }
      this.ctx.globalAlpha = 1
    }
    
    // Add floating particles for other themes
    else {
      this.ctx.fillStyle = this.lightenColor(this.getThemeColor(), 50)
      for (let i = 0; i < 30; i++) {
        const x = ((i * 234 + this.gameTime * 0.5) % (this.canvas.width + 100)) - 50
        const y = (i * 345) % this.canvas.height
        const size = 2 + Math.sin(this.gameTime * 0.03 + i) * 1
        this.ctx.globalAlpha = 0.2 + 0.3 * Math.sin(this.gameTime * 0.01 + i)
        this.ctx.fillRect(x, y, size, size)
      }
      this.ctx.globalAlpha = 1
    }
  }

  private lightenColor(color: string, percent: number): string {
    // Simple color lightening function
    const num = parseInt(color.replace("#", ""), 16)
    const amt = Math.round(2.55 * percent)
    const R = (num >> 16) + amt
    const G = (num >> 8 & 0x00FF) + amt
    const B = (num & 0x0000FF) + amt
    return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1)
  }

  private drawUI() {
    // Game HUD
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    this.ctx.fillRect(0, 0, this.canvas.width, 80)

    this.ctx.fillStyle = '#ffffff'
    this.ctx.font = 'bold 20px Arial'
    this.ctx.textAlign = 'left'
    this.ctx.fillText(`Score: ${this.score}`, 20, 30)

    if (this.gameType === 'racing') {
      // Racing-specific UI
      const playerCar = this.raceCars.find(car => car.isPlayer)
      const lap = playerCar?.lap || 0
      const speed = Math.abs(playerCar?.speed || 0)
      
      this.ctx.fillText(`Lap: ${lap}/${this.raceState.totalLaps}`, 20, 55)
      
      this.ctx.textAlign = 'center'
      this.ctx.fillText(`Speed: ${Math.round(speed * 10)}`, this.canvas.width / 2, 30)
      
      // Position indicator
      let position = 1
      this.raceCars.forEach(car => {
        if (!car.isPlayer && car.lap > (playerCar?.lap || 0)) position++
      })
      this.ctx.fillText(`Position: ${position}/${this.raceCars.length}`, this.canvas.width / 2, 55)

      this.ctx.textAlign = 'right'
      this.ctx.font = '14px Arial'
      this.ctx.fillText('WASD: Steer & Accelerate', this.canvas.width - 20, 25)
      this.ctx.fillText('Complete 3 laps to win!', this.canvas.width - 20, 45)
      
      if (this.raceState.raceFinished) {
        this.ctx.textAlign = 'center'
        this.ctx.font = 'bold 32px Arial'
        this.ctx.fillStyle = '#00ff00'
        this.ctx.fillText('🏁 RACE FINISHED! 🏁', this.canvas.width / 2, this.canvas.height / 2)
      }
    } else {
      // Default game UI
      this.ctx.fillText(`Lives: ${this.lives}`, 20, 55)

      this.ctx.textAlign = 'center'
      this.ctx.fillText(`Level: ${this.level}`, this.canvas.width / 2, 30)
      this.ctx.fillText(`Items: ${this.collectibles.length}`, this.canvas.width / 2, 55)

      this.ctx.textAlign = 'right'
      this.ctx.font = '14px Arial'
      this.ctx.fillText('WASD: Move', this.canvas.width - 20, 25)
      this.ctx.fillText('SPACE: Shoot', this.canvas.width - 20, 45)
      this.ctx.fillText('Collect all items!', this.canvas.width - 20, 65)
    }
  }

  private getHeroType(): string {
    // Use the same logic as getAIBasedHeroSprite for consistency
    return this.getAIBasedHeroSprite()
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

  private endGame(won = false) {
    this.running = false
    
    // Show end game screen
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.9)'
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)
    
    this.ctx.fillStyle = won ? '#00ff00' : '#ff0000'
    this.ctx.font = 'bold 48px Arial'
    this.ctx.textAlign = 'center'
    this.ctx.fillText(won ? 'VICTORY!' : 'GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 80)
    
    this.ctx.fillStyle = '#ffffff'
    this.ctx.font = '24px Arial'
    this.ctx.fillText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 - 20)
    this.ctx.fillText(`Level Reached: ${this.level}`, this.canvas.width / 2, this.canvas.height / 2 + 20)
    
    this.ctx.font = '18px Arial'
    this.ctx.fillStyle = '#aaaaaa'
    this.ctx.fillText('Click to return to menu', this.canvas.width / 2, this.canvas.height / 2 + 60)
    
    // Add click listener to close
    this.canvas.addEventListener('click', () => {
      this.onGameEnd?.(this.score)
    }, { once: true })
  }
}

export default function EnhancedGameEngineComponent({ gameSpec, onGameEnd, onClose }: GameEngineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameEngineRef = useRef<EnhancedGameEngine | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!canvasRef.current) return

    console.log('Initializing Enhanced Game Engine with:', gameSpec)

    // Initialize enhanced game engine
    gameEngineRef.current = new EnhancedGameEngine(
      canvasRef.current,
      gameSpec,
      (score) => {
        console.log('Enhanced game ended with score:', score)
        onGameEnd?.(score)
      }
    )

    // Start the game
    gameEngineRef.current.start()
    setIsLoading(false)
    
    console.log('Enhanced game engine started successfully')

    return () => {
      if (gameEngineRef.current) {
        console.log('Cleaning up enhanced game engine')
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
    <div className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-50">
      <Card className="bg-gray-900 border-cyan-400 max-w-6xl w-full max-h-full overflow-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-pixel text-cyan-400">
            🎮 {gameSpec.hero.name}: {gameSpec.theme} Adventure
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
                <p className="text-cyan-400 font-pixel">Loading Enhanced Game World...</p>
              </div>
            </div>
          )}
          
          <canvas
            ref={canvasRef}
            width={1000}
            height={700}
            className={`${isLoading ? 'hidden' : ''} rounded-lg border-2 border-cyan-400 bg-black block mx-auto`}
            style={{ 
              imageRendering: 'pixelated',
              maxWidth: '100%',
              height: 'auto'
            }}
          />
          
          {!isLoading && (
            <><div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div className="bg-gray-800 p-3 rounded border border-cyan-400/30">
                              <p className="text-gray-400">Hero</p>
                              <p className="text-white font-pixel">{gameSpec.hero.name}</p>
                              <p className="text-cyan-400 text-xs">Speed: {gameSpec.hero.speed} | Health: {gameSpec.hero.health}</p>
                          </div>
                          <div className="bg-gray-800 p-3 rounded border border-red-400/30">
                              <p className="text-gray-400">Enemies</p>
                              <p className="text-white font-pixel">{gameSpec.enemy?.name || 'Various Types'}</p>
                              <p className="text-red-400 text-xs">Count: {gameSpec.difficulty.enemyCount} | AI Powered</p>
                          </div>
                          <div className="bg-gray-800 p-3 rounded border border-yellow-400/30">
                              <p className="text-gray-400">Collectibles</p>
                              <p className="text-white font-pixel">{gameSpec.collectible.name}</p>
                              <p className="text-yellow-400 text-xs">Points: {gameSpec.collectible.points} | Animated</p>
                          </div>
                          <div className="bg-gray-800 p-3 rounded border border-green-400/30">
                              <p className="text-gray-400">World</p>
                              <p className="text-white font-pixel">Level {gameSpec.difficulty.level}</p>
                              <p className="text-green-400 text-xs">Camera Follow | Particle Effects</p>
                          </div>
                      </div><div className="mt-4 p-4 bg-gray-800 rounded border border-purple-400/30">
                              <h3 className="text-purple-400 font-pixel mb-2">🎮 Enhanced Features</h3>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                                  <span className="text-green-400">✓ Sprite Graphics</span>
                                  <span className="text-green-400">✓ Camera Following</span>
                                  <span className="text-green-400">✓ Particle Effects</span>
                                  <span className="text-green-400">✓ AI Enemies</span>
                                  <span className="text-green-400">✓ Shooting System</span>
                                  <span className="text-green-400">✓ Power-ups</span>
                                  <span className="text-green-400">✓ Multiple Levels</span>
                                  <span className="text-green-400">✓ Lives System</span>
                              </div>
                          </div></>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
