import React, { useEffect, useState } from 'react';
import { Player } from '../types/Game';

interface GameUIProps {
  player: Player | null;
  allPlayers: Player[];
  fps: number;
  onShoot: () => void;
  onReload: () => void;
  gameMessages: string[];
}

export const GameUI: React.FC<GameUIProps> = ({
  player,
  allPlayers,
  fps,
  onShoot,
  onReload,
  gameMessages
}) => {
  const [minimapSize, setMinimapSize] = useState(200);
  const [minimapPosition, setMinimapPosition] = useState({ x: 20, y: 20 });
  const [scanAngle, setScanAngle] = useState(0);

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        event.preventDefault();
        onShoot();
      }
      if (event.code === 'KeyR') {
        event.preventDefault();
        onReload();
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [onShoot, onReload]);

  // Radar scanning animation
  useEffect(() => {
    const interval = setInterval(() => {
      setScanAngle(prev => (prev + 2) % 360);
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const sortedPlayers = [...allPlayers].sort((a, b) => b.kills - a.kills);

  // Calculate player positions on radar
  const getPlayerRadarPosition = (playerPos: { x: number; z: number }, playerId: string) => {
    if (!player) return { x: 0, y: 0 };
    
    const dx = playerPos.x - player.position.x;
    const dz = playerPos.z - player.position.z;
    const distance = Math.sqrt(dx * dx + dz * dz);
    const angle = Math.atan2(dz, dx);
    
    // Scale distance to fit radar (max 250 units = radar radius)
    const scaledDistance = Math.min(distance / 250, 1);
    const radarRadius = minimapSize / 2 - 10;
    
    const x = Math.cos(angle) * scaledDistance * radarRadius;
    const y = Math.sin(angle) * scaledDistance * radarRadius;
    
    return { x, y, distance };
  };

  return (
    <>
      {/* Top Left - Player Info */}
      <div className="fixed top-4 left-4 bg-black bg-opacity-50 text-white p-3 rounded-lg font-mono text-sm">
        <div>FPS: {fps}</div>
        <div>Player: {player?.name || 'Unknown'}</div>
        <div>Health: {player?.health || 0}/100</div>
        <div>Bullets: {player?.bullets || 0}/20</div>
        <div>Kills: {player?.kills || 0}</div>
        {player?.isReloading && <div className="text-yellow-400">RELOADING...</div>}
      </div>

      {/* Top Right - Radar Minimap */}
      <div 
        className="fixed bg-black bg-opacity-70 border-2 border-green-400 rounded-full"
        style={{
          top: `${minimapPosition.y}px`,
          right: `${minimapPosition.x}px`,
          width: `${minimapSize}px`,
          height: `${minimapSize}px`
        }}
      >
        <div className="relative w-full h-full">
          {/* Radar background with concentric circles */}
          <svg className="absolute inset-0 w-full h-full" viewBox={`0 0 ${minimapSize} ${minimapSize}`}>
            {/* Radar background */}
            <circle 
              cx={minimapSize/2} 
              cy={minimapSize/2} 
              r={minimapSize/2 - 2} 
              fill="rgba(0, 20, 0, 0.8)" 
              stroke="rgba(0, 255, 0, 0.3)" 
              strokeWidth="1"
            />
            
            {/* Concentric circles */}
            {[1, 2, 3].map(i => (
              <circle 
                key={i}
                cx={minimapSize/2} 
                cy={minimapSize/2} 
                r={(minimapSize/2 - 2) * i / 3} 
                fill="none" 
                stroke="rgba(0, 255, 0, 0.2)" 
                strokeWidth="0.5"
              />
            ))}
            
            {/* Cross lines */}
            <line 
              x1={minimapSize/2} y1="2" x2={minimapSize/2} y2={minimapSize-2} 
              stroke="rgba(0, 255, 0, 0.3)" strokeWidth="0.5"
            />
            <line 
              x1="2" y1={minimapSize/2} x2={minimapSize-2} y2={minimapSize/2} 
              stroke="rgba(0, 255, 0, 0.3)" strokeWidth="0.5"
            />
            
            {/* Scanning line */}
            <line 
              x1={minimapSize/2} 
              y1={minimapSize/2} 
              x2={minimapSize/2 + Math.cos((scanAngle - 90) * Math.PI / 180) * (minimapSize/2 - 2)} 
              y2={minimapSize/2 + Math.sin((scanAngle - 90) * Math.PI / 180) * (minimapSize/2 - 2)} 
              stroke="rgba(0, 255, 0, 0.8)" 
              strokeWidth="2"
              strokeLinecap="round"
            />
            
            {/* Scanning sweep gradient */}
            <defs>
              <radialGradient id="scanGradient">
                <stop offset="0%" stopColor="rgba(0, 255, 0, 0.1)" />
                <stop offset="100%" stopColor="rgba(0, 255, 0, 0)" />
              </radialGradient>
            </defs>
            <path 
              d={`M ${minimapSize/2} ${minimapSize/2} L ${minimapSize/2 + Math.cos((scanAngle - 90) * Math.PI / 180) * (minimapSize/2 - 2)} ${minimapSize/2 + Math.sin((scanAngle - 90) * Math.PI / 180) * (minimapSize/2 - 2)} A ${minimapSize/2 - 2} ${minimapSize/2 - 2} 0 0 1 ${minimapSize/2 + Math.cos((scanAngle - 90 - 45) * Math.PI / 180) * (minimapSize/2 - 2)} ${minimapSize/2 + Math.sin((scanAngle - 90 - 45) * Math.PI / 180) * (minimapSize/2 - 2)} Z`}
              fill="url(#scanGradient)"
            />
          </svg>
          
          {/* Player dots on radar */}
          {allPlayers.map(p => {
            const radarPos = getPlayerRadarPosition(p.position, p.id);
            const isCurrentPlayer = p.id === player?.id;
            const isInRange = radarPos.distance <= 250;
            
            if (!isInRange) return null;
            
            return (
              <div
                key={p.id}
                className={`absolute w-3 h-3 rounded-full border-2 border-white shadow-lg ${
                  isCurrentPlayer ? 'bg-blue-400' : 'bg-red-500'
                } ${isCurrentPlayer ? 'animate-pulse' : 'animate-ping'}`}
                style={{
                  left: `${minimapSize/2 + radarPos.x - 6}px`,
                  top: `${minimapSize/2 + radarPos.y - 6}px`,
                  animationDelay: `${Math.random() * 2}s`
                }}
              />
            );
          })}
          
          {/* Center dot (current player) */}
          <div className="absolute w-2 h-2 bg-green-400 rounded-full border border-white"
               style={{
                 left: `${minimapSize/2 - 4}px`,
                 top: `${minimapSize/2 - 4}px`
               }}
          />
        </div>
        
        {/* Radar controls */}
        <div className="absolute -bottom-8 right-0 flex gap-1">
          <button
            onClick={() => setMinimapSize(Math.max(150, minimapSize - 25))}
            className="bg-gray-600 text-white px-2 py-1 rounded text-xs hover:bg-gray-500"
          >
            -
          </button>
          <button
            onClick={() => setMinimapSize(Math.min(300, minimapSize + 25))}
            className="bg-gray-600 text-white px-2 py-1 rounded text-xs hover:bg-gray-500"
          >
            +
          </button>
        </div>
      </div>

      {/* Top Center - Leaderboard */}
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white p-3 rounded-lg">
        <h3 className="text-center font-bold mb-2">Leaderboard</h3>
        {sortedPlayers.slice(0, 5).map((p, index) => (
          <div key={p.id} className="flex justify-between items-center gap-4 text-sm">
            <span className="text-yellow-400">#{index + 1}</span>
            <span>{p.name}</span>
            <span className="text-green-400">{p.kills} kills</span>
          </div>
        ))}
      </div>

      {/* Bottom Left - Game Console */}
      <div className="fixed bottom-4 left-4 bg-black bg-opacity-70 text-white p-3 rounded-lg w-96 h-32 overflow-y-auto font-mono text-sm">
        <div className="space-y-1">
          {gameMessages.slice(-10).map((message, index) => (
            <div key={index} className="text-green-400">
              {message}
            </div>
          ))}
        </div>
      </div>

      {/* Center - Crosshair */}
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div className="w-4 h-4 border-2 border-white rounded-full bg-transparent opacity-80"></div>
        <div className="absolute top-1/2 left-1/2 w-0.5 h-4 bg-white transform -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute top-1/2 left-1/2 w-4 h-0.5 bg-white transform -translate-x-1/2 -translate-y-1/2"></div>
      </div>

      {/* Bottom Right - Controls */}
      <div className="fixed bottom-4 right-4 bg-black bg-opacity-50 text-white p-3 rounded-lg text-sm">
        <div className="space-y-1">
          <div>WASD - Move</div>
          <div>Mouse - Look</div>
          <div>SPACE - Shoot</div>
          <div>R - Reload</div>
          <div>Click to lock mouse</div>
        </div>
      </div>
    </>
  );
};