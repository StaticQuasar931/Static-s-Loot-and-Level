
import React from 'react';
import { GameState, Theme } from '../types';

interface SettingsProps {
  state: GameState;
  onUpdate: (settings: GameState['settings']) => void;
  onUpdatePlayerSpeed: (mult: number) => void;
  onClose: () => void;
}

const THEME_INFO = {
  midnight: "Ops Center: High contrast blue/slate profile.",
  emerald: "Terminal: Stealth-optimized green matrix palette.",
  crimson: "Emergency: High visibility warning system.",
  classic: "Industrial: Clean monochrome operational environment."
};

const SettingsUI: React.FC<SettingsProps> = ({ state, onUpdate, onUpdatePlayerSpeed, onClose }) => {
  return (
    <div className="fixed inset-0 z-[150] bg-slate-950/98 flex items-center justify-center p-8 backdrop-blur-3xl pointer-events-auto" onClick={onClose}>
      <div className="max-w-6xl w-full bg-slate-900 border border-slate-700 rounded-[3rem] p-16 shadow-2xl relative overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-16 border-b border-slate-800 pb-8">
          <h2 className="text-6xl font-black text-white uppercase italic tracking-tighter">OPERATIONS CFG</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors text-5xl">✕</button>
        </div>

        <div className="grid grid-cols-2 gap-20">
          <div className="space-y-16">
            <div className="space-y-6">
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-4 italic">
                <span className="w-10 h-[1px] bg-slate-800"></span>
                VISUAL SCHEME
                <span className="flex-1 h-[1px] bg-slate-800"></span>
              </h3>
              <div className="grid grid-cols-2 gap-6">
                  {(['midnight', 'emerald', 'crimson', 'classic'] as Theme[]).map(t => (
                      <div key={t} className="group relative">
                        <button 
                          onClick={() => onUpdate({...state.settings, theme: t})}
                          className={`w-full py-5 rounded-2xl border-2 font-black uppercase text-xs transition-all ${state.settings.theme === t ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_30px_rgba(59,130,246,0.4)]' : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-500'}`}
                        >
                            {t}
                        </button>
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-4 bg-slate-800 border border-slate-700 px-5 py-3 rounded-2xl text-[10px] font-bold text-white opacity-0 group-hover:opacity-100 transition-all pointer-events-none w-48 text-center shadow-2xl z-[200]">
                          {THEME_INFO[t]}
                        </div>
                      </div>
                  ))}
              </div>
            </div>
            <div className="space-y-8">
                <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-4 italic">
                  <span className="w-10 h-[1px] bg-slate-800"></span>
                  HUD CALIBRATION
                  <span className="flex-1 h-[1px] bg-slate-800"></span>
                </h3>
                <div className="grid grid-cols-1 gap-4">
                    <Toggle label="Active Quests" active={state.settings.showQuests} onClick={() => onUpdate({...state.settings, showQuests: !state.settings.showQuests})} tooltip="Show active objectives on your HUD." />
                    <Toggle label="Itemized List" active={state.settings.showDetailedBackpack} onClick={() => onUpdate({...state.settings, showDetailedBackpack: !state.settings.showDetailedBackpack})} tooltip="Show every individual item in your backpack list." />
                    <Toggle label="Capacity Alerts" active={state.settings.fullInvIndicator} onClick={() => onUpdate({...state.settings, fullInvIndicator: !state.settings.fullInvIndicator})} tooltip="Flash red warning when backpack is full." />
                </div>
            </div>
          </div>

          <div className="space-y-16">
            <div className="space-y-8">
                <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-4 italic">
                  <span className="w-10 h-[1px] bg-slate-800"></span>
                  OPTIC PRESETS
                  <span className="flex-1 h-[1px] bg-slate-800"></span>
                </h3>
                <div className="bg-slate-800/40 p-8 rounded-[2rem] border border-slate-800 space-y-8">
                    <FovSlider label="Preset Z: Zoom" val={state.settings.minFov} onChange={(v) => onUpdate({...state.settings, minFov: v})} min={20} max={60} />
                    <FovSlider label="Preset X: Standard" val={state.settings.normalFov} onChange={(v) => onUpdate({...state.settings, normalFov: v})} min={61} max={90} />
                    <FovSlider label="Preset C: Wide" val={state.settings.maxFov} onChange={(v) => onUpdate({...state.settings, maxFov: v})} min={91} max={170} />
                    <div className="pt-6 border-t border-slate-700">
                        <div className="flex justify-between items-end mb-2">
                           <span className="text-[10px] font-black text-blue-400 uppercase">Live FOV Adjust: {state.settings.fov}°</span>
                        </div>
                        <input type="range" min="30" max="170" value={state.settings.fov} onChange={(e) => onUpdate({...state.settings, fov: parseInt(e.target.value)})} className="w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-500" />
                    </div>
                </div>
            </div>
            <div className="space-y-6">
              <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest flex items-center gap-4 italic">
                <span className="w-10 h-[1px] bg-slate-800"></span>
                LOCOMOTION
                <span className="flex-1 h-[1px] bg-slate-800"></span>
              </h3>
              <div className="flex flex-col gap-4">
                 <div className="flex justify-between items-end">
                    <span className="text-[10px] font-bold text-slate-500 uppercase italic leading-none">Default Walking Speed</span>
                    <span className="text-xl font-bold text-white font-mono">{Math.round(state.player.userSpeedMult * 100)}%</span>
                 </div>
                 <input type="range" min="20" max="100" value={state.player.userSpeedMult * 100} onChange={(e) => onUpdatePlayerSpeed(parseInt(e.target.value)/100)} className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500" />
                 <Toggle label="Toggle Auto-Sprint" active={state.settings.autoRun} onClick={() => onUpdate({...state.settings, autoRun: !state.settings.autoRun})} tooltip="Enables maximum speed without holding SHIFT." />
              </div>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="w-full mt-12 bg-white text-black py-8 rounded-[2rem] font-black uppercase tracking-[0.4em] text-lg hover:bg-emerald-500 hover:text-white transition-all shadow-2xl">DONE</button>
      </div>
    </div>
  );
};

const Toggle = ({ label, active, onClick, tooltip }: any) => (
  <div className="group relative w-full">
    <button onClick={onClick} className={`w-full py-4 px-8 rounded-2xl border-2 font-black uppercase text-[10px] tracking-widest transition-all flex justify-between items-center ${active ? 'bg-blue-600/10 border-blue-500 text-blue-400' : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-500'}`}>
      <span>{label}</span>
      <span className={`px-3 py-1 rounded-lg text-[8px] ${active ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-900 text-slate-600'}`}>{active ? 'ENABLED' : 'DISABLED'}</span>
    </button>
    <div className="absolute right-full mr-6 top-1/2 -translate-y-1/2 bg-slate-800 border border-slate-700 px-5 py-3 rounded-2xl text-[10px] font-bold text-white opacity-0 group-hover:opacity-100 transition-all pointer-events-none w-48 text-center shadow-2xl z-[200]">
      {tooltip}
    </div>
  </div>
);

const FovSlider = ({ label, val, onChange, min, max }: any) => (
    <div className="space-y-2">
        <div className="flex justify-between items-center">
            <span className="text-[10px] font-black text-slate-500 uppercase italic leading-none">{label}</span>
            <span className="text-sm font-bold text-white font-mono">{val}°</span>
        </div>
        <input type="range" min={min} max={max} value={val} onChange={(e) => onChange(parseInt(e.target.value))} className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-400" />
    </div>
);

export default SettingsUI;
