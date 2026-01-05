
import React, { useState, useEffect } from 'react';
import { GameState, UpgradeLevels } from '../types';
import { STORES, UPGRADE_TIERS, COLORS } from '../constants';

interface ShopProps {
  state: GameState;
  onUpgrade: (category: keyof UpgradeLevels) => void;
  onUnlockStore: (id: number) => void;
  onSelectStore: (id: number) => void;
  onClose: () => void;
}

const Shop: React.FC<ShopProps> = ({ state, onUpgrade, onUnlockStore, onSelectStore, onClose }) => {
  const [tab, setTab] = useState<'GEAR' | 'LEVELS'>('GEAR');

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.code === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/90 flex items-center justify-center p-8 backdrop-blur-md pointer-events-auto">
      <div className="max-w-6xl w-full h-[85vh] bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        
        <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div>
            <h2 className="text-3xl font-black text-white tracking-tighter uppercase italic">Terminal: Market_Node</h2>
            <p className="text-slate-500 text-xs font-mono uppercase tracking-widest mt-1">Movement detected // Syncing Gear Profiles</p>
          </div>
          <div className="flex gap-10 items-center">
            <div className="text-right">
              <span className="text-[10px] font-black uppercase text-emerald-400 tracking-widest mb-1 block">Capital</span>
              <span className="text-3xl font-bold text-white tabular-nums">${state.player.cash.toLocaleString()}</span>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); onClose(); }}
              className="bg-emerald-500 text-slate-950 px-10 py-4 rounded-xl font-black uppercase text-sm hover:scale-105 transition-all shadow-lg active:scale-95"
            >
              Exit Terminal
            </button>
          </div>
        </div>

        <div className="flex bg-slate-900/30">
          <button 
            onClick={() => setTab('GEAR')}
            className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-all border-b-2 ${tab === 'GEAR' ? 'text-blue-400 border-blue-400 bg-blue-400/5' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
          >
            Hardware & Gear
          </button>
          <button 
            onClick={() => setTab('LEVELS')}
            className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-all border-b-2 ${tab === 'LEVELS' ? 'text-emerald-400 border-emerald-400 bg-emerald-400/5' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
          >
            Operations
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-10">
          {tab === 'GEAR' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {(Object.keys(UPGRADE_TIERS) as Array<keyof UpgradeLevels>).map(cat => {
                const currentLevel = state.upgrades[cat];
                const tiers = (UPGRADE_TIERS as any)[cat];
                const isMax = currentLevel >= tiers.length - 1;
                const nextTier = !isMax ? tiers[currentLevel + 1] : null;
                const canAfford = nextTier && state.player.cash >= nextTier.cost;

                return (
                  <div key={cat} className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl flex flex-col justify-between hover:border-slate-600 transition-colors">
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-xl font-bold text-white uppercase tracking-tight">{cat === 'scanner' ? 'Value Wand' : cat}</h4>
                        <div className="flex items-center gap-3">
                           <span className="text-[10px] font-black text-slate-500 uppercase">{tiers[currentLevel].stat}</span>
                           <span className="px-3 py-1 bg-slate-900 text-blue-400 text-[10px] font-black rounded-lg">Tier {currentLevel}</span>
                        </div>
                      </div>
                      <p className="text-slate-400 text-xs mb-6 h-8">{tiers[currentLevel].description}</p>
                    </div>

                    {!isMax ? (
                      <div className="flex items-center justify-between border-t border-slate-700 pt-6">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase text-blue-400 mb-1">{nextTier.stat}</span>
                          <span className="text-sm font-bold text-white">{nextTier.name}</span>
                          <span className="text-xs font-black text-emerald-400">${nextTier.cost.toLocaleString()}</span>
                        </div>
                        <button 
                          disabled={!canAfford}
                          onClick={() => onUpgrade(cat)}
                          className={`px-8 py-3 rounded-xl font-black uppercase text-xs transition-all ${canAfford ? 'bg-blue-500 text-white hover:bg-blue-400 active:scale-95' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}`}
                        >
                          Upgrade Gear
                        </button>
                      </div>
                    ) : (
                      <div className="border-t border-slate-700 pt-6 text-center">
                        <span className="text-xs font-black uppercase text-amber-500 italic">Optimized Peak Efficiency</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {STORES.map(store => {
                const isUnlocked = state.unlockedStoreIds.includes(store.id);
                const isActive = state.activeStoreId === store.id;
                const canAfford = state.player.cash >= store.unlockCost;

                return (
                  <div key={store.id} className={`p-8 border-2 rounded-2xl flex flex-col justify-between transition-all ${isActive ? 'border-blue-500 bg-blue-500/5' : isUnlocked ? 'border-slate-700 bg-slate-800/30' : 'border-slate-800 bg-slate-900/50'}`}>
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <h4 className={`text-xl font-black uppercase ${isUnlocked ? 'text-white' : 'text-slate-600'}`}>{store.name}</h4>
                        {isActive && <span className="text-[9px] bg-blue-500 text-white px-2 py-1 rounded font-black uppercase">Active Contract</span>}
                      </div>
                      {!isUnlocked && (
                        <div className="mb-6">
                          <span className="text-[10px] font-black uppercase text-slate-500 block mb-1 tracking-widest">Infiltration Fee</span>
                          <span className="text-xl font-bold text-emerald-400">${store.unlockCost.toLocaleString()}</span>
                        </div>
                      )}
                    </div>

                    {isUnlocked ? (
                      <button 
                        onClick={() => onSelectStore(store.id)}
                        className={`w-full py-4 rounded-xl font-black uppercase text-xs transition-all ${isActive ? 'bg-slate-700 text-slate-300 cursor-default' : 'bg-slate-700 text-white hover:bg-slate-600 active:scale-95'}`}
                      >
                        {isActive ? 'Current Zone' : 'Deploy Here'}
                      </button>
                    ) : (
                      <button 
                        disabled={!canAfford}
                        onClick={() => onUnlockStore(store.id)}
                        className={`w-full py-4 rounded-xl font-black uppercase text-xs transition-all ${canAfford ? 'bg-emerald-500 text-slate-900 hover:scale-105 active:scale-95' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}
                      >
                        Unlock Sector
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
