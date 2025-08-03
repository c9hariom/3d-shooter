import { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../game/GameEngine';
import { Player } from '../types/Game';

export const useGame = (
  canvasRef: React.RefObject<HTMLCanvasElement>,
  setIsLoading: (loading: boolean) => void,
  setError: (error: string | null) => void
) => {
  const gameEngineRef = useRef<GameEngine | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [allPlayers, setAllPlayers] = useState<Player[]>([]);
  const [fps, setFps] = useState(60);
  const [gameMessages, setGameMessages] = useState<string[]>([
    'Welcome to Island Battle!',
    'Click to lock mouse cursor',
    'Use WASD to move, SPACE to shoot, R to reload'
  ]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const initializeGame = async () => {
      try {
        const playerId = `player_${Math.random().toString(36).substr(2, 9)}`;
        const playerName = `Player_${Math.floor(Math.random() * 1000)}`;
        
        const gameEngine = new GameEngine(canvasRef.current!, playerId, playerName);
        gameEngineRef.current = gameEngine;

        // Get main player from game engine
        const mainPlayer = gameEngine.getGameState().players.get(playerId);
        setPlayer(mainPlayer || null);

        // Setup event handlers
        gameEngine.onPlayerJoined = (newPlayer: Player) => {
          setAllPlayers(prev => [...prev, newPlayer]);
          setGameMessages(prev => [...prev, `${newPlayer.name} joined the game`]);
        };

        gameEngine.onPlayerLeft = (playerId: string) => {
          setAllPlayers(prev => prev.filter(p => p.id !== playerId));
          const playerName = prev.find(p => p.id === playerId)?.name || 'Unknown';
          setGameMessages(prev => [...prev, `${playerName} left the game`]);
        };

        gameEngine.onPlayerKilled = (killerId: string, victimId: string) => {
          setAllPlayers(prev => {
            const killer = prev.find(p => p.id === killerId);
            const victim = prev.find(p => p.id === victimId);
          
            if (killer && victim) {
              setGameMessages(prevMsg => [...prevMsg, `${killer.name} killed ${victim.name}`]);
            }
            return prev;
          });
        };

        // FPS counter
        let frameCount = 0;
        const fpsInterval = setInterval(() => {
          setFps(frameCount);
          frameCount = 0;
        }, 1000);

        const incrementFps = () => {
          frameCount++;
          requestAnimationFrame(incrementFps);
        };
        incrementFps();

        // Start game after a short delay to ensure everything is loaded
        setTimeout(() => {
          gameEngine.start();
          setIsLoading(false);
        }, 100);

        return () => {
          gameEngine.stop();
          clearInterval(fpsInterval);
        };
      } catch (error) {
        console.error('Failed to initialize game:', error);
        setError('Failed to initialize game. Please refresh the page.');
        setIsLoading(false);
      }
    };

    // Handle user interaction to start audio context
    const handleUserInteraction = () => {
      initializeGame();
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
    };

    document.addEventListener('click', handleUserInteraction);
    document.addEventListener('keydown', handleUserInteraction);

    return () => {
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
    };
  }, [canvasRef, setIsLoading, setError]);

  const shoot = () => {
    if (gameEngineRef.current && player) {
      const success = gameEngineRef.current.shoot();
      if (success) {
        setPlayer(prev => prev ? { ...prev, bullets: prev.bullets - 1 } : null);
      }
    }
  };

  const reload = () => {
    if (gameEngineRef.current && player && !player.isReloading) {
      const success = gameEngineRef.current.reload();
      if (success) {
        setPlayer(prev => prev ? { ...prev, isReloading: true } : null);
        setGameMessages(prev => [...prev, 'Reloading...']);
        
        setTimeout(() => {
          setPlayer(prev => prev ? { ...prev, bullets: 20, isReloading: false } : null);
          setGameMessages(prev => [...prev, 'Reload complete!']);
        }, 2000);
      }
    }
  };

  return {
    player,
    allPlayers,
    fps,
    gameMessages,
    shoot,
    reload
  };
};