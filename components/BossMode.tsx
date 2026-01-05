
import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const INITIAL_DATA = Array.from({ length: 30 }, (_, i) => ({
  time: `${i < 10 ? '0' : ''}${i}:00`,
  val: 1200 + Math.random() * 800,
  vol: 15 + Math.random() * 25
}));

const BossMode: React.FC = () => {
  const [data, setData] = useState(INITIAL_DATA);
  const [logs, setLogs] = useState<string[]>(["Academic Gateway established...", "Authenticating user: SCHOOL_CLIENT_V4", "Session secured via institutional VPN."]);

  useEffect(() => {
    const intv = setInterval(() => {
      setData(prev => {
        const last = prev[prev.length - 1];
        const nextTime = (parseInt(last.time) + 1) % 24;
        const timeStr = `${nextTime < 10 ? '0' : ''}${nextTime}:00`;
        return [...prev.slice(1), {
          time: timeStr,
          val: last.val + (Math.random() - 0.5) * 120,
          vol: 15 + Math.random() * 25
        }];
      });
      if (Math.random() > 0.85) {
        const newLog = `METRIC [${new Date().toLocaleTimeString()}]: Stochastic variance within predicted bounds.`;
        setLogs(prev => [newLog, ...prev.slice(0, 6)]);
      }
    }, 2500);
    return () => clearInterval(intv);
  }, []);

  return (
    <div className="fixed inset-0 z-[1000] bg-white text-slate-900 selection:bg-blue-100 overflow-hidden font-sans">
      <div className="h-full flex flex-col">
        {/* Navigation Bar */}
        <nav className="h-16 bg-slate-100 border-b border-slate-300 px-8 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="text-xl font-serif font-black tracking-tighter text-slate-800">INTER-UNI RESEARCH PORTAL</div>
            <div className="flex gap-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <span>Home</span>
              <span className="text-blue-600 border-b-2 border-blue-600">Active Datasets</span>
              <span>Archives</span>
              <span>Methodology</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-slate-300"></div>
            <div className="text-[10px] font-black uppercase text-slate-600">Dr. Researcher</div>
          </div>
        </nav>

        <div className="flex-1 p-10 grid grid-cols-12 gap-10">
          <div className="col-span-8 space-y-8">
            <div className="p-8 border-2 border-slate-100 rounded-3xl bg-slate-50">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-serif font-bold text-slate-800 italic">Advanced Macroeconomic Yield Projections (Q4)</h2>
                <div className="flex gap-2 items-center">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-[9px] font-black uppercase text-slate-400">Live feed authenticated</span>
                </div>
              </div>
              <div className="h-[450px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="yieldColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="val" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#yieldColor)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
              <h3 className="text-xs font-black uppercase text-slate-400 mb-4 tracking-widest">Research Abstract</h3>
              <p className="text-slate-600 text-sm leading-relaxed font-serif italic">
                The current simulation environment leverages multi-threaded stochastic calculus to determine the likely outcomes of fiscal intervention in decentralized liquidity pools. Preliminary data points to a sustained volatility curve that requires manual oversight and continuous algorithmic monitoring to prevent systemic failure.
              </p>
            </div>
          </div>

          <div className="col-span-4 space-y-8">
            <div className="bg-slate-900 text-slate-50 p-8 rounded-3xl shadow-xl h-[400px] overflow-hidden flex flex-col font-mono">
              <div className="text-[10px] font-black uppercase text-slate-500 mb-4 border-b border-slate-800 pb-2">Diagnostic_Output</div>
              <div className="flex-1 space-y-3 overflow-hidden text-[11px]">
                {logs.map((l, i) => (
                  <p key={i} className={i === 0 ? 'text-blue-400' : 'text-slate-400'}>{l}</p>
                ))}
              </div>
            </div>

            <div className="border border-slate-200 p-8 rounded-3xl space-y-4">
              <h3 className="text-[10px] font-black uppercase text-slate-400">Session Controls</h3>
              <div className="space-y-3">
                <div className="h-2 bg-slate-100 rounded-full w-full"></div>
                <div className="h-2 bg-slate-100 rounded-full w-3/4"></div>
                <div className="h-2 bg-slate-100 rounded-full w-1/2"></div>
              </div>
              <p className="text-[9px] font-bold text-slate-400 pt-4 uppercase tracking-tighter italic">Note: Pressing SPACE will terminate the current academic session and return you to the active simulation environment.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BossMode;
