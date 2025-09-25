// DreamArcade API Integration
const API_BASE_URL = 'http://localhost:3005';

export interface GameSpec {
  hero: {
    name: string;
    sprite: string;
    category: string;
  };
  enemy: {
    name: string;
    sprite: string;
    category: string;
  };
  collectible: {
    name: string;
    sprite: string;
    category: string;
  };
  background: {
    name: string;
    sprite: string;
    category: string;
  };
  theme: string;
}

export interface GameResponse {
  success: boolean;
  gameSpec: GameSpec;
  gameHash: string;
  metadata: {
    aiProvider: string;
    assetsFound: number;
    totalAssets: number;
    generationTime: string;
  };
}

export interface HealthResponse {
  status: string;
  services: {
    aiService: string;
    assetMapper: string;
    blockchain: string;
  };
  assets: {
    total: number;
    categories: string[];
  };
  blockchain: {
    contractAddress: string;
    network: string;
  };
}

class DreamArcadeAPI {
  private readonly baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async generateGame(prompt: string, enableBlockchain: boolean = true): Promise<GameResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/game/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, enableBlockchain }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Game generation failed:', error);
      throw error;
    }
  }

  async checkHealth(): Promise<HealthResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/health`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  }

  getAssetUrl(category: string, filename: string): string {
    return `${this.baseUrl}/assets/${category}/${filename}`;
  }
}

export const dreamArcadeAPI = new DreamArcadeAPI();

// Utility functions
export const formatGameTitle = (theme: string, heroName: string): string => {
  if (heroName && theme) {
    return `${heroName}: ${theme}`;
  }
  return theme || 'Untitled Game';
};

export const calculateDifficulty = (assetsFound: number): string => {
  if (assetsFound >= 4) return 'Hard';
  if (assetsFound >= 3) return 'Medium';
  return 'Easy';
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'Ready to Play': return 'text-green-400';
    case 'Generating...': return 'text-yellow-400';
    case 'Error': return 'text-red-400';
    default: return 'text-gray-400';
  }
};

// Suggested prompts for better UX
export const SUGGESTED_PROMPTS = [
  "robot pirate sailing through cyber ocean",
  "epic space battle with aliens",
  "magical forest adventure with dragons",
  "cyberpunk ninja in neon city",
  "underwater treasure hunting game",
  "medieval castle defense battle",
  "racing through futuristic city",
  "exploring mysterious ancient ruins"
];

// Loading messages for game generation
export const LOADING_MESSAGES = [
  "🤖 AI is crafting your dream...",
  "🎨 Mapping perfect assets...",
  "⚡ Generating game world...",
  "🎮 Almost ready to play!",
  "🚀 Finalizing your adventure..."
];
