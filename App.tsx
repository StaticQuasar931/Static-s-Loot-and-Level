
import React, { useEffect, useRef, useState, useCallback } from 'react';
import HUD from './components/HUD';
import Shop from './components/Shop';
import HideGame from './components/HideGame';
import AdminUI from './components/AdminUI';
import SettingsUI from './components/SettingsUI';
import VisualSEO from './components/VisualSEO';
import { GameState, GuardState, Loot, Wall, LootTier, Quest } from './types';
import { COLORS, STORES, BASE_SPEED, UPGRADE_TIERS, QUEST_POOL } from './constants';

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keys = useRef<Set<string>>(new Set());
  const camera = useRef({ x: 0, y: 0 });
  const flashAlpha = useRef(0);
  
  const [gameState, setGameState] = useState<GameState>(() => {
    const store = STORES[0];
    return {
      activeStoreId: 0, unlockedStoreIds: [0],
      player: { x: store.vanZone.x + 300, y: store.vanZone.y + 200, radius: 24, cash: 0, totalCashEarned: 0, backpack: [], isInside: false, userSpeedMult: 1.0, isRunning: false },
      guards: JSON.parse(JSON.stringify(store.guards)),
      loot: JSON.parse(JSON.stringify(store.loot)),
      walls: store.walls,
      upgrades: { gloves: 0, backpack: 0, boots: 0, scanner: 0 },
      settings: { fov: 85, minFov: 45, normalFov: 85, maxFov: 140, volume: 50, musicEnabled: true, fullInvIndicator: true, showQuests: true, showDetailedBackpack: true, autoRun: false, theme: 'midnight' },
      quests: JSON.parse(JSON.stringify(QUEST_POOL.slice(0, 3))),
      finishedQuests: [],
      isShopOpen: false, isHideGameMode: false, isPaused: false, isKeypadOpen: false, isAdminMenuOpen: false, isAuthorized: localStorage.getItem('ops_admin_auth') === 'true',
      isSettingsOpen: false, isHelpOpen: false, cheats: { godMode: false, speedBoost: false, instaSell: false, moneyGrip: false, freeShopping: false },
      interactionProgress: 0, interactingWith: null, isStealing: false, fullBackpackMessageTimer: 0, lastShopOpenTime: 0
    };
  });

  const stateRef = useRef(gameState);
  useEffect(() => { stateRef.current = gameState; }, [gameState]);

  const checkWallCollision = (nx: number, ny: number, radius: number, walls: Wall[], store: any) => {
    if (nx - radius < 0 || nx + radius > store.width || ny - radius < 0 || ny + radius > store.height) return true;
    for (const wall of walls) {
      if (nx + radius > wall.x - 5 && nx - radius < wall.x + wall.width + 5 && ny + radius > wall.y - 5 && ny - radius < wall.y + wall.height + 5) return true;
    }
    return false;
  };

  const hasLoS = (gX: number, gY: number, pX: number, pY: number, walls: Wall[]) => {
    const intersect = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number) => {
        const den = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
        if (den === 0) return false;
        const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / den;
        const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / den;
        return ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1;
    };
    for (const w of walls) {
        if (intersect(gX, gY, pX, pY, w.x, w.y, w.x + w.width, w.y)) return false;
        if (intersect(gX, gY, pX, pY, w.x, w.y + w.height, w.x + w.width, w.y + w.height)) return false;
        if (intersect(gX, gY, pX, pY, w.x, w.y, w.x, w.y + w.height)) return false;
        if (intersect(gX, gY, pX, pY, w.x + w.width, w.y, w.x + w.width, w.y + w.height)) return false;
    }
    return true;
  };

  const updateQuests = (nextState: GameState) => {
    nextState.quests.forEach(q => {
      if (q.completed && !q.claimed) {
        nextState.player.cash += q.reward;
        q.claimed = true;
        nextState.finishedQuests.push({ ...q });
      }
    });
    const activeIds = new Set(nextState.quests.filter(q => !q.claimed).map(q => q.id));
    if (activeIds.size < 3) {
      const pool = QUEST_POOL.filter(p => !activeIds.has(p.id) && !nextState.finishedQuests.some(f => f.id === p.id));
      if (pool.length > 0) {
        const newQuests = nextState.quests.filter(q => !q.claimed);
        while (newQuests.length < 3 && pool.length > 0) {
          newQuests.push({ ...pool.shift()! });
        }
        nextState.quests = newQuests;
      }
    }
  };

  const update = useCallback((delta: number) => {
    const state = stateRef.current;
    if (state.isHideGameMode || state.isPaused || state.isKeypadOpen || state.isAdminMenuOpen || state.isSettingsOpen || state.isHelpOpen) return;

    const nextState = { ...state };
    const { player, guards, loot, walls, upgrades, cheats } = nextState;
    const store = STORES.find(s => s.id === state.activeStoreId)!;

    if (flashAlpha.current > 0) flashAlpha.current -= 0.015;

    const isSprinting = keys.current.has('ShiftLeft') || state.settings.autoRun;
    const bootBonus = UPGRADE_TIERS.boots[upgrades.boots].value;
    const effectiveSpeed = (isSprinting ? (BASE_SPEED + bootBonus) * 1.5 : (BASE_SPEED + bootBonus) * player.userSpeedMult) * (cheats.speedBoost ? 4 : 1);

    let dx = 0, dy = 0;
    if (keys.current.has('KeyW')) dy -= effectiveSpeed;
    if (keys.current.has('KeyS')) dy += effectiveSpeed;
    if (keys.current.has('KeyA')) dx -= effectiveSpeed;
    if (keys.current.has('KeyD')) dx += effectiveSpeed;

    if (dx !== 0 || dy !== 0) {
      if (state.isShopOpen && (Date.now() - state.lastShopOpenTime > 1000)) nextState.isShopOpen = false;
      if (!checkWallCollision(player.x + dx, player.y, player.radius, walls, store)) player.x += dx;
      if (!checkWallCollision(player.x, player.y + dy, player.radius, walls, store)) player.y += dy;
    }

    player.isInside = player.x > store.buildingBounds.x && player.x < store.buildingBounds.x + store.buildingBounds.width && player.y > store.buildingBounds.y && player.y < store.buildingBounds.y + store.buildingBounds.height;

    const van = store.vanZone;
    if (player.x > van.x && player.x < van.x + van.width && player.y > van.y && player.y < van.y + van.height && player.backpack.length > 0) {
      const mult = cheats.moneyGrip ? 100 : UPGRADE_TIERS.scanner[upgrades.scanner].value;
      let earned = 0; 
      player.backpack.forEach(l => {
          earned += l.value * mult;
          nextState.quests.forEach(q => {
            if (q.title.includes('Extract') || q.title.includes('Blood')) {
              q.currentCount = Math.min(q.targetCount, q.currentCount + 1);
              if (q.currentCount >= q.targetCount) q.completed = true;
            }
          });
      });
      player.cash += Math.floor(earned); player.totalCashEarned += Math.floor(earned);
      player.backpack = [];
      nextState.quests.forEach(q => {
        if (q.title.includes('Earn')) {
          q.currentCount = nextState.player.totalCashEarned;
          if (q.currentCount >= q.targetCount) q.completed = true;
        }
      });
    }

    let nearby: Loot | null = null;
    for (const item of loot) {
      if (!item.collected) {
        const d = Math.hypot(player.x - (item.x + 22), player.y - (item.y + 22));
        if (d < 85) { nearby = item; break; }
      }
    }

    const capacity = UPGRADE_TIERS.backpack[upgrades.backpack].value;
    if (nearby && player.backpack.length < capacity) {
        nextState.isStealing = true;
        let p = cheats.godMode ? 100 : UPGRADE_TIERS.gloves[upgrades.gloves].value;
        nextState.interactingWith = nearby;
        nextState.interactionProgress += delta;
        if (nextState.interactionProgress >= nearby.interactionTime / p) {
            nearby.collected = true; player.backpack.push({ ...nearby });
            nextState.interactingWith = null; nextState.interactionProgress = 0; nextState.isStealing = false;
        }
    } else {
        nextState.interactingWith = null; nextState.interactionProgress = 0; nextState.isStealing = false;
        if (nearby && player.backpack.length >= capacity) {
           if(state.settings.fullInvIndicator) flashAlpha.current = 1.0;
        }
    }

    for (const g of guards) {
      const dP = Math.hypot(player.x - g.x, player.y - g.y);
      const isSuspect = player.backpack.length > 0 || nextState.isStealing;
      
      // Extended vision for active states
      const visionRange = (g.state === GuardState.CHASE || g.state === GuardState.SEARCHING) ? 850 : 600;
      const visible = player.isInside && dP < visionRange && hasLoS(g.x, g.y, player.x, player.y, walls);

      if (g.state === GuardState.PATROL) {
        if (visible && isSuspect && !cheats.godMode) {
          g.state = GuardState.CHASE;
          g.lkp = { x: player.x, y: player.y };
        } else {
          const t = g.path[g.pathIndex];
          const dT = Math.hypot(t.x - g.x, t.y - g.y);
          if (dT < 15) g.pathIndex = (g.pathIndex + 1) % g.path.length;
          else {
            const ang = Math.atan2(t.y - g.y, t.x - g.x);
            const vx = Math.cos(ang) * 3.4, vy = Math.sin(ang) * 3.4;
            if (!checkWallCollision(g.x + vx, g.y + vy, 50, walls, store)) { g.x += vx; g.y += vy; g.angle = ang; }
            else g.pathIndex = (g.pathIndex + 1) % g.path.length;
          }
        }
      } else if (g.state === GuardState.CHASE) {
        if (!player.isInside || cheats.godMode) { 
          g.state = GuardState.PATROL; 
          g.lkp = undefined;
          continue; 
        }

        if (visible) {
          g.lkp = { x: player.x, y: player.y };
          const ang = Math.atan2(player.y - g.y, player.x - g.x);
          const chaseSpeed = 5.2;
          const vx = Math.cos(ang) * chaseSpeed, vy = Math.sin(ang) * chaseSpeed;
          if (!checkWallCollision(g.x + vx, g.y + vy, 40, walls, store)) { g.x += vx; g.y += vy; g.angle = ang; }
          
          if (dP < 55) { 
            player.backpack = []; 
            nextState.guards = JSON.parse(JSON.stringify(store.guards)); 
            player.x = store.vanZone.x + 300; player.y = store.vanZone.y + 200; 
            break; 
          }
        } else {
          // Pursue last known position aggressively
          if (g.lkp) {
            const dLKP = Math.hypot(g.lkp.x - g.x, g.lkp.y - g.y);
            if (dLKP > 25) {
              const ang = Math.atan2(g.lkp.y - g.y, g.lkp.x - g.x);
              const huntSpeed = 4.8;
              const vx = Math.cos(ang) * huntSpeed, vy = Math.sin(ang) * huntSpeed;
              if (!checkWallCollision(g.x + vx, g.y + vy, 40, walls, store)) {
                g.x += vx; g.y += vy; g.angle = ang;
              } else {
                g.state = GuardState.SEARCHING;
                g.searchTimer = 7000;
              }
            } else {
              g.state = GuardState.SEARCHING;
              g.searchTimer = 7000;
              g.lkp = undefined; // Cleared once point reached
            }
          } else {
            g.state = GuardState.SEARCHING;
            g.searchTimer = 7000;
          }
        }
      } else if (g.state === GuardState.SEARCHING) {
        g.searchTimer -= delta;
        if (visible && isSuspect) {
          g.state = GuardState.CHASE;
          g.lkp = { x: player.x, y: player.y };
        } else if (g.searchTimer <= 0) {
          g.state = GuardState.PATROL;
        } else {
          // Wider searching rotation
          g.angle += 0.04;
        }
      }
    }

    const zoom = 0.6 / (state.settings.fov / 85);
    camera.current.x = player.x - (800 / zoom);
    camera.current.y = player.y - (500 / zoom);
    camera.current.x = Math.max(0, Math.min(camera.current.x, store.width - 1600 / zoom));
    camera.current.y = Math.max(0, Math.min(camera.current.y, store.height - 1000 / zoom));

    updateQuests(nextState);
    setGameState(nextState);
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const state = stateRef.current; const store = STORES.find(s => s.id === state.activeStoreId)!;
    const zoom = 0.6 / (state.settings.fov / 85);

    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-camera.current.x, -camera.current.y);
    ctx.fillStyle = COLORS.BACKGROUND; ctx.fillRect(0, 0, store.width, store.height);
    const bb = store.buildingBounds;
    ctx.fillStyle = COLORS.SURFACE; ctx.fillRect(bb.x, bb.y, bb.width, bb.height);

    ctx.fillStyle = 'rgba(16, 185, 129, 0.15)'; ctx.fillRect(store.vanZone.x, store.vanZone.y, store.vanZone.width, store.vanZone.height);
    ctx.strokeStyle = '#10b981'; ctx.lineWidth = 14; ctx.strokeRect(store.vanZone.x, store.vanZone.y, store.vanZone.width, store.vanZone.height);
    ctx.fillStyle = '#10b981'; ctx.font = '900 64px Inter'; ctx.textAlign = 'center';
    ctx.fillText("EXTRACTION VAN", store.vanZone.x + store.vanZone.width/2, store.vanZone.y - 60);

    ctx.fillStyle = 'rgba(59, 130, 246, 0.15)'; ctx.fillRect(store.shopZone.x, store.shopZone.y, store.shopZone.width, store.shopZone.height);
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 14; ctx.strokeRect(store.shopZone.x, store.shopZone.y, store.shopZone.width, store.shopZone.height);
    ctx.fillStyle = '#3b82f6'; ctx.font = '900 64px Inter'; ctx.fillText("SHOP / UPGRADES", store.shopZone.x + store.shopZone.width/2, store.shopZone.y - 60);

    ctx.fillStyle = COLORS.WALL;
    state.walls.forEach(w => ctx.fillRect(w.x, w.y, w.width, w.height));

    state.loot.forEach(l => {
      if (l.collected) return;
      ctx.fillStyle = l.color; ctx.fillRect(l.x, l.y, 44, 44);
      ctx.fillStyle = 'white'; ctx.font = 'bold 20px Inter'; ctx.textAlign = 'center';
      ctx.fillText(l.valueRank.toString(), l.x + 22, l.y + 30);
    });

    state.guards.forEach(g => {
      const coneRange = (g.state === GuardState.CHASE || g.state === GuardState.SEARCHING) ? 850 : 500;
      const coneWidth = (g.state === GuardState.CHASE || g.state === GuardState.SEARCHING) ? 1.2 : 0.7;

      ctx.beginPath(); ctx.moveTo(g.x, g.y);
      ctx.arc(g.x, g.y, coneRange, g.angle - coneWidth, g.angle + coneWidth);
      ctx.lineTo(g.x, g.y);
      ctx.fillStyle = g.state === GuardState.CHASE ? 'rgba(239, 68, 68, 0.4)' : 'rgba(239, 68, 68, 0.1)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)'; ctx.lineWidth = 4; ctx.stroke();
      
      if (g.state === GuardState.CHASE && g.lkp) {
          ctx.beginPath();
          ctx.setLineDash([10, 10]);
          ctx.moveTo(g.x, g.y);
          ctx.lineTo(g.lkp.x, g.lkp.y);
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
          ctx.stroke();
          ctx.setLineDash([]);
      }

      ctx.fillStyle = g.state === GuardState.CHASE ? '#ef4444' : '#475569';
      ctx.fillRect(g.x - 25, g.y - 25, 50, 50);
      ctx.strokeStyle = 'white'; ctx.lineWidth = 2; ctx.strokeRect(g.x - 25, g.y - 25, 50, 50);
    });

    ctx.fillStyle = 'white'; ctx.beginPath(); ctx.arc(state.player.x, state.player.y, state.player.radius, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 5; ctx.stroke();
    if (state.interactingWith) {
      const p = state.cheats.godMode ? 100 : UPGRADE_TIERS.gloves[state.upgrades.gloves].value;
      const progress = state.interactionProgress / (state.interactingWith.interactionTime / p);
      ctx.fillStyle = 'black'; ctx.fillRect(state.player.x - 70, state.player.y - 110, 140, 15);
      ctx.fillStyle = '#10b981'; ctx.fillRect(state.player.x - 70, state.player.y - 110, 140 * progress, 15);
    }
    ctx.restore();
    if (flashAlpha.current > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${flashAlpha.current * 0.4})`;
      ctx.fillRect(0, 0, 1600, 1000);
      ctx.fillStyle = 'white'; ctx.font = '900 120px Inter'; ctx.textAlign = 'center';
      ctx.fillText("INVENTORY FULL", 800, 500);
    }
  }, []);

  useEffect(() => {
    let lastTime = performance.now();
    const loop = (time: number) => { update(time - lastTime); lastTime = time; draw(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }, [update, draw]);

  useEffect(() => {
    const handleDown = (e: KeyboardEvent) => {
      keys.current.add(e.code);
      if (e.code === 'KeyB') setGameState(p => ({...p, isHideGameMode: !p.isHideGameMode}));
      
      // Multi-tap Optic Logic
      if (e.code === 'KeyZ') setGameState(p => {
          let nextFov = p.settings.minFov;
          if (p.settings.fov === p.settings.minFov) nextFov = Math.max(20, p.settings.fov - 15);
          return {...p, settings: {...p.settings, fov: nextFov}};
      });
      if (e.code === 'KeyX') setGameState(p => ({...p, settings: {...p.settings, fov: p.settings.normalFov}}));
      if (e.code === 'KeyC') setGameState(p => {
          let nextFov = p.settings.maxFov;
          if (p.settings.fov === p.settings.maxFov) nextFov = Math.min(175, p.settings.fov + 20);
          return {...p, settings: {...p.settings, fov: nextFov}};
      });

      if (e.code === 'KeyE' || e.code === 'KeyF') if (!stateRef.current.player.isInside) setGameState(p => ({...p, isShopOpen: !p.isShopOpen, lastShopOpenTime: Date.now()}));
      if (e.code === 'Escape') {
        setGameState(p => {
          if (p.isSettingsOpen) return { ...p, isSettingsOpen: false };
          if (p.isHelpOpen) return { ...p, isHelpOpen: false };
          if (p.isShopOpen) return { ...p, isShopOpen: false };
          if (p.isKeypadOpen) return { ...p, isKeypadOpen: false };
          if (p.isAdminMenuOpen) return { ...p, isAdminMenuOpen: false };
          return { ...p, isPaused: !p.isPaused };
        });
      }
    };
    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', (e) => keys.current.delete(e.code));
    return () => window.removeEventListener('keydown', handleDown);
  }, []);

  return (
    <div className={`relative w-screen h-screen bg-black overflow-hidden theme-${gameState.settings.theme}`}>
      <HUD state={gameState} onPause={() => setGameState(p => ({...p, isPaused: !p.isPaused}))} onSettingsOpen={() => setGameState(p => ({...p, isSettingsOpen: true}))} onHelpOpen={() => setGameState(p => ({...p, isHelpOpen: true}))} onKeypadTrigger={() => setGameState(p => p.isAuthorized ? {...p, isAdminMenuOpen: true} : {...p, isKeypadOpen: true})} onSkipQuest={(id) => setGameState(p => {
          const pool = QUEST_POOL.filter(x => !p.quests.some(y => y.id === x.id) && !p.finishedQuests.some(y => y.id === x.id));
          const filteredPool = pool.length > 0 ? pool : [p.quests.find(q => q.id === id)!];
          const replacement = filteredPool[0];
          return {...p, quests: p.quests.map(x => x.id === id ? replacement || x : x)};
      })} onSkipCD={()=>{}} />
      <canvas ref={canvasRef} width={1600} height={1000} className="w-full h-full object-cover" />
      {gameState.isShopOpen && <Shop state={gameState} onUpgrade={(c) => setGameState(p => { const n = UPGRADE_TIERS[c][p.upgrades[c]+1]; if (n && (p.player.cash >= n.cost || p.cheats.freeShopping)) return {...p, player: {...p.player, cash: p.cheats.freeShopping ? p.player.cash : p.player.cash - n.cost}, upgrades: {...p.upgrades, [c]: p.upgrades[c]+1}}; return p; })} onUnlockStore={(id) => setGameState(p => { const s = STORES.find(x => x.id === id)!; if (p.player.cash >= s.unlockCost || p.cheats.freeShopping) return {...p, player: {...p.player, cash: p.cheats.freeShopping ? p.player.cash : p.player.cash - s.unlockCost}, unlockedStoreIds: [...p.unlockedStoreIds, id]}; return p; })} onSelectStore={(id) => { const s = STORES.find(x => x.id === id)!; setGameState(p => ({...p, activeStoreId: id, guards: JSON.parse(JSON.stringify(s.guards)), loot: JSON.parse(JSON.stringify(s.loot)), walls: s.walls, player: {...p.player, x: s.vanZone.x + 300, y: s.vanZone.y + 200}, isShopOpen: false})); }} onClose={() => setGameState(p => ({...p, isShopOpen: false}))} />}
      {gameState.isSettingsOpen && <SettingsUI state={gameState} onUpdate={(s) => setGameState(p => ({...p, settings: s}))} onUpdatePlayerSpeed={(m) => setGameState(p => ({...p, player: {...p.player, userSpeedMult: m}}))} onClose={() => setGameState(p => ({...p, isSettingsOpen: false}))} />}
      {(gameState.isKeypadOpen || gameState.isAdminMenuOpen) && <AdminUI state={gameState} onCodeSuccess={() => { localStorage.setItem('ops_admin_auth', 'true'); setGameState(p => ({...p, isKeypadOpen: false, isAdminMenuOpen: true, isAuthorized: true})); }} onClose={() => setGameState(p => ({...p, isKeypadOpen: false, isAdminMenuOpen: false}))} onUpdateCheats={(c) => setGameState(p => ({...p, cheats: c}))} onLock={() => { localStorage.removeItem('ops_admin_auth'); setGameState(p => ({...p, isAuthorized: false, isAdminMenuOpen: false})); }} onGrantCash={(a) => setGameState(p => ({...p, player: {...p.player, cash: p.player.cash + a}}))} onMaxUpgrades={() => setGameState(p => ({...p, upgrades: {gloves: 24, backpack: 24, boots: 24, scanner: 24}}))} />}
      {gameState.isHideGameMode && <HideGame onResume={() => setGameState(p => ({...p, isHideGameMode: false}))} />}
      <VisualSEO gameState={gameState} />
    </div>
  );
};

export default App;
