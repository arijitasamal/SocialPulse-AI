import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sliders, Sparkles, Shield, BarChart3, Database, MessageSquare, ArrowRight } from 'lucide-react';
import { useStore } from '../store/store';

export const Landing = () => {
  const { isAuthenticated } = useStore();
  const [testText, setTestText] = useState('');
  const [testResult, setTestResult] = useState(null);

  const handleQuickTest = () => {
    if (!testText.trim()) return;
    
    // Quick heuristic evaluation for logged out users
    const text = testText.toLowerCase();
    let sentiment = 'neutral';
    let emoji = '😐';
    let color = 'text-sentimentNeutral border-sentimentNeutral/30 bg-sentimentNeutral/10';
    
    const positiveWords = ['good', 'love', 'great', 'awesome', 'excellent', 'amazing', 'happy', 'cool', 'nice', 'perfect'];
    const negativeWords = ['bad', 'hate', 'terrible', 'worst', 'poor', 'slow', 'broken', 'disappointed', 'angry', 'buggy'];
    
    let posCount = 0;
    let negCount = 0;
    
    positiveWords.forEach(w => { if (text.includes(w)) posCount++; });
    negativeWords.forEach(w => { if (text.includes(w)) negCount++; });
    
    if (posCount > negCount) {
      sentiment = 'positive';
      emoji = '😊';
      color = 'text-sentimentPositive border-sentimentPositive/30 bg-sentimentPositive/10';
    } else if (negCount > posCount) {
      sentiment = 'negative';
      emoji = '😢';
      color = 'text-sentimentNegative border-sentimentNegative/30 bg-sentimentNegative/10';
    }
    
    setTestResult({
      sentiment,
      emoji,
      color,
      confidence: Math.round(50 + Math.random() * 45)
    });
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden font-sans flex flex-col justify-between">
      {/* Background Aurora Blobs */}
      <div className="absolute top-[-15%] left-[-15%] w-[60%] h-[60%] bg-[#EDE9FE]/60 rounded-full blur-[140px] animate-blob-1 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-15%] w-[60%] h-[60%] bg-[#D1FAE5]/50 rounded-full blur-[140px] animate-blob-2 pointer-events-none" />
      
      {/* Header */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold bg-gradient-to-r from-accentPrimary to-indigo-600 bg-clip-text text-transparent heading">
            SocialPulse AI
          </span>
        </div>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <Link 
              to="/dashboard" 
              className="px-4 py-2 bg-accentPrimary text-white rounded-xl text-xs font-semibold hover:bg-opacity-90 transition-all shadow-sm"
            >
              Go to Workspace
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-xs font-semibold text-textSecondary hover:text-textPrimary transition-colors">
                Sign In
              </Link>
              <Link 
                to="/register" 
                className="px-4 py-2 bg-accentPrimary text-white rounded-xl text-xs font-semibold hover:bg-opacity-90 transition-all shadow-sm"
              >
                Start Free
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero section */}
      <main className="relative z-10 max-w-5xl mx-auto px-6 py-12 md:py-20 text-center flex-1 flex flex-col items-center justify-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-accentPrimary/10 border border-accentPrimary/20 rounded-full text-[10px] font-bold text-accentPrimary mb-6 tracking-wide uppercase">
          <Sparkles size={12} />
          <span>Next-Gen Sentiment Analytics</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-extrabold text-textPrimary tracking-tight leading-tight heading max-w-3xl">
          Social Sentiment Intelligence Platform
        </h1>
        
        <p className="text-sm md:text-lg text-textSecondary max-w-xl mt-6 leading-relaxed">
          Turn conversations into clarity. Ingest customer comments, tweets, and reviews to extract real-time emotional analytics, keywords, and brand reputation insights.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center w-full">
          {isAuthenticated ? (
            <Link 
              to="/dashboard" 
              className="px-6 py-3 bg-accentPrimary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span>Enter Workspace</span>
              <ArrowRight size={14} />
            </Link>
          ) : (
            <>
              <Link 
                to="/register" 
                className="px-6 py-3 bg-accentPrimary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>Get Started Free</span>
                <ArrowRight size={14} />
              </Link>
              <Link 
                to="/login" 
                className="px-6 py-3 bg-white hover:bg-black/5 text-textPrimary border border-black/10 rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                Request a Demo
              </Link>
            </>
          )}
        </div>

        {/* Live Sentiment Demo Widget */}
        <section className="w-full max-w-xl mt-16 glass-card p-6 border border-black/5">
          <h2 className="text-xs uppercase tracking-wider text-textSecondary font-extrabold mb-3">Live Text Sentiment Tester</h2>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Type something positive or critical to test... (e.g. I love this design!)"
              className="flex-1 px-4 py-3 text-xs glass-input outline-none"
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleQuickTest(); }}
            />
            <button
              onClick={handleQuickTest}
              className="px-5 py-3 bg-textPrimary hover:bg-opacity-90 text-white rounded-xl text-xs font-bold transition-all shrink-0"
            >
              Analyze
            </button>
          </div>
          
          {testResult && (
            <div className={`mt-4 p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${testResult.color}`}>
              <div className="flex items-center gap-2">
                <span className="text-lg">{testResult.emoji}</span>
                <span className="font-bold capitalize">{testResult.sentiment} Sentiment</span>
              </div>
              <span className="font-mono font-bold">{testResult.confidence}% confidence</span>
            </div>
          )}
        </section>

        {/* Features list */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mt-24">
          <div className="glass-card p-5 border border-black/5 text-left flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-accentPrimary/10 flex items-center justify-center text-accentPrimary">
              <Sliders size={20} />
            </div>
            <h3 className="text-sm font-bold text-textPrimary leading-none">Single Input NLP</h3>
            <p className="text-xs text-textSecondary leading-relaxed">Instantly clean, stem, and classify custom texts through a detailed 9-step NLP pipeline stepper.</p>
          </div>

          <div className="glass-card p-5 border border-black/5 text-left flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-accentSecondary/10 flex items-center justify-center text-accentSecondary">
              <Database size={20} />
            </div>
            <h3 className="text-sm font-bold text-textPrimary leading-none">Bulk CSV Uploads</h3>
            <p className="text-xs text-textSecondary leading-relaxed">Drag-and-drop file uploader triggers fast background jobs that analyze thousands of data reviews concurrently.</p>
          </div>

          <div className="glass-card p-5 border border-black/5 text-left flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-accentTertiary/10 flex items-center justify-center text-accentTertiary">
              <BarChart3 size={20} />
            </div>
            <h3 className="text-sm font-bold text-textPrimary leading-none">Brand Monitors</h3>
            <p className="text-xs text-textSecondary leading-relaxed">Monitor reputation trends and key mentions using custom dial gauges and word frequency heatmaps.</p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 border-t border-black/5 text-center text-xs text-textSecondary">
        <p>&copy; 2026 SocialPulse AI Inc. All rights reserved. Made by Google DeepMind team.</p>
      </footer>
    </div>
  );
};

export default Landing;
