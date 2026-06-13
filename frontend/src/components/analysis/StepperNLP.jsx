import React from 'react';
import { Check, Loader, Activity, Settings, RefreshCw, Scissors, Sparkles, Filter, Database, FileInput } from 'lucide-react';

export const StepperNLP = ({ activeStep = 0, isProcessing = false }) => {
  const steps = [
    { title: 'Text Ingestion', desc: 'Acquire raw character payload', icon: FileInput },
    { title: 'Data Cleaning', desc: 'Remove HTML, URLs, & emojis', icon: Scissors },
    { title: 'Normalization', desc: 'Unicode decay & case folding', icon: RefreshCw },
    { title: 'Tokenization', desc: 'Segment text into word arrays', icon: Settings },
    { title: 'Stopword Filter', desc: 'Discard high-frequency noise', icon: Filter },
    { title: 'Lemmatization', desc: 'Stem tokens to base dictionary forms', icon: Scissors },
    { title: 'Vectorization', desc: 'Compute TF-IDF term weights', icon: Database },
    { title: 'Model Inference', desc: 'Classify text sentiments', icon: Activity },
    { title: 'Calibration', desc: 'Calibrate confidence & emotions', icon: Sparkles }
  ];

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between border-b border-black/5 pb-2.5 mb-2">
        <h3 className="text-sm font-bold text-textPrimary heading flex items-center gap-2">
          <span>NLP Processing Pipeline</span>
          {isProcessing && <Loader size={14} className="animate-spin text-accentPrimary" />}
        </h3>
        <span className="text-[10px] text-textSecondary bg-black/5 px-2 py-0.5 rounded font-medium">
          {isProcessing ? `Step ${activeStep}/9 active` : 'Ready'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {steps.map((step, idx) => {
          const stepNum = idx + 1;
          const isDone = stepNum < activeStep;
          const isActive = stepNum === activeStep;
          const isPending = stepNum > activeStep;
          
          const Icon = step.icon;
          
          let borderStyle = 'border-black/5 bg-white/50 text-textSecondary';
          let iconStyle = 'bg-black/5 text-textSecondary';
          
          if (isDone) {
            borderStyle = 'border-accentSecondary/20 bg-accentSecondary/5 text-textPrimary';
            iconStyle = 'bg-accentSecondary/15 text-accentSecondary';
          } else if (isActive) {
            borderStyle = 'border-accentPrimary/40 bg-accentPrimary/5 text-textPrimary ring-2 ring-accentPrimary/10 animate-pulse';
            iconStyle = 'bg-accentPrimary/20 text-accentPrimary';
          }

          return (
            <div 
              key={step.title}
              className={`p-3 rounded-xl border flex gap-3 text-left transition-all duration-300 ${borderStyle}`}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${iconStyle}`}>
                {isDone ? <Check size={16} className="text-sentimentPositive" /> : <Icon size={16} />}
              </div>
              <div className="flex flex-col justify-center min-w-0">
                <p className="text-[11px] font-bold truncate leading-tight">{step.title}</p>
                <p className="text-[9px] text-textSecondary leading-normal mt-0.5 truncate">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StepperNLP;
