
export type Point = { x: number; y: number };

export interface Entity {
  x: number;
  y: number;
  width: number;
  height: number;
}

export enum GuardState {
  PATROL,
  CHASE,
  SEARCHING
}

export interface Guard extends Entity {
  path: Point[];
  pathIndex: number;
  angle: number;
  state: GuardState;
  searchTimer: number; 
  spawnX: number;
  spawnY: number;
  lastX: number;
  lastY: number;
  stuckTimer: number;
  waitTimer: number;
  lkp?: Point; // Last Known Position of player
  isInvestigating?: boolean;
}

export enum LootTier {
  BASIC = 'BASIC',
  COMMON = 'COMMON',
  RARE = 'RARE',
  EXOTIC = 'EXOTIC'
}

export interface Loot extends Entity {
  id: string;
  tier: LootTier;
  value: number;
  valueRank: number; 
  interactionTime: number;
  collected: boolean;
  color: string;
  name: string;
  spriteIndex: number;
}

export interface Wall extends Entity {
  color?: string;
}

export interface UpgradeLevels {
  gloves: number;     
  backpack: number;   
  boots: number;      
  scanner: number;    
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  reward: number;
  completed: boolean;
  claimed: boolean;
}

export interface PlayerState {
  x: number;
  y: number;
  radius: number;
  cash: number;
  totalCashEarned: number;
  backpack: Loot[];
  isInside: boolean;
  userSpeedMult: number;
  isRunning: boolean;
}

export type Theme = 'midnight' | 'emerald' | 'crimson' | 'classic';

export interface SettingsState {
  fov: number;
  minFov: number;
  normalFov: number;
  maxFov: number;
  volume: number;
  musicEnabled: boolean;
  fullInvIndicator: boolean;
  showQuests: boolean;
  showDetailedBackpack: boolean;
  autoRun: boolean;
  theme: Theme;
}

export interface GameState {
  activeStoreId: number;
  unlockedStoreIds: number[];
  player: PlayerState;
  guards: Guard[];
  loot: Loot[];
  walls: Wall[];
  upgrades: UpgradeLevels;
  settings: SettingsState;
  quests: Quest[];
  finishedQuests: Quest[];
  isShopOpen: boolean;
  isHideGameMode: boolean; 
  isPaused: boolean;
  isKeypadOpen: boolean;
  isAdminMenuOpen: boolean;
  isAuthorized: boolean; 
  isSettingsOpen: boolean;
  isHelpOpen: boolean;
  cheats: {
    godMode: boolean;
    speedBoost: boolean;
    instaSell: boolean;
    moneyGrip: boolean;
    freeShopping: boolean;
  };
  interactionProgress: number;
  interactingWith: Loot | null;
  isStealing: boolean;
  fullBackpackMessageTimer: number;
  lastShopOpenTime: number;
}

export interface StoreLayout {
  id: number;
  name: string;
  unlockCost: number;
  walls: Wall[];
  loot: Loot[];
  guards: Guard[];
  vanZone: Entity;
  shopZone: Entity; 
  width: number;
  height: number;
  buildingBounds: Entity;
  themeColor: string;
}
