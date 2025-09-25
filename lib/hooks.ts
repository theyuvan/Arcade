import { useState, useEffect, useCallback } from 'react';
import { dreamArcadeAPI, GameResponse, HealthResponse, LOADING_MESSAGES } from '@/lib/api';

// Hook for game generation
export const useGameGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedGames, setGeneratedGames] = useState<GameResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('');

  const generateGame = useCallback(async (prompt: string) => {
    if (!prompt.trim()) {
      setError('Please enter a game description');
      return;
    }

    setIsGenerating(true);
    setError(null);
    
    // Cycle through loading messages
    let messageIndex = 0;
    const messageInterval = setInterval(() => {
      setLoadingMessage(LOADING_MESSAGES[messageIndex]);
      messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
    }, 1500);

    try {
      const gameData = await dreamArcadeAPI.generateGame(prompt);
      setGeneratedGames(prev => [gameData, ...prev]);
      clearInterval(messageInterval);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate game');
      clearInterval(messageInterval);
    } finally {
      setIsGenerating(false);
      setLoadingMessage('');
    }
  }, []);

  return {
    isGenerating,
    generatedGames,
    error,
    loadingMessage,
    generateGame,
    setError
  };
};

// Hook for system health monitoring
export const useSystemHealth = () => {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      const healthData = await dreamArcadeAPI.checkHealth();
      setHealth(healthData);
      setLastChecked(new Date());
    } catch (error) {
      console.error('Health check failed:', error);
      setHealth(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    // Check health every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, [checkHealth]);

  return {
    health,
    isLoading,
    lastChecked,
    checkHealth
  };
};

// Hook for blockchain integration
export const useBlockchain = () => {
  const [contractAddress, setContractAddress] = useState<string>('');
  const [network, setNetwork] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const getBlockchainInfo = async () => {
      try {
        const health = await dreamArcadeAPI.checkHealth();
        // For now, use hardcoded blockchain info since backend doesn't return it in health
        const contractAddress = '0xAa2930514235430b0442e230c840B3d9Fac013D6';
        const network = 'sepolia';
        
        if (contractAddress) {
          setContractAddress(contractAddress);
          setNetwork(network);
          setIsConnected(true);
        }
      } catch (error) {
        console.error('Failed to get blockchain info:', error);
        setIsConnected(false);
      }
    };

    getBlockchainInfo();
  }, []);

  const getEtherscanUrl = () => {
    if (!contractAddress) return '';
    return `https://sepolia.etherscan.io/address/${contractAddress}`;
  };

  return {
    contractAddress,
    network,
    isConnected,
    getEtherscanUrl
  };
};

// Hook for asset management
export const useAssets = () => {
  const [categories, setCategories] = useState<string[]>([]);
  const [totalAssets, setTotalAssets] = useState(0);

  useEffect(() => {
    const getAssetInfo = async () => {
      try {
        const health = await dreamArcadeAPI.checkHealth();
        if (health && health.assets) {
          setCategories(health.assets.categories || []);
          setTotalAssets(health.assets.total || 0);
        }
      } catch (error) {
        console.error('Failed to get asset info:', error);
      }
    };

    getAssetInfo();
  }, []);

  const getAssetUrl = useCallback((category: string, filename: string) => {
    return dreamArcadeAPI.getAssetUrl(category, filename);
  }, []);

  return {
    categories,
    totalAssets,
    getAssetUrl
  };
};

// Hook for local storage persistence
export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue] as const;
};
