
import { StoreLayout, GuardState, LootTier, Quest, Guard } from './types';

export const COLORS = {
  BACKGROUND: '#05050a',
  SURFACE: '#0f172a',
  ACCENT: '#3b82f6',
  EMERALD: '#10b981',
  AMBER: '#f59e0b',
  ROSE: '#f43f5e',
  WALL: '#1e293b',
};

export const LOOT_COLORS = ["#cbd5e1", "#4ade80", "#60a5fa", "#c084fc", "#fbbf24"];
export const BASE_SPEED = 5.2;

const generateTiers = (cat: string, baseCost: number, multiplier: number, statName: string) => {
  return Array.from({ length: 25 }, (_, i) => ({
    id: `${cat}_${i}`,
    name: `Lvl ${i + 1}`,
    cost: i === 0 ? 0 : Math.floor(baseCost * Math.pow(multiplier, i)),
    value: i === 0 ? (cat === 'backpack' ? 3 : 1) : (i + 1) * (cat === 'backpack' ? 2 : 1),
    stat: `${statName}: ${i === 0 ? (cat === 'backpack' ? 3 : 1) : Math.floor((i + 1) * (cat === 'backpack' ? 2 : 1.5))}`,
    description: `Professional grade ${cat} for high-stakes ops.`
  }));
};

export const UPGRADE_TIERS = {
  gloves: generateTiers('gloves', 300, 1.4, 'Action Spd'),
  backpack: generateTiers('backpack', 400, 1.35, 'Capacity'),
  boots: generateTiers('boots', 500, 1.45, 'Sprint Power'),
  scanner: generateTiers('scanner', 800, 1.5, 'Value Mult')
};

const STORE_NAMES = ["Corner Stop", "Pantry Plus", "Circuit City", "Vogue Venue", "The Vault", "Tech Emporium", "Grand Bank", "Federal Mint", "The Armory", "The Citadel"];
const ASSET_NAMES = [
  ["Chips", "Soda", "Candy", "Lighter", "Gum"],
  ["Milk", "Bread", "Coffee", "Cheese", "Steak"],
  ["Phone", "Tablet", "Laptop", "GPU", "Monitor"],
  ["Hat", "Shoes", "Watch", "Handbag", "Suit"],
  ["Silver", "Gold", "Ruby", "Sapphire", "Diamond"],
  ["Drone", "Robot", "Laser", "Hologram", "Core"],
  ["Stack", "Bond", "Drive", "Keycard", "Ledger"],
  ["Ingot", "Coin", "Secret", "Relic", "Artifact"],
  ["Case", "Intel", "Armor", "Engine", "Warhead"],
  ["Element", "Singularity", "Void", "Infinity", "The Prize"]
];

export const STORES: StoreLayout[] = STORE_NAMES.map((name, i) => {
  const bW = (i === 0 ? 4000 : 2500 + (i * 1000));
  const bH = (i === 0 ? 3000 : 2000 + (i * 800));
  const worldSize = bW + 4500;
  const doorW = 500;
  const bBounds = { x: 2200, y: 1800, width: bW, height: bH };

  const walls = [
    { x: bBounds.x, y: bBounds.y, width: bW, height: 120 },
    { x: bBounds.x, y: bBounds.y, width: 120, height: bH },
    { x: bBounds.x + bW - 120, y: bBounds.y, width: 120, height: bH },
    { x: bBounds.x, y: bBounds.y + bH - 120, width: bW/2 - doorW/2, height: 120 },
    { x: bBounds.x + bW/2 + doorW/2, y: bBounds.y + bH - 120, width: bW/2 - doorW/2, height: 120 }
  ];

  if (i === 0) {
    for(let j=1; j<5; j++) walls.push({ x: bBounds.x + (bW/5)*j - 60, y: bBounds.y + 500, width: 120, height: bH - 1000 });
  } else {
    walls.push({ x: bBounds.x + bW/3, y: bBounds.y + 120, width: 120, height: bH * 0.4 });
    walls.push({ x: bBounds.x + bW*0.6, y: bBounds.y + bH - 600, width: 120, height: 480 });
  }

  const loot: any[] = [];
  const count = i === 0 ? 35 : 50 + (i * 20);

  // Define strict rarity counts for Store 1 to guarantee 4s and 5s
  const store1Rarities = [10, 8, 7, 6, 4]; // T1, T2, T3, T4, T5 counts

  for (let k = 0; k < count; k++) {
    let rank = 1;
    if (i === 0) {
      // Pick next available rank from our strict list
      let sum = 0;
      for (let r = 0; r < store1Rarities.length; r++) {
        sum += store1Rarities[r];
        if (k < sum) {
          rank = r + 1;
          break;
        }
      }
    }

    let lx, ly, collision, attempts = 0;
    do {
      if (i === 0) {
        // Force higher ranks to spawn deeper in the store
        const minDepth = (rank - 1) * 0.18; // Rank 5 will be forced to back 20%
        const maxDepth = rank * 0.22;
        lx = bBounds.x + 240 + (Math.random() * (bW - 480));
        ly = bBounds.y + 240 + ((1 - (minDepth + Math.random() * (maxDepth - minDepth))) * (bH - 600));
      } else {
        lx = bBounds.x + 240 + (Math.random() * (bW - 480));
        ly = bBounds.y + 240 + (Math.random() * (bH - 600));
      }
      
      collision = walls.some(w => lx + 60 > w.x - 45 && lx < w.x + w.width + 45 && ly + 60 > w.y - 45 && ly < w.y + w.height + 45);
      attempts++;
    } while (collision && attempts < 30);

    if (i !== 0) {
      const distToDoor = Math.hypot(lx - (bBounds.x + bW/2), ly - (bBounds.y + bH));
      const maxDist = Math.hypot(bW, bH);
      const ratio = distToDoor / maxDist;
      rank = Math.min(5, Math.floor(ratio * 5) + 1);
    }

    loot.push({
      id: `l${i}_${k}`, x: lx, y: ly, width: 44, height: 44, tier: LootTier.BASIC,
      value: Math.floor(65 * rank * (i+1)), valueRank: rank, interactionTime: 300 + (rank * 220),
      collected: false, color: LOOT_COLORS[rank-1], name: ASSET_NAMES[i][rank-1], spriteIndex: 5
    });
  }

  const guardCount = i === 0 ? 3 : 2 + i;
  const guards: Guard[] = Array.from({ length: guardCount }, (_, k) => {
    const gx = bBounds.x + 600 + (k * 800) % (bW - 1200);
    const gy = bBounds.y + 400 + (k * 600) % (bH - 1000);
    return {
      x: gx, y: gy, width: 50, height: 50,
      path: [{x: gx, y: gy}, {x: gx, y: bBounds.y + bH - 450}, {x: gx + 500, y: bBounds.y + bH - 450}],
      pathIndex: 0, angle: 0, state: GuardState.PATROL, searchTimer: 0, waitTimer: 0,
      spawnX: gx, spawnY: gy, lastX: gx, lastY: gy, stuckTimer: 0
    };
  });

  return {
    id: i, name: name, unlockCost: i === 0 ? 0 : Math.floor(3500 * Math.pow(3, i)),
    width: worldSize, height: bH + 4500, buildingBounds: bBounds,
    vanZone: { x: bBounds.x + bW/2 - 1400, y: bBounds.y + bH + 200, width: 900, height: 400 },
    shopZone: { x: bBounds.x + bW/2 + 500, y: bBounds.y + bH + 200, width: 900, height: 400 },
    walls, loot, guards, themeColor: '#3b82f6'
  };
});

export const QUEST_POOL: Quest[] = Array.from({ length: 40 }, (_, i) => ({
  id: `q_${i}`,
  title: i === 0 ? 'Fresh Blood' : i === 1 ? 'Market Run' : `Tier ${i + 1} Contract`,
  description: i === 0 ? 'Extract 10 items.' : i === 1 ? 'Visit terminal 3 times.' : `Earn $${(i * 10000).toLocaleString()} career cash.`,
  targetCount: i === 0 ? 10 : i === 1 ? 3 : 10000 * i,
  currentCount: 0,
  reward: 1000 * (i + 1),
  completed: false, claimed: false
}));
