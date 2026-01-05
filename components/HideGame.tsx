
import React, { useEffect, useState } from 'react';

interface HideGameProps {
  onResume: () => void;
}

const HideGame: React.FC<HideGameProps> = ({ onResume }) => {
  const [progress, setProgress] = useState(65);

  useEffect(() => {
    const intv = setInterval(() => {
        setProgress(p => (p < 99 ? p + 0.05 : 99));
    }, 1000);
    return () => clearInterval(intv);
  }, []);

  return (
    <div className="fixed inset-0 z-[2000] bg-[#f1f3f4] flex items-center justify-center font-sans pointer-events-auto select-none" onClick={onResume}>
      <div className="max-w-md w-full text-center px-12" onClick={e => e.stopPropagation()}>
        <div className="w-16 h-16 border-[5px] border-slate-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-10"></div>
        <h1 className="text-[28px] font-normal text-[#202124] mb-4">Updating your device...</h1>
        <p className="text-[14px] text-[#5f6368] mb-12 leading-relaxed px-4">
            Please do not turn off your device. This may take a few minutes. 
            Your administrator is securing institutional credentials and syncing local data.
        </p>
        <div className="w-full bg-[#dadce0] h-1.5 rounded-full overflow-hidden">
            <div className="bg-[#1a73e8] h-full transition-all duration-1000" style={{width: `${progress}%`}}></div>
        </div>
        <div className="mt-6 flex justify-between text-[11px] font-medium text-[#70757a]">
            <span>Version 122.0.6261.121</span>
            <span>{Math.floor(progress)}% complete</span>
        </div>
        <div className="mt-24 opacity-0 cursor-default" onClick={onResume}>Resume Heist</div>
      </div>
      
      {/* Bottom shelf mimicry */}
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-[#f1f3f4] border-t border-[#dadce0] flex items-center px-6 gap-4">
        <div className="w-6 h-6 rounded-full bg-[#dadce0]"></div>
        <div className="w-24 h-4 bg-[#dadce0] rounded-full"></div>
        <div className="flex-1"></div>
        <div className="w-16 h-4 bg-[#dadce0] rounded-full"></div>
      </div>
    </div>
  );
};

export default HideGame;
