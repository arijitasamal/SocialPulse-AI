import React from 'react';

export const FrostedTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/85 backdrop-blur-lg border border-white/60 shadow-lg p-3.5 rounded-2xl text-xs font-sans">
        <p className="font-semibold text-textPrimary mb-1.5 border-b border-black/5 pb-1">{label}</p>
        <div className="flex flex-col gap-1">
          {payload.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                {item.color && (
                  <div 
                    className="w-2.5 h-2.5 rounded-full" 
                    style={{ backgroundColor: item.color }} 
                  />
                )}
                <span className="text-textSecondary font-medium">{item.name}:</span>
              </div>
              <span className="font-bold font-mono text-textPrimary">
                {typeof item.value === 'number' && item.name.toLowerCase().includes('polarity') 
                  ? item.value.toFixed(3) 
                  : item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export default FrostedTooltip;
