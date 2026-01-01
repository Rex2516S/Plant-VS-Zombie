import React from 'react';
import { GameState, EntityType, PlantType, ZombieType } from '../types';
import { GRID_ROWS, GRID_COLS, PLANT_STATS, ZOMBIE_STATS } from '../constants';
import { Zap, Sun, Snowflake } from 'lucide-react';

interface GridProps {
  gameState: GameState;
  onCellClick: (row: number, col: number) => void;
  onSunClick: (id: string) => void;
}

const Grid: React.FC<GridProps> = ({ gameState, onCellClick, onSunClick }) => {
  const { plants, zombies, projectiles, suns } = gameState;

  return (
    <div 
      className="relative mx-auto mt-4 overflow-hidden border-4 border-amber-900 rounded-lg shadow-2xl bg-green-800"
      style={{ 
        width: 'min(95vw, 1000px)', 
        aspectRatio: `${GRID_COLS}/${GRID_ROWS}`,
      }}
    >
      {/* Grid Cells */}
      <div 
        className="absolute inset-0 grid" 
        style={{ gridTemplateRows: `repeat(${GRID_ROWS}, 1fr)`, gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)` }}
      >
        {Array.from({ length: GRID_ROWS }).map((_, row) => 
          Array.from({ length: GRID_COLS }).map((_, col) => (
            <div 
              key={`${row}-${col}`}
              onClick={() => onCellClick(row, col)}
              className={`
                border-black/10 border-[0.5px] cursor-pointer hover:bg-white/10 transition-colors
                ${(row + col) % 2 === 0 ? 'bg-green-600' : 'bg-green-700'}
              `}
            />
          ))
        )}
      </div>

      {/* Plants */}
      {plants.map(plant => (
        <div
          key={plant.id}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all"
          style={{
            top: `${(plant.position.row + 0.5) * (100 / GRID_ROWS)}%`,
            left: `${(plant.position.col + 0.5) * (100 / GRID_COLS)}%`,
            width: `${80 / GRID_COLS}vw`,
            height: `${80 / GRID_ROWS}vh`,
            maxWidth: '80px',
            maxHeight: '80px',
            zIndex: 10 + plant.position.row
          }}
        >
          <div className="relative w-full h-full flex items-center justify-center text-4xl lg:text-5xl animate-bounce-slight">
            {PLANT_STATS[plant.plantType].icon}
            
            {/* Visual Flair for Repeater (Two leaves/Heads) */}
            {plant.plantType === PlantType.REPEATER && (
                <div className="absolute top-0 right-0 text-xl transform translate-x-1 -translate-y-1 opacity-80">
                    🌿
                </div>
            )}

            {/* Visual Flair for Tall-nut */}
            {plant.plantType === PlantType.TALLNUT && (
                <div className="absolute -top-3 w-full text-center text-xs font-bold text-stone-300 drop-shadow-md">
                    MAX
                </div>
            )}

            {/* Health Bar */}
            <div className="absolute -bottom-2 w-full h-1 bg-red-900 rounded-full overflow-hidden">
                <div 
                    className="h-full bg-green-500" 
                    style={{ width: `${(plant.health / plant.maxHealth) * 100}%` }}
                />
            </div>
          </div>
        </div>
      ))}

      {/* Zombies */}
      {zombies.map(zombie => {
        const isCone = zombie.zombieType === ZombieType.CONEHEAD;
        const isBucket = zombie.zombieType === ZombieType.BUCKETHEAD;
        const isFootball = zombie.zombieType === ZombieType.FOOTBALL;

        return (
          <div
            key={zombie.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-linear"
            style={{
              top: `${(zombie.position.row + 0.35) * (100 / GRID_ROWS)}%`,
              left: `${zombie.position.x}%`,
              width: `${100 / GRID_COLS}vw`,
              maxWidth: '90px',
              zIndex: 20 + zombie.position.row
            }}
          >
            <div className={`relative flex flex-col items-center ${zombie.frozen ? 'brightness-75 hue-rotate-180' : ''}`}>
               {/* Animated Wrapper for Head + Hat */}
               <div className={`relative ${zombie.isEating ? 'animate-pulse' : 'animate-walk'}`}>
                   
                   {/* Accessories */}
                   {isCone && (
                       <div className="absolute -top-[1.2rem] left-1/2 -translate-x-1/2 z-10 pointer-events-none drop-shadow-[0_2px_1px_rgba(0,0,0,0.5)]">
                            <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[20px] border-b-orange-500" />
                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-3 h-1.5 bg-white/40" />
                       </div>
                   )}
                   
                   {isBucket && (
                       <div className="absolute -top-[1.4rem] left-1/2 -translate-x-1/2 z-10 pointer-events-none drop-shadow-md">
                           <div className="w-8 h-7 bg-gradient-to-b from-gray-300 via-gray-400 to-gray-500 rounded-sm border border-gray-600 flex items-center justify-center relative">
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-9 h-4 border-4 border-gray-400 rounded-t-full border-b-0" />
                           </div>
                       </div>
                   )}

                   {isFootball && (
                       <div className="absolute -top-[1.2rem] left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                           {/* Helmet */}
                           <div className="w-10 h-8 bg-red-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                                <div className="w-8 h-1 bg-white absolute top-3"></div>
                                <div className="w-1 h-6 bg-white absolute"></div>
                           </div>
                       </div>
                   )}

                   {/* Zombie Icon */}
                   <span className={`text-5xl lg:text-6xl block drop-shadow-sm`}>
                     {ZOMBIE_STATS[zombie.zombieType].icon}
                   </span>
                   
                   {/* Football Uniform (Simplified as an overlay badge/shirt) */}
                   {isFootball && (
                       <div className="absolute top-10 left-1/2 -translate-x-1/2 w-10 h-6 bg-red-700 rounded-b-xl -z-10"></div>
                   )}

               </div>

               {/* Health Bar */}
               <div className="w-12 h-1.5 bg-gray-800 border border-black mt-1">
                  <div 
                      className={`h-full ${isFootball ? 'bg-purple-600' : isCone ? 'bg-orange-500' : isBucket ? 'bg-gray-400' : 'bg-red-600'}`} 
                      style={{ width: `${(zombie.health / zombie.maxHealth) * 100}%` }}
                  />
               </div>
            </div>
          </div>
        );
      })}

      {/* Projectiles */}
      {projectiles.map(proj => (
        <div
          key={proj.id}
          className="absolute w-4 h-4 rounded-full shadow-sm z-30 flex items-center justify-center"
          style={{
            top: `${(proj.position.row + 0.45) * (100 / GRID_ROWS)}%`,
            left: `${proj.position.x}%`,
            backgroundColor: proj.isFrozen ? '#60A5FA' : '#4ADE80' 
          }}
        >
            {proj.isFrozen && <div className="w-2 h-2 bg-white rounded-full opacity-50" />}
        </div>
      ))}

      {/* Sun Resources */}
      {suns.map(sun => (
        <button
          key={sun.id}
          onClick={(e) => { e.stopPropagation(); onSunClick(sun.id); }}
          className="absolute z-50 hover:scale-110 active:scale-95 transition-transform animate-spin-slow cursor-pointer"
          style={{
            top: `${sun.position.row === -1 ? sun.groundY : (sun.position.row * 20 + 2)}%`, 
            left: `${sun.position.x}%`,
            transition: 'top 5s linear'
          }}
        >
            <div className="relative">
                <Sun className="text-yellow-400 fill-yellow-400 drop-shadow-lg w-10 h-10 lg:w-14 lg:h-14" />
                <div className="absolute inset-0 bg-yellow-200 rounded-full opacity-30 animate-ping"></div>
            </div>
        </button>
      ))}

      {/* Game Over Overlay */}
      {gameState.isGameOver && (
        <div className="absolute inset-0 bg-black/80 z-[100] flex flex-col items-center justify-center text-white">
          <h1 className="text-6xl font-extrabold text-green-500 mb-4 font-mono">GAME OVER</h1>
          <div className="text-2xl mb-8">
            <p>The Zombies ate your brains!</p>
            <p className="mt-2 text-gray-400 text-lg">Score: {gameState.score} | Wave: {gameState.wave}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Grid;