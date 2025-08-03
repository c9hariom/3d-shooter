import React, { useRef, useEffect, useState } from 'react';
import { GameUI } from './components/GameUI';
import { useGame } from './hooks/useGame';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { player, allPlayers, fps, gameMessages, shoot, reload } = useGame(canvasRef, setIsLoading, setError);

  useEffect(() => {
    // Prevent context menu on right click
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    document.addEventListener('contextmenu', handleContextMenu);
    
    // Handle canvas resize
    const handleResize = () => {
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial resize
    
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  if (error) {
    return (
      <div className="w-full h-screen bg-black flex items-center justify-center text-white">
        <div className="text-center">
          <div className="text-2xl font-bold mb-4 text-red-400">Error Loading Game</div>
          <div className="text-lg mb-4">{error}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded"
          >
            Reload Game
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen overflow-hidden bg-black relative">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ cursor: 'none' }}
      />
      
      <GameUI
        player={player}
        allPlayers={[...allPlayers, ...(player ? [player] : [])]}
        fps={fps}
        onShoot={shoot}
        onReload={reload}
        gameMessages={gameMessages}
      />

      {/* Loading screen */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center text-white z-50">
          <div className="text-center">
            <div className="text-2xl font-bold mb-4">Loading Island Battle...</div>
            <div className="animate-spin w-8 h-8 border-4 border-white border-t-transparent rounded-full mx-auto"></div>
            <div className="mt-4 text-sm text-gray-300">Click anywhere to start</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;