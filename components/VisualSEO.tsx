
import React, { useEffect, useState } from 'react';
import { GameState } from '../types';

const FORM = {
  src: "https://cdn.jsdelivr.net/gh/StaticQuasar931/Images@main/GoogleForm.png",
  alt: "Feedback Form",
  link: "https://sites.google.com/view/staticquasar931/google-form"
};
const DISCORD = {
  src: "https://cdn.jsdelivr.net/gh/StaticQuasar931/Images@main/Join_Our_DC_StaticQuassar931_lcplrf.png",
  alt: "Join Discord",
  link: "https://discord.gg/DP2hM7RRhR"
};
const INSTA = {
  src: "https://cdn.jsdelivr.net/gh/StaticQuasar931/Images@main/Follow-us--IG",
  alt: "Follow IG",
  link: "https://www.instagram.com/freeschoolgamepage/"
};
const ROTATION = [FORM, DISCORD, INSTA];

interface VisualSEOProps {
  gameState: GameState;
}

const VisualSEO: React.FC<VisualSEOProps> = ({ gameState }) => {
  const [showMenu, setShowMenu] = useState(true);
  const [rotationIdx, setRotationIdx] = useState(0);
  const [slideState, setSlideState] = useState<'in' | 'out' | 'hidden'>('hidden');
  const [globalHidden, setGlobalHidden] = useState(false);

  const isVisible = !gameState.isHideGameMode && (gameState.isPaused || gameState.isShopOpen);

  useEffect(() => {
    let seq: string[] = [];
    const target = ["y", "u", "i"];
    const handleKeyDown = (e: KeyboardEvent) => {
      seq.push(e.key.toLowerCase());
      if (seq.length > 3) seq.shift();
      if (seq.join("") === target.join("")) {
        setGlobalHidden(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const cycle = async () => {
      if (!isMounted) return;
      setSlideState('in');
      await new Promise(r => setTimeout(r, 7000));
      if (!isMounted) return;
      setSlideState('out');
      await new Promise(r => setTimeout(r, 2000));
      if (!isMounted) return;
      setSlideState('hidden');
      await new Promise(r => setTimeout(r, 20000));
      if (!isMounted) return;
      setRotationIdx(prev => (prev + 1) % ROTATION.length);
      cycle();
    };
    cycle();
    return () => { isMounted = false; };
  }, []);

  if (globalHidden || !isVisible) return null;

  return (
    <>
      {showMenu && (
        <div id="staticMenu" className="!bg-slate-900/98 !border-slate-700 shadow-2xl">
          <a href="https://sites.google.com/view/staticquasar931/gm3z" target="_blank" rel="noopener" className="!text-blue-400 font-black">Play More Unblocked Games by Static</a>
          <span id="closeStaticMenu" title="Hide Terminal" onClick={() => setShowMenu(false)} className="!text-rose-500 ml-4 border-rose-900/30 cursor-pointer">✕</span>
        </div>
      )}

      <div 
        id="staticSlideMenu" 
        className={slideState === 'in' ? 'slide-in' : slideState === 'out' ? 'slide-out' : ''}
        style={{ pointerEvents: slideState === 'in' ? 'auto' : 'none', opacity: slideState === 'hidden' ? 0 : 1 }}
      >
        <a href={ROTATION[rotationIdx].link} target="_blank" rel="noopener">
          <img src={ROTATION[rotationIdx].src} alt={ROTATION[rotationIdx].alt} style={{ backgroundColor: 'transparent' }} />
        </a>
      </div>
    </>
  );
};

export default VisualSEO;
