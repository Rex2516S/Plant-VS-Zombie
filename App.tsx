import React, { useState } from 'react';
import { useGameEngine } from './hooks/useGameEngine';
import Grid from './components/Grid';
import HUD from './components/HUD';
import { PlantType } from './types';

const App: React.FC = () => {
  const { gameState, addPlant, collectSun, resetGame, togglePause } = useGameEngine();
  const [selectedPlant, setSelectedPlant] = useState<PlantType | null>(null);

  const handleCellClick = (row: number, col: number) => {
    if (selectedPlant) {
      addPlant(selectedPlant, row, col);
      // Optional: Deselect plant after placement for mobile friendly, or keep for quick placement
      // setSelectedPlant(null); 
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 font-sans selection:bg-green-300">
      <HUD 
        sunAmount={gameState.sunAmount}
        selectedPlant={selectedPlant}
        onSelectPlant={setSelectedPlant}
        resetGame={resetGame}
        togglePause={togglePause}
        isPaused={gameState.isPaused}
        wave={gameState.wave}
      />

      <main className="container mx-auto px-2 relative">
        <Grid 
          gameState={gameState} 
          onCellClick={handleCellClick}
          onSunClick={collectSun}
        />
        
        {/* Status Footer */}
        <div className="text-center mt-4 text-white/50 text-sm font-mono">
           Wave: <span className="text-white">{gameState.wave}</span> | 
           Score: <span className="text-white">{gameState.score}</span> |
           Zombies Alive: <span className="text-red-400">{gameState.zombies.length}</span>
        </div>

        {gameState.isGameOver && (
             <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[101]">
                <button 
                    onClick={resetGame}
                    className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white font-black text-xl rounded-xl shadow-lg border-b-4 border-green-700 active:border-b-0 active:translate-y-1 transition-all"
                >
                    TRY AGAIN
                </button>
             </div>
        )}

        {gameState.isPaused && !gameState.isGameOver && (
             <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[60]">
                 <div className="bg-black/50 px-8 py-4 rounded-xl backdrop-blur-sm">
                    <h2 className="text-4xl font-bold text-white tracking-widest">PAUSED</h2>
                 </div>
             </div>
        )}
      </main>
      
      <style>{`
        @keyframes walk {
            0% { transform: rotate(-2deg) translateY(0); }
            50% { transform: rotate(2deg) translateY(-2px); }
            100% { transform: rotate(-2deg) translateY(0); }
        }
        .animate-walk {
            animation: walk 1s infinite ease-in-out;
            display: inline-block;
        }
        .animate-bounce-slight {
            animation: bounce-slight 2s infinite;
        }
        @keyframes bounce-slight {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-3%); }
        }
      `}</style>
    </div>
  );
};

export default App;