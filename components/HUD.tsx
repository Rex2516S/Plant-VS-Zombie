import React from 'react';
import { PlantType } from '../types';
import { PLANT_STATS, PLANT_UNLOCK_WAVES } from '../constants';
import { Sun, Lock } from 'lucide-react';

interface HUDProps {
  sunAmount: number;
  selectedPlant: PlantType | null;
  onSelectPlant: (plant: PlantType) => void;
  resetGame: () => void;
  togglePause: () => void;
  isPaused: boolean;
  wave: number;
}

const HUD: React.FC<HUDProps> = ({ 
  sunAmount, selectedPlant, onSelectPlant, resetGame, togglePause, isPaused, wave
}) => {
  return (
    <div className="w-full max-w-[1000px] mx-auto bg-amber-100 border-b-4 border-amber-900 p-2 flex items-center justify-between shadow-lg sticky top-0 z-50">
      
      {/* Sun Counter */}
      <div className="flex items-center bg-amber-900/10 px-4 py-2 rounded-lg border-2 border-amber-800 mr-4">
        <Sun className="text-yellow-500 fill-yellow-500 w-8 h-8 mr-2 animate-pulse" />
        <span className="text-2xl font-bold text-amber-900 font-mono">{sunAmount}</span>
      </div>

      {/* Plant Selector */}
      <div className="flex-1 flex gap-2 overflow-x-auto pb-1 scrollbar-hide justify-center">
        {Object.values(PlantType).map((type) => {
          const stats = PLANT_STATS[type];
          const unlockWave = PLANT_UNLOCK_WAVES[type];
          const isUnlocked = wave >= unlockWave;
          const canAfford = sunAmount >= stats.cost;
          const isSelected = selectedPlant === type;

          if (!isUnlocked) {
             // Optional: Show locked slot or hide. Hiding for now to save space, or show Locked icon
             return null; 
          }

          return (
            <button
              key={type}
              onClick={() => onSelectPlant(type)}
              disabled={!canAfford}
              className={`
                relative group flex flex-col items-center p-2 rounded-lg border-2 transition-all min-w-[70px]
                ${isSelected ? 'border-blue-500 bg-blue-100 scale-105' : 'border-amber-700 bg-amber-50'}
                ${!canAfford ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:bg-white cursor-pointer'}
              `}
            >
              <span className="text-2xl mb-1">{stats.icon}</span>
              <span className="text-xs font-bold text-amber-900">{stats.cost}</span>
              
              {/* Tooltip */}
              <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-48 bg-black/90 text-white text-xs p-2 rounded hidden group-hover:block z-[100] pointer-events-none">
                <p className="font-bold text-green-400 mb-1">{type}</p>
                <p>{stats.description}</p>
                <p className="mt-1 text-gray-400">Dmg: {stats.damage} | HP: {stats.health}</p>
              </div>
            </button>
          );
        })}
        
        {/* Next Unlock Preview (Optional visual cue) */}
        <div className="flex flex-col items-center justify-center opacity-50 px-2 border-2 border-dashed border-amber-900/30 rounded-lg">
             <span className="text-xs font-mono text-amber-900/50">WAVE {wave}</span>
        </div>
      </div>

      {/* Menu Controls */}
      <div className="flex flex-col gap-1 ml-4">
        <button 
            onClick={togglePause}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded shadow border-b-2 border-blue-800 active:border-b-0 active:translate-y-[2px]"
        >
            {isPaused ? "RESUME" : "PAUSE"}
        </button>
        <button 
            onClick={resetGame}
            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded shadow border-b-2 border-red-800 active:border-b-0 active:translate-y-[2px]"
        >
            RESTART
        </button>
      </div>
    </div>
  );
};

export default HUD;