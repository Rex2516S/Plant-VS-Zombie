import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  GameState, Plant, Zombie, Projectile, SunResource, 
  EntityType, PlantType, ZombieType, Position 
} from '../types';
import { 
  TICK_RATE, GRID_ROWS, GRID_COLS, PLANT_STATS, 
  ZOMBIE_STATS, PROJECTILE_SPEED, INITIAL_SUN, SUN_VALUE, NATURAL_SUN_RATE 
} from '../constants';

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

const INITIAL_STATE: GameState = {
  plants: [],
  zombies: [],
  projectiles: [],
  suns: [],
  sunAmount: INITIAL_SUN,
  score: 0,
  wave: 1,
  isGameOver: false,
  isPaused: false,
  timeSinceLastSpawn: 0,
  spawnRate: 5000,
};

export const useGameEngine = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const lastTickRef = useRef<number>(Date.now());
  const sunTimerRef = useRef<number>(0);

  const spawnZombie = useCallback((currentZombies: Zombie[], wave: number): Zombie => {
    const row = Math.floor(Math.random() * GRID_ROWS);
    
    // Determine type based on wave difficulty
    let type = ZombieType.NORMAL;
    const rand = Math.random();

    // Wave Progression Logic
    if (wave >= 3) {
      if (rand > 0.6) type = ZombieType.CONEHEAD;
    }
    if (wave >= 5) {
      if (rand > 0.75) type = ZombieType.BUCKETHEAD;
    }
    if (wave >= 8) {
      if (rand > 0.85) type = ZombieType.FOOTBALL;
    }

    const stats = ZOMBIE_STATS[type];
    
    return {
      id: generateId(),
      type: EntityType.ZOMBIE,
      zombieType: type,
      health: stats.health,
      maxHealth: stats.health,
      damage: stats.damage,
      isEating: false,
      frozen: false,
      speed: stats.speed,
      position: { row, col: 9, x: 100 } // Starts off-screen right (100%)
    };
  }, []);

  const spawnNaturalSun = useCallback((): SunResource => {
    const endRow = Math.floor(Math.random() * (GRID_ROWS - 2)) + 2; // Falls to random height
    return {
      id: generateId(),
      type: EntityType.SUN,
      value: SUN_VALUE,
      groundY: endRow * 20 + 5, // Approx percentage
      createdAt: Date.now(),
      position: { 
        row: -1, 
        col: Math.floor(Math.random() * GRID_COLS), 
        x: Math.random() * 90 + 5 // Random X percent
      }
    };
  }, []);

  const resetGame = () => {
    setGameState(INITIAL_STATE);
    lastTickRef.current = Date.now();
  };

  const addPlant = (plantType: PlantType, row: number, col: number) => {
    if (gameState.isPaused || gameState.isGameOver) return;
    
    // Check if space is occupied
    if (gameState.plants.some(p => p.position.row === row && p.position.col === col)) return;

    const stats = PLANT_STATS[plantType];
    if (gameState.sunAmount < stats.cost) return;

    const newPlant: Plant = {
      id: generateId(),
      type: EntityType.PLANT,
      plantType,
      health: stats.health,
      maxHealth: stats.health,
      lastActionTime: Date.now(),
      position: { row, col, x: 0 }
    };

    setGameState(prev => {
      // Cherry Bomb Instant Logic
      if (plantType === PlantType.CHERRYBOMB) {
         // Explode immediately
         const affectedZombies = prev.zombies.map(z => {
            const distance = Math.sqrt(
                Math.pow((z.position.row - row), 2) + 
                Math.pow(((z.position.x / 100 * 9) - col), 2)
            );
            if (distance < 1.5) {
                return { ...z, health: z.health - 1800 };
            }
            return z;
         }).filter(z => z.health > 0);
         
         return {
            ...prev,
            sunAmount: prev.sunAmount - stats.cost,
            zombies: affectedZombies
         };
      }

      return {
        ...prev,
        plants: [...prev.plants, newPlant],
        sunAmount: prev.sunAmount - stats.cost
      };
    });
  };

  const collectSun = (sunId: string) => {
    setGameState(prev => {
      const sun = prev.suns.find(s => s.id === sunId);
      if (!sun) return prev;
      return {
        ...prev,
        suns: prev.suns.filter(s => s.id !== sunId),
        sunAmount: prev.sunAmount + sun.value
      };
    });
  };

  const togglePause = () => setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));

  // Main Game Loop
  useEffect(() => {
    if (gameState.isGameOver || gameState.isPaused) return;

    const intervalId = setInterval(() => {
      const now = Date.now();
      lastTickRef.current = now;

      setGameState(prev => {
        let { 
            plants, zombies, projectiles, suns, 
            timeSinceLastSpawn, spawnRate, wave, score, isGameOver 
        } = prev;

        // 1. Spawning Zombies
        timeSinceLastSpawn += TICK_RATE;
        if (timeSinceLastSpawn > spawnRate) {
          zombies = [...zombies, spawnZombie(zombies, wave)];
          timeSinceLastSpawn = 0;
          // Ramp up difficulty
          if (spawnRate > 1500) spawnRate -= 50; 
          // Wave progression
          if (score > wave * 300 + (wave * 50)) wave++;
        }

        // 2. Natural Sun
        sunTimerRef.current += TICK_RATE;
        if (sunTimerRef.current > NATURAL_SUN_RATE) {
          suns = [...suns, spawnNaturalSun()];
          sunTimerRef.current = 0;
        }

        // 3. Plants Actions (Shooting / Sun Production)
        const newProjectiles = [...projectiles];
        const newSuns = [...suns];
        
        plants = plants.map(plant => {
            // SUNFLOWER
            if (plant.plantType === PlantType.SUNFLOWER) {
                if (now - plant.lastActionTime > PLANT_STATS[PlantType.SUNFLOWER].cooldown) {
                    newSuns.push({
                        id: generateId(),
                        type: EntityType.SUN,
                        value: SUN_VALUE,
                        groundY: plant.position.row * 20, 
                        createdAt: now,
                        position: { 
                            row: plant.position.row, 
                            col: plant.position.col, 
                            x: (plant.position.col / GRID_COLS) * 100 + 2
                        }
                    });
                    return { ...plant, lastActionTime: now };
                }
            } 
            // SHOOTERS (Peashooter, Snowpea, Repeater)
            else if ([PlantType.PEASHOOTER, PlantType.SNOWPEA, PlantType.REPEATER].includes(plant.plantType)) {
                const zombiesInLane = zombies.some(z => 
                    z.position.row === plant.position.row && 
                    z.position.x > (plant.position.col / GRID_COLS * 100)
                );
                
                if (zombiesInLane && now - plant.lastActionTime > PLANT_STATS[plant.plantType].cooldown) {
                    const isFrozen = plant.plantType === PlantType.SNOWPEA;
                    const damage = PLANT_STATS[plant.plantType].damage;
                    
                    // First projectile
                    newProjectiles.push({
                        id: generateId(),
                        type: EntityType.PROJECTILE,
                        damage: damage,
                        isFrozen: isFrozen,
                        position: { 
                            row: plant.position.row, 
                            col: plant.position.col, 
                            x: (plant.position.col / GRID_COLS) * 100 + 5 
                        }
                    });

                    // Repeater shoots twice (spawn second projectile slightly behind)
                    if (plant.plantType === PlantType.REPEATER) {
                        newProjectiles.push({
                            id: generateId(),
                            type: EntityType.PROJECTILE,
                            damage: damage,
                            isFrozen: isFrozen,
                            position: { 
                                row: plant.position.row, 
                                col: plant.position.col, 
                                x: (plant.position.col / GRID_COLS) * 100 + 2 // Slightly behind
                            }
                        });
                    }

                    return { ...plant, lastActionTime: now };
                }
            }
            return plant;
        });

        // 4. Projectile Movement & Collision
        const survivingProjectiles: Projectile[] = [];
        newProjectiles.forEach(proj => {
            proj.position.x += PROJECTILE_SPEED;
            
            // Hit detection
            let hit = false;
            for (let i = 0; i < zombies.length; i++) {
                const zombie = zombies[i];
                if (zombie.position.row === proj.position.row && 
                    proj.position.x >= zombie.position.x && 
                    proj.position.x < zombie.position.x + 8 
                   ) {
                    // Collision
                    zombies[i] = {
                        ...zombie,
                        health: zombie.health - proj.damage,
                        frozen: proj.isFrozen || zombie.frozen
                    };
                    hit = true;
                    break;
                }
            }
            
            if (!hit && proj.position.x < 100) {
                survivingProjectiles.push(proj);
            }
        });

        // 5. Zombie Movement & Eating
        let gameOver = false;
        zombies = zombies.map(zombie => {
            if (zombie.health <= 0) {
                score += 50; 
                return null;
            }

            // Check collision with plants
            const zombieLeftEdge = zombie.position.x;
            const collidingPlant = plants.find(p => 
                p.position.row === zombie.position.row &&
                Math.abs((p.position.col * (100/GRID_COLS)) - zombieLeftEdge) < 5
            );

            if (collidingPlant) {
                // EAT
                collidingPlant.health -= zombie.damage;
                return { ...zombie, isEating: true };
            } else {
                // MOVE
                const currentSpeed = zombie.frozen ? zombie.speed * 0.5 : zombie.speed;
                const newX = zombie.position.x - currentSpeed;
                if (newX <= 0) gameOver = true;
                return { ...zombie, isEating: false, position: { ...zombie.position, x: newX } };
            }
        }).filter(Boolean) as Zombie[];

        // 6. Cleanup Dead Plants
        plants = plants.filter(p => p.health > 0);

        return {
            ...prev,
            plants,
            zombies,
            projectiles: survivingProjectiles,
            suns: newSuns,
            timeSinceLastSpawn,
            spawnRate,
            wave,
            score,
            isGameOver: gameOver
        };
      });
    }, TICK_RATE);

    return () => clearInterval(intervalId);
  }, [gameState.isGameOver, gameState.isPaused, spawnZombie, spawnNaturalSun]);

  return {
    gameState,
    addPlant,
    collectSun,
    resetGame,
    togglePause
  };
};