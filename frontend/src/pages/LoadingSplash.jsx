import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSplash = () => {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col items-center justify-center font-sans">
      {/* Background Aurora overlay */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#EDE9FE]/60 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#D1FAE5]/50 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center gap-5">
        {/* Pulsating logo ring wrapper */}
        <div className="w-16 h-16 rounded-2xl bg-white/70 backdrop-blur-md border border-white/50 shadow-lg flex items-center justify-center animate-pulse">
          <span className="text-2xl">✨</span>
        </div>
        
        <div className="text-center">
          <h1 className="text-lg font-bold text-textPrimary tracking-tight heading">SocialPulse AI</h1>
          <p className="text-[10px] text-textSecondary uppercase tracking-widest mt-1 font-semibold">Turn conversations into clarity</p>
        </div>
        
        <div className="flex items-center gap-1.5 text-xs text-accentPrimary font-semibold mt-4">
          <Loader2 size={14} className="animate-spin text-accentPrimary" />
          <span>Synchronizing security workspace...</span>
        </div>
      </div>
    </div>
  );
};

export default LoadingSplash;
