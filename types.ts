export enum EntityType {
  PLANT = 'PLANT',
  ZOMBIE = 'ZOMBIE',
  PROJECTILE = 'PROJECTILE',
  SUN = 'SUN',
}

export enum PlantType {
  PEASHOOTER = 'PEASHOOTER',
  SUNFLOWER = 'SUNFLOWER',
  WALLNUT = 'WALLNUT',
  SNOWPEA = 'SNOWPEA',
  CHERRYBOMB = 'CHERRYBOMB',
  REPEATER = 'REPEATER', // New
  TALLNUT = 'TALLNUT'    // New
}

export enum ZombieType {
  NORMAL = 'NORMAL',
  CONEHEAD = 'CONEHEAD',
  BUCKETHEAD = 'BUCKETHEAD',
  FOOTBALL = 'FOOTBALL'  // New
}

export interface Position {
  row: number;
  col: number; // For grid-based placement (0-8)
  x: number; // Percentage (0-100) for smooth movement
}

export interface Entity {
  id: string;
  type: EntityType;
  position: Position;
}

export interface Plant extends Entity {
  type: EntityType.PLANT;
  plantType: PlantType;
  health: number;
  maxHealth: number;
  lastActionTime: number; // For shooting or sun generation
}

export interface Zombie extends Entity {
  type: EntityType.ZOMBIE;
  zombieType: ZombieType;
  health: number;
  maxHealth: number;
  speed: number;
  isEating: boolean;
  frozen: boolean; // Slow effect
  damage: number;
}

export interface Projectile extends Entity {
  type: EntityType.PROJECTILE;
  damage: number;
  isFrozen: boolean;
}

export interface SunResource extends Entity {
  type: EntityType.SUN;
  value: number;
  groundY: number; // Where it stops falling
  createdAt: number;
}

export interface GameState {
  plants: Plant[];
  zombies: Zombie[];
  projectiles: Projectile[];
  suns: SunResource[];
  sunAmount: number;
  score: number;
  wave: number;
  isGameOver: boolean;
  isPaused: boolean;
  timeSinceLastSpawn: number;
  spawnRate: number; // Decreases as waves progress
}