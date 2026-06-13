import React from 'react';
import { sentimentColors } from '../../utils/sentimentColors';

export const SentimentPulseRing = ({ sentiment = 'neutral', confidence = 0.85, size = 120 }) => {
  const currentColors = sentimentColors[sentiment] || sentimentColors.neutral;
  const radius = size * 0.4;
  const strokeWidth = size * 0.08;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, confidence * 100));
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  return (
    <div className="relative flex items-center justify-center" style={{ width: size + 20, height: size + 20 }}>
      {/* Outer pulsating radial ring */}
      <div 
        className={`absolute rounded-full border-4 ${currentColors.border} ${currentColors.pulseClass}`}
        style={{ 
          width: size - 4, 
          height: size - 4,
          opacity: 0.7 
        }} 
      />
      
      {/* Inner SVG Progress Circle */}
      <svg width={size} height={size} className="transform -rotate-95 z-10">
        {/* Track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(0,0,0,0.03)"
          strokeWidth={strokeWidth}
        />
        {/* Active progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={currentColors.accent}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      
      {/* Center Text displaying confidence percentage */}
      <div className="absolute flex flex-col items-center justify-center z-15">
        <span className="text-xl font-bold font-mono text-textPrimary leading-none">
          {Math.round(percentage)}%
        </span>
        <span className="text-[9px] uppercase tracking-wider font-semibold text-textSecondary mt-1">
          Conf
        </span>
      </div>
    </div>
  );
};

export default SentimentPulseRing;
