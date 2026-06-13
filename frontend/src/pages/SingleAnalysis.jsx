import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layout } from '../components/layout/Layout';
import { StepperNLP } from '../components/analysis/StepperNLP';
import { SentimentPulseRing } from '../components/ui/SentimentPulseRing';
import { sentimentColors, emotionIcons } from '../utils/sentimentColors';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Sparkles, ArrowRight, RefreshCw, Layers, Sliders, Timer, Zap } from 'lucide-react';
import useStore from '../store/store';

export const SingleAnalysis = () => {
  const [text, setText] = useState('');
  const [model, setModel] = useState('logistic_regression');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [result, setResult] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);
  
  const addAnalysisToHistory = useStore((state) => state.addAnalysisToHistory);

  const triggerAnalysis = async () => {
    if (!text.trim()) {
      toast.error('Please input text content for sentiment analysis.');
      return;
    }
    
    setIsProcessing(true);
    setResult(null);
    setIsFlipped(false);
    
    // Simulate animated pipeline stepper delays
    for (let step = 1; step <= 9; step++) {
      setActiveStep(step);
      // Wait a fraction of a second to show animations
      await new Promise(resolve => setTimeout(resolve, step === 8 || step === 9 ? 350 : 180));
    }
    
    try {
      const res = await api.post('/analysis/single', { text, model });
      if (res.success && res.data) {
        setResult(res.data);
        addAnalysisToHistory(res.data);
        setIsFlipped(true); // Flip card to show results
        toast.success('Text analysis complete!');
      }
    } catch (err) {
      toast.error(err.message || 'Sentiment analysis failed.');
    } finally {
      setIsProcessing(false);
      setActiveStep(0);
    }
  };

  const clearForm = () => {
    setText('');
    setIsFlipped(false);
    setResult(null);
  };

  const colors = result ? (sentimentColors[result.sentiment] || sentimentColors.neutral) : sentimentColors.neutral;

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        {/* Title Header */}
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">Single NLP Sentiment Analysis</h1>
          <p className="text-xs text-textSecondary mt-1">Ingest custom paragraphs or customer complaints and process them real-time.</p>
        </div>

        {/* Content dual panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Inputs */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="glass-card p-6 border border-black/5 flex flex-col gap-4 text-left">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Social Text Input</label>
                <textarea
                  placeholder="Paste or write customer feedback, social reviews, or mentions here... (minimum 5 words recommended)"
                  className="w-full h-40 p-4 text-xs glass-input outline-none resize-none leading-relaxed"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  disabled={isProcessing}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                {/* Model selector */}
                <div className="flex flex-col gap-1.5 w-full sm:w-1/2">
                  <label className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Sentiment Model</label>
                  <select
                    className="w-full px-3 py-2.5 text-xs glass-input outline-none cursor-pointer"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    disabled={isProcessing}
                  >
                    <option value="logistic_regression">Logistic Regression (Fast)</option>
                    <option value="naive_bayes">Naive Bayes (Statistical)</option>
                    <option value="svm">Support Vector Machine (Boundary)</option>
                    <option value="random_forest">Random Forest (Tree Ensemble)</option>
                    <option value="transformer">RoBERTa Transformer (DL NLP)</option>
                  </select>
                </div>

                <div className="flex gap-2 w-full sm:w-auto mt-4 sm:mt-0">
                  <button
                    onClick={clearForm}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-black/5 hover:bg-black/10 rounded-xl text-xs font-bold transition-all border border-black/5 text-textSecondary flex items-center justify-center gap-1.5"
                    disabled={isProcessing}
                  >
                    <RefreshCw size={14} />
                    <span>Reset</span>
                  </button>
                  
                  <button
                    onClick={triggerAnalysis}
                    className="flex-1 sm:flex-initial px-6 py-2.5 bg-accentPrimary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
                    disabled={isProcessing}
                  >
                    {isProcessing ? 'Processing...' : 'Run Pipeline'}
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Stepper display */}
            <div className="glass-card p-6 border border-black/5">
              <StepperNLP activeStep={activeStep} isProcessing={isProcessing} />
            </div>
          </div>

          {/* Right Panel: Flipping Card Result */}
          <div className="lg:col-span-5 perspective-1000 min-h-[480px]">
            <div className="w-full h-full relative duration-700 preserve-3d" style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)', minHeight: '480px' }}>
              
              {/* Card Front: Idle layout */}
              <div className="absolute inset-0 backface-hidden glass-card p-8 border border-black/5 flex flex-col items-center justify-center text-center gap-5 bg-white/70">
                <div className="w-16 h-16 rounded-full bg-accentPrimary/5 border border-accentPrimary/20 flex items-center justify-center text-accentPrimary">
                  <Sparkles size={28} className="animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-textPrimary leading-none">Awaiting NLP Run</h3>
                  <p className="text-xs text-textSecondary leading-relaxed max-w-xs mt-3">
                    Input your review content on the left panel and click 'Run Pipeline' to see the detailed polarity matrix, sentiment pulse, and keyword details.
                  </p>
                </div>
              </div>

              {/* Card Back: Results display */}
              <div 
                className="absolute inset-0 backface-hidden glass-card p-6 border border-black/5 flex flex-col justify-between text-left rotate-y-180 bg-white/95"
                style={{ backfaceVisibility: 'hidden' }}
              >
                {result && (
                  <>
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-black/5 pb-3">
                      <div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${colors.badge}`}>
                          {result.sentiment}
                        </span>
                        <p className="text-[9px] text-textSecondary font-mono mt-1 font-semibold uppercase">
                          Model: {result.model_used.replace('_', ' ')}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-[10px] text-textSecondary font-semibold">
                        <Timer size={12} />
                        <span>{result.processing_ms} ms</span>
                      </div>
                    </div>

                    {/* Radial confidence circle */}
                    <div className="flex items-center justify-center my-4">
                      <SentimentPulseRing sentiment={result.sentiment} confidence={result.confidence} size={110} />
                    </div>

                    {/* Metrics row */}
                    <div className="grid grid-cols-2 gap-4 border-y border-black/5 py-3.5 my-1">
                      <div className="text-left">
                        <p className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Polarity</p>
                        <p className="text-sm font-bold text-textPrimary font-mono mt-1">{result.polarity.toFixed(3)}</p>
                        <div className="w-full bg-black/5 h-1.5 rounded-full mt-2 overflow-hidden">
                          <div 
                            className="bg-accentPrimary h-full" 
                            style={{ width: `${((result.polarity + 1) / 2) * 100}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-left">
                        <p className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Subjectivity</p>
                        <p className="text-sm font-bold text-textPrimary font-mono mt-1">{result.subjectivity.toFixed(3)}</p>
                        <div className="w-full bg-black/5 h-1.5 rounded-full mt-2 overflow-hidden">
                          <div 
                            className="bg-accentTertiary h-full" 
                            style={{ width: `${result.subjectivity * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Detected Emotion */}
                    <div className="text-left my-2">
                      <p className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Primary Emotion</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-2xl animate-bounce">
                          {emotionIcons[result.emotion]?.emoji || '😐'}
                        </span>
                        <span className={`text-xs font-bold capitalize ${emotionIcons[result.emotion]?.color || 'text-slate-400'}`}>
                          {result.emotion}
                        </span>
                      </div>
                    </div>

                    {/* Keywords cloud pill cloud */}
                    <div className="text-left mt-2">
                      <p className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Extracted Keywords</p>
                      <div className="flex flex-wrap gap-1.5 mt-2.5 max-h-24 overflow-y-auto">
                        {Object.entries(result.keywords).map(([kw, w]) => (
                          <span 
                            key={kw}
                            className="px-2 py-0.5 bg-black/5 border border-black/5 text-[10px] text-textSecondary rounded font-medium"
                          >
                            {kw} <span className="opacity-60 text-[9px] font-mono">({Math.round(w * 100)}%)</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SingleAnalysis;
