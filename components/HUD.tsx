
import React, { useState } from 'react';
import { GameState } from '../types';
import { UPGRADE_TIERS, LOOT_COLORS, STORES, QUEST_POOL } from '../constants';

interface HUDProps {
  state: GameState;
  onPause: () => void;
  onSettingsOpen: () => void;
  onHelpOpen: () => void;
  onKeypadTrigger: () => void;
  onSkipQuest: (id: string) => void;
  onSkipCD: () => void;
}

const HUD: React.FC<HUDProps> = ({ state, onPause, onSettingsOpen, onHelpOpen, onKeypadTrigger, onSkipQuest }) => {
  const [pauseClicks, setPauseClicks] = useState(0);
  const capacity = UPGRADE_TIERS.backpack[state.upgrades.backpack].value;
  const scannerMult = state.cheats.moneyGrip ? 100 : UPGRADE_TIERS.scanner[state.upgrades.scanner].value;
  const store = STORES[state.activeStoreId];

  const groupedBackpack = state.player.backpack.reduce((acc: any, item) => {
    acc[item.name] = (acc[item.name] || { count: 0, val: 0, rank: 0 });
    acc[item.name].count += 1;
    acc[item.name].val = item.value;
    acc[item.name].rank = item.valueRank;
    return acc;
  }, {});

  const handlePauseClick = () => {
    const next = pauseClicks + 1;
    if (next >= 3) { onKeypadTrigger(); setPauseClicks(0); }
    else setPauseClicks(next);
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-50 p-6 flex flex-col justify-between">
      {state.isPaused && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl flex items-center justify-center z-[60] pointer-events-auto p-12" onClick={onPause}>
          <div className="w-full max-w-7xl h-full bg-slate-900 border border-slate-700 rounded-[2.5rem] p-12 flex shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="w-1/4 border-r border-slate-800 pr-10 flex flex-col">
              <div className="space-y-4 flex-1">
                <button onClick={handlePauseClick} className="text-left w-full group">
                  <h1 className="text-6xl font-black italic tracking-tighter uppercase mb-2 group-hover:text-blue-500 transition-colors">PAUSED</h1>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">Operation Phase {state.activeStoreId + 1}</p>
                </button>
                <div className="space-y-3 pt-6">
                  <Btn label="RESUME" icon={<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>} onClick={onPause} primary />
                  <Btn label="SETTINGS" icon={<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>} onClick={onSettingsOpen} />
                  <Btn label="MANUAL" icon={<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.1-1.3 4.8-1.3 1.4 0 3 .25 4.4 1.05.05.05.1.05.15.05.25 0 .5-.25.5-.5V6c-.6-.45-1.35-.75-2.1-1zM3 18.5V7c1.1-.35 2.3-.5 3.5-.5 1.34 0 2.61.19 3.5.5V18.5c-.89-.31-2.16-.5-3.5-.5-1.2 0-2.4.15-3.5.5zm18 0c-1.1-.35-2.3-.5-3.5-.5-1.34 0-2.61.19-3.5.5V7c.89-.31 2.16-.5 3.5-.5 1.2 0 2.4.15 3.5.5v11.5z"/></svg>} onClick={onHelpOpen} />
                </div>
                
                <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-700 my-4">
                   <p className="text-[10px] font-black text-slate-500 uppercase mb-3 tracking-widest italic">Quick Controls</p>
                   <ul className="space-y-1.5 text-[9px] font-bold text-slate-400 uppercase">
                     <li className="flex justify-between"><span>WASD</span><span>Move</span></li>
                     <li className="flex justify-between"><span>Shift</span><span>Sprint</span></li>
                     <li className="flex justify-between"><span>Z / X / C</span><span>FOV Select</span></li>
                     <li className="flex justify-between"><span>F / E</span><span>Market</span></li>
                     <li className="flex justify-between"><span>ESC</span><span>Menu</span></li>
                     <li className="flex justify-between"><span>B</span><span>Hide</span></li>
                   </ul>
                </div>

                <div className="flex flex-col gap-3">
                  <a href="https://sites.google.com/view/staticquasar931/google-form" target="_blank" className="block text-center py-4 bg-amber-600/10 text-amber-500 rounded-xl font-black uppercase text-[10px] border border-amber-600/20 hover:bg-amber-600 hover:text-white transition-all">Feedback Report</a>
                  <a href="https://discord.gg/DP2hM7RRhR" target="_blank" className="block text-center py-4 bg-blue-600/10 text-blue-500 rounded-xl font-black uppercase text-[10px] border border-blue-600/20 hover:bg-blue-600 hover:text-white transition-all">Operational Intel (Discord)</a>
                </div>
              </div>
            </div>

            <div className="flex-1 px-12 flex flex-col overflow-hidden">
                <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-8">ACTIVE CONTRACTS</h3>
                <div className="flex-1 overflow-y-auto pr-4 no-scrollbar space-y-4">
                    {state.quests.map(q => (
                        <div key={q.id} className="bg-slate-800/40 border border-slate-700 p-6 rounded-2xl flex justify-between items-center group relative overflow-hidden">
                            <div className="flex-1 mr-8">
                                <h4 className="font-black text-lg text-white uppercase italic leading-none mb-1">{q.title}</h4>
                                <p className="text-[10px] text-slate-500 uppercase font-black mb-3">{q.description}</p>
                                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 transition-all duration-700" style={{width: `${Math.min(100, (q.currentCount/q.targetCount)*100)}%`}}></div>
                                </div>
                                <span className="text-[9px] font-black text-slate-400 uppercase mt-2 block">{q.currentCount} / {q.targetCount} OBJECTIVES</span>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-emerald-400 font-black text-xl mb-2">${q.reward.toLocaleString()}</span>
                                <button onClick={() => onSkipQuest(q.id)} className="bg-slate-700 px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-[9px] font-black hover:bg-rose-500">DISCARD</button>
                            </div>
                        </div>
                    ))}
                    <div className="pt-8 opacity-40">
                       <h4 className="text-[10px] font-black text-slate-600 uppercase mb-4">PENDING APPROVAL</h4>
                       {QUEST_POOL.filter(p => !state.quests.some(q => q.id === p.id) && !state.finishedQuests.some(f => f.id === p.id)).slice(0, 5).map(p => (
                          <div key={p.id} className="text-[10px] text-slate-500 font-bold uppercase mb-2 flex justify-between">
                             <span>{p.title}</span>
                             <span>Pay: ${p.reward.toLocaleString()}</span>
                          </div>
                       ))}
                    </div>
                </div>
            </div>
          </div>
        </div>
      )}

      {state.isHelpOpen && (
        <div className="absolute inset-0 bg-slate-950/98 backdrop-blur-3xl z-[100] flex items-center justify-center p-20 pointer-events-auto" onClick={onHelpOpen}>
          <div className="max-w-4xl w-full bg-slate-900 border border-slate-700 rounded-[3rem] p-16 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-center mb-8">
               <svg className="w-16 h-16 text-blue-500" fill="currentColor" viewBox="0 0 24 24"><path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59-8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/></svg>
            </div>
            <h2 className="text-5xl font-black text-white italic uppercase mb-12 border-b border-slate-800 pb-8 text-center tracking-tighter">FIELD MANUAL</h2>
            <div className="grid grid-cols-2 gap-12 text-slate-400">
                <section className="space-y-4">
                  <h4 className="text-blue-500 font-black uppercase tracking-widest border-l-4 border-blue-500 pl-4">Controls</h4>
                  <ul className="space-y-2 text-xs font-bold uppercase">
                    <li className="flex justify-between border-b border-slate-800 pb-1"><span>Movement</span><span>WASD</span></li>
                    <li className="flex justify-between border-b border-slate-800 pb-1"><span>Sprint Overdrive</span><span>Shift</span></li>
                    <li className="flex justify-between border-b border-slate-800 pb-1"><span>Micro Focus</span><span>Z</span></li>
                    <li className="flex justify-between border-b border-slate-800 pb-1"><span>Normal FOV</span><span>X</span></li>
                    <li className="flex justify-between border-b border-slate-800 pb-1"><span>Tactical View</span><span>C</span></li>
                    <li className="flex justify-between border-b border-slate-800 pb-1"><span>Open Terminal</span><span>E / F</span></li>
                    <li className="flex justify-between border-b border-slate-800 pb-1"><span>Hide Game</span><span>B</span></li>
                  </ul>
                </section>
                <section className="space-y-4">
                  <h4 className="text-emerald-500 font-black uppercase tracking-widest border-l-4 border-emerald-500 pl-4">Intel</h4>
                  <p className="text-xs leading-relaxed italic font-bold text-slate-300">• Valuble items tend to be farther from the entrance.</p>
                  <p className="text-xs leading-relaxed italic">• Extraction Van: Bank gear here to receive operational capital.</p>
                  <p className="text-xs leading-relaxed italic">• Market Square: Access while outside to purchase hardware upgrades.</p>
                  <p className="text-xs leading-relaxed italic">• Guard Detection: Contact or visual confirmation wipes current backpack.</p>
                </section>
            </div>
            <button onClick={onHelpOpen} className="mt-12 w-full py-6 bg-white text-black font-black uppercase tracking-[0.3em] rounded-2xl hover:bg-blue-500 hover:text-white transition-all shadow-xl">Back to Heist</button>
          </div>
        </div>
      )}

      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-2 pointer-events-auto">
          <button onClick={onPause} className="bg-slate-900/95 border border-slate-800 px-6 py-4 rounded-xl font-black uppercase text-[10px] hover:bg-white hover:text-black transition-all shadow-xl flex items-center gap-3">
            <svg className="w-3 h-3 text-rose-500" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
            PAUSE MENU
          </button>
          <div className="bg-slate-900/95 border border-slate-800 p-6 rounded-2xl shadow-xl border-l-4 border-l-emerald-500">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">{store.name}</p>
              <p className="text-3xl font-black text-emerald-400 tabular-nums leading-none mt-1">${state.player.cash.toLocaleString()}</p>
          </div>
        </div>

        <div className="w-80 space-y-4">
            <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 pointer-events-auto shadow-xl border-l-4 border-l-blue-500">
                <div className="flex justify-between mb-3 border-b border-slate-800 pb-2">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">BACKPACK {state.player.backpack.length}/{capacity}</span>
                    {!state.settings.showDetailedBackpack && <span className="text-[10px] font-black text-emerald-500">${Object.values(groupedBackpack).reduce((sum: number, it: any) => sum + (it.val * scannerMult * it.count), 0).toLocaleString()}</span>}
                </div>
                {state.settings.showDetailedBackpack && (
                   <div className="space-y-1.5 max-h-48 overflow-y-auto no-scrollbar">
                       {Object.entries(groupedBackpack).map(([name, data]: any) => (
                           <div key={name} className="flex justify-between text-[10px] font-black uppercase italic" style={{color: LOOT_COLORS[data.rank-1]}}>
                               <span>{data.count > 1 ? `x${data.count} ` : ''}{name}</span>
                               <span>${Math.floor(data.val * scannerMult * data.count).toLocaleString()}</span>
                           </div>
                       ))}
                       {state.player.backpack.length === 0 && <p className="text-[10px] text-slate-700 uppercase italic font-black text-center py-4">No Assets Found</p>}
                   </div>
                )}
            </div>
            
            {state.settings.showQuests && (
                <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-6 pointer-events-auto shadow-xl border-l-4 border-l-amber-500">
                    <p className="text-[10px] font-black text-blue-500 uppercase mb-4 tracking-tighter">Live Objectives</p>
                    {state.quests.slice(0, 3).map(q => (
                        <div key={q.id} className="mb-3">
                            <div className="flex justify-between text-[9px] font-black uppercase italic mb-1.5">
                                <span className="text-white truncate max-w-[120px]">{q.title}</span>
                                <span className="text-emerald-500">${q.reward.toLocaleString()}</span>
                            </div>
                            <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 transition-all duration-1000" style={{width: `${(q.currentCount / q.targetCount) * 100}%`}}></div>
                            </div>
                            <span className="text-[8px] font-bold text-slate-500 mt-1 block tracking-widest">{q.currentCount} / {q.targetCount}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

const Btn = ({label, icon, onClick, primary}: any) => (
    <button onClick={onClick} className={`w-full py-4 rounded-xl font-black uppercase text-xs tracking-widest transition-all flex items-center justify-center gap-3 ${primary ? 'bg-white text-black shadow-lg hover:scale-[1.02]' : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700 hover:text-white'}`}>
        {icon}
        {label}
    </button>
);

export default HUD;
