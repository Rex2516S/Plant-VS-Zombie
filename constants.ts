import { PlantType, ZombieType } from './types';

export const TICK_RATE = 50; // ms
export const GRID_ROWS = 5;
export const GRID_COLS = 9;

// Define which wave unlocks which plant
export const PLANT_UNLOCK_WAVES: Record<PlantType, number> = {
  [PlantType.SUNFLOWER]: 1,
  [PlantType.PEASHOOTER]: 1,
  [PlantType.WALLNUT]: 2,
  [PlantType.SNOWPEA]: 4,
  [PlantType.CHERRYBOMB]: 6,
  [PlantType.REPEATER]: 8,
  [PlantType.TALLNUT]: 10,
};

export const PLANT_STATS = {
  [PlantType.PEASHOOTER]: {
    cost: 100,
    health: 300,
    damage: 20,
    cooldown: 1500,
    description: "Shoots peas at zombies.",
    icon: "🌱",
    color: "bg-green-500"
  },
  [PlantType.SUNFLOWER]: {
    cost: 50,
    health: 300,
    damage: 0,
    cooldown: 10000,
    description: "Produces sun.",
    icon: "🌻",
    color: "bg-yellow-400"
  },
  [PlantType.WALLNUT]: {
    cost: 50,
    health: 4000,
    damage: 0,
    cooldown: 0,
    description: "Blocks zombies.",
    icon: "🥔",
    color: "bg-amber-700"
  },
  [PlantType.SNOWPEA]: {
    cost: 175,
    health: 300,
    damage: 20,
    cooldown: 1500,
    description: "Shoots frozen peas.",
    icon: "❄️",
    color: "bg-blue-400"
  },
  [PlantType.CHERRYBOMB]: {
    cost: 150,
    health: 99999,
    damage: 1800,
    cooldown: 0,
    description: "Explodes area.",
    icon: "🍒",
    color: "bg-red-600"
  },
  [PlantType.REPEATER]: {
    cost: 200,
    health: 300,
    damage: 20, // Per pea (shoots 2)
    cooldown: 1500,
    description: "Shoots two peas at a time.",
    icon: "🌿", 
    color: "bg-green-700"
  },
  [PlantType.TALLNUT]: {
    cost: 125,
    health: 8000,
    damage: 0,
    cooldown: 0,
    description: "Heavy duty shield.",
    icon: "🗿",
    color: "bg-stone-700"
  }
};

export const ZOMBIE_STATS = {
  [ZombieType.NORMAL]: {
    health: 200,
    speed: 0.05,
    damage: 10,
    icon: "🧟",
  },
  [ZombieType.CONEHEAD]: {
    health: 560,
    speed: 0.05,
    damage: 10,
    icon: "🧟",
  },
  [ZombieType.BUCKETHEAD]: {
    health: 1300,
    speed: 0.05,
    damage: 10,
    icon: "🧟",
  },
  [ZombieType.FOOTBALL]: {
    health: 1600,
    speed: 0.12, // Much faster
    damage: 15,
    icon: "🧟", // Handled in renderer
  },
};

export const PROJECTILE_SPEED = 0.8; 
export const INITIAL_SUN = 150;
export const SUN_VALUE = 25;
export const NATURAL_SUN_RATE = 8000;