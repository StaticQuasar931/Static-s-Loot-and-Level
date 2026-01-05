
import React, { useState } from 'react';
import { GameState } from '../types';

interface AdminUIProps {
  state: GameState;
  onCodeSuccess: () => void;
  onClose: () => void;
  onUpdateCheats: (cheats: GameState['cheats']) => void;
  onLock: () => void;
  onGrantCash: (amt: number) => void;
  onMaxUpgrades: () => void;
}

const AdminUI: React.FC<AdminUIProps> = ({ state, onCodeSuccess, onClose, onUpdateCheats, onLock, onGrantCash, onMaxUpgrades }) => {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const handleEnter = () => {
    if (pin === "5278") { onCodeSuccess(); setPin(""); }
    else { setError(true); setPin(""); setTimeout(() => setError(false), 500); }
  };

  if (state.isAdminMenuOpen) {
    return (
      <div className="fixed inset-0 z-[200] bg-slate-950/98 flex items-center justify-center p-8 backdrop-blur-3xl pointer-events-auto" onClick={onClose}>
        <div className="max-w-4xl w-full bg-slate-900 border border-slate-700 rounded-[3rem] p-16 shadow-2xl relative overflow-hidden" onClick={e => e.stopPropagation()}>
          <h2 className="text-4xl font-black italic uppercase mb-12 border-b border-slate-800 pb-4">Admin Override</h2>
          <div className="grid grid-cols-2 gap-12">
            <div className="space-y-8">
              <CheatToggle label="God Mode" active={state.cheats.godMode} onClick={() => onUpdateCheats({...state.cheats, godMode: !state.cheats.godMode})} tooltip="Immune to guards" />
              <CheatToggle label="Speed Hack" active={state.cheats.speedBoost} onClick={() => onUpdateCheats({...state.cheats, speedBoost: !state.cheats.speedBoost})} tooltip="4x Base speed" />
              <CheatToggle label="Free Gear" active={state.cheats.freeShopping} onClick={() => onUpdateCheats({...state.cheats, freeShopping: !state.cheats.freeShopping})} tooltip="Upgrades cost $0" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => onGrantCash(1000000)} className="bg-slate-800 border border-slate-700 py-6 rounded-2xl text-white font-black uppercase text-xs hover:bg-emerald-600 transition-all">+1M Cash</button>
              <button onClick={() => onGrantCash(50000000)} className="bg-slate-800 border border-slate-700 py-6 rounded-2xl text-white font-black uppercase text-xs hover:bg-emerald-600 transition-all">+50M Cash</button>
              <button onClick={onMaxUpgrades} className="col-span-2 bg-blue-600 border border-blue-400 py-6 rounded-2xl text-white font-black uppercase text-xs hover:scale-105 transition-all">Unlock All Tiers</button>
              <button onClick={onLock} className="col-span-2 bg-rose-600/10 text-rose-500 py-4 rounded-xl font-black uppercase text-[10px] mt-12 border border-rose-600/20">Wipe Authorization</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950/80 flex items-center justify-center backdrop-blur-sm pointer-events-auto" onClick={onClose}>
      <div className={`bg-slate-900 border-4 ${error ? 'border-rose-500' : 'border-slate-800'} p-12 rounded-[3rem] shadow-2xl w-[400px] flex flex-col items-center gap-10`} onClick={e => e.stopPropagation()}>
        <div className="text-center">
          <h3 className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Authorization</h3>
          <a href="https://discord.gg/DP2hM7RRhR" target="_blank" className="text-[10px] text-blue-500 uppercase font-black hover:underline">Get Codes on Discord</a>
          <div className="flex gap-4 justify-center mt-6">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className={`w-5 h-5 rounded-full border-2 ${pin.length > i ? 'bg-blue-500 border-blue-500' : 'border-slate-800'}`}></div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 w-full">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => (
            <button key={n} onClick={() => setPin(p => (p.length < 4 ? p + n : p))} className="h-14 bg-slate-800 rounded-xl text-2xl font-black text-white hover:bg-slate-700">{n}</button>
          ))}
          <button onClick={() => setPin("")} className="h-14 bg-slate-800/50 rounded-xl text-xs font-black text-rose-500">CLR</button>
          <button onClick={handleEnter} className="h-14 bg-blue-600 rounded-xl text-xs font-black text-white hover:bg-blue-500">ENTER</button>
        </div>
      </div>
    </div>
  );
};

const CheatToggle = ({ label, active, onClick, tooltip }: any) => (
  <button onClick={onClick} className={`w-full group relative flex justify-between items-center p-6 rounded-2xl border-2 transition-all ${active ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
    <span className="text-sm font-black uppercase italic">{label}</span>
    <span className="text-[10px] font-black">{active ? 'ON' : 'OFF'}</span>
    <div className="absolute left-full ml-4 bg-slate-800 px-3 py-1 rounded text-[8px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">{tooltip}</div>
  </button>
);

export default AdminUI;
