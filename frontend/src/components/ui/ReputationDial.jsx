import React, { useEffect, useState } from 'react';

export const ReputationDial = ({ score = 75 }) => {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Basic count-up animation for the score value
    let start = 0;
    const end = Math.min(100, Math.max(0, score));
    if (end === 0) return;
    
    const duration = 1000; // 1s
    const stepTime = Math.abs(Math.floor(duration / end));
    
    const timer = setInterval(() => {
      start += 1;
      setAnimatedScore(start);
      if (start >= end) {
        clearInterval(timer);
      }
    }, stepTime);
    
    return () => clearInterval(timer);
  }, [score]);

  // Compute rotation of the indicator needle (0 to 180 degrees)
  const rotationAngle = (animatedScore / 100) * 180 - 90; // offset for gauge

  const getDialColor = (val) => {
    if (val < 40) return '#F87171'; // soft rose
    if (val < 70) return '#FB923C'; // warm peach
    return '#10B981'; // emerald
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-64 h-36 flex items-center justify-center overflow-hidden">
        {/* SVG gauge tracks */}
        <svg className="w-full h-full" viewBox="0 0 200 110">
          <defs>
            <linearGradient id="gauge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="50%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
          
          {/* Half circle track */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="rgba(0,0,0,0.05)"
            strokeWidth="16"
            strokeLinecap="round"
          />
          
          {/* Coloured range arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#gauge-grad)"
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray="251.2"
            strokeDashoffset={251.2 - (animatedScore / 100) * 251.2}
            className="transition-all duration-1000 ease-out"
          />
          
          {/* Center pivot point pin */}
          <circle cx="100" cy="100" r="6" fill="#1A1A2E" />
          
          {/* Indicator Needle */}
          <line
            x1="100"
            y1="100"
            x2="100"
            y2="30"
            stroke="#1A1A2E"
            strokeWidth="3.5"
            strokeLinecap="round"
            transform={`rotate(${rotationAngle} 100 100)`}
            className="transition-transform duration-1000 ease-out origin-bottom"
          />
        </svg>
        
        {/* Score display layout inside center */}
        <div className="absolute bottom-0 flex flex-col items-center">
          <span className="text-4xl font-extrabold font-mono text-textPrimary leading-none" style={{ color: getDialColor(animatedScore) }}>
            {animatedScore}
          </span>
          <span className="text-[10px] text-textSecondary uppercase tracking-wider font-semibold mt-1">
            Reputation Index
          </span>
        </div>
      </div>
      
      {/* Dial Legends indicator */}
      <div className="flex justify-between w-60 text-[10px] text-textSecondary font-bold px-2 mt-2">
        <span className="text-sentimentNegative">CRITICAL</span>
        <span className="text-accentTertiary">NEUTRAL</span>
        <span className="text-sentimentPositive">EXCELLENT</span>
      </div>
    </div>
  );
};

export default ReputationDial;
