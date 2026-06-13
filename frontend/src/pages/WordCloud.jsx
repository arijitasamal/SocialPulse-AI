import React, { useEffect, useState, useRef } from 'react';
import { Layout } from '../components/layout/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Loader, CloudRain, AlertCircle } from 'lucide-react';
import { sentimentColors } from '../utils/sentimentColors';

// Canvas drawing helper function implementing Fermat's Spiral positioning
const drawCanvasWordCloud = (canvas, words, accentColor) => {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  // Set physical drawing size matching high DPI
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * 2;
  canvas.height = rect.height * 2;
  
  const w = canvas.width;
  const h = canvas.height;
  
  ctx.clearRect(0, 0, w, h);
  ctx.scale(2, 2); // Scale matching high DPI rendering
  
  const widthNorm = rect.width;
  const heightNorm = rect.height;
  
  if (words.length === 0) {
    ctx.fillStyle = '#64748B';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No extracted tags available', widthNorm / 2, heightNorm / 2);
    return;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Sort words by count to place largest in center
  const sortedWords = [...words].sort((a, b) => b.value - a.value);
  const maxVal = sortedWords[0]?.value || 1;

  sortedWords.forEach((word, idx) => {
    // Font scale mapping (12px to 32px)
    const fontSize = 11 + (word.value / maxVal) * 21;
    ctx.font = `bold ${fontSize}px "DM Sans", sans-serif`;
    ctx.fillStyle = accentColor;
    
    // Spiral mapping
    const angle = idx * 0.75;
    const radius = idx * 7.5 + 10;
    const x = widthNorm / 2 + Math.cos(angle) * radius;
    const y = heightNorm / 2 + Math.sin(angle) * radius * 0.8;
    
    // Boundaries checks
    const finalX = Math.min(widthNorm - 45, Math.max(45, x));
    const finalY = Math.min(heightNorm - 25, Math.max(25, y));
    
    ctx.fillText(word.text, finalX, finalY);
  });
};

export const WordCloud = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ positive: [], negative: [], neutral: [] });
  
  const posCanvasRef = useRef(null);
  const negCanvasRef = useRef(null);
  const neuCanvasRef = useRef(null);

  useEffect(() => {
    const fetchFrequencies = async () => {
      try {
        setLoading(true);
        const res = await api.get('/analytics/word-frequency');
        if (res.success) {
          setData(res.data);
        }
      } catch (err) {
        toast.error('Failed to load word clouds');
      } finally {
        setLoading(false);
      }
    };
    fetchFrequencies();
  }, []);

  // Re-draw canvas clouds whenever data changes
  useEffect(() => {
    if (loading) return;
    
    // Allow canvas containers to layout first
    setTimeout(() => {
      drawCanvasWordCloud(posCanvasRef.current, data.positive, sentimentColors.positive.accent);
      drawCanvasWordCloud(negCanvasRef.current, data.negative, sentimentColors.negative.accent);
      drawCanvasWordCloud(neuCanvasRef.current, data.neutral, sentimentColors.neutral.accent);
    }, 100);
  }, [loading, data]);

  return (
    <Layout>
      <div className="flex flex-col gap-6 font-sans">
        {/* Title Header */}
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">Sentiment Word Clouds</h1>
          <p className="text-xs text-textSecondary mt-1">Visualize key topic mentions and word frequencies segmented by sentiment tags.</p>
        </div>

        {loading ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
            <Loader className="animate-spin text-accentPrimary" size={36} />
            <p className="text-xs text-textSecondary">Analyzing word frequencies...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Positive cloud */}
            <div className="glass-card p-5 border border-black/5 text-left flex flex-col justify-between h-[380px]">
              <div className="border-b border-black/5 pb-2.5 mb-3">
                <span className="text-xs font-bold text-sentimentPositive uppercase tracking-wide">Positive Sentiment cloud</span>
              </div>
              <div className="flex-1 bg-white/40 border border-white/50 rounded-xl relative overflow-hidden">
                <canvas ref={posCanvasRef} className="w-full h-full" />
              </div>
            </div>

            {/* Negative cloud */}
            <div className="glass-card p-5 border border-black/5 text-left flex flex-col justify-between h-[380px]">
              <div className="border-b border-black/5 pb-2.5 mb-3">
                <span className="text-xs font-bold text-sentimentNegative uppercase tracking-wide">Negative Sentiment cloud</span>
              </div>
              <div className="flex-1 bg-white/40 border border-white/50 rounded-xl relative overflow-hidden">
                <canvas ref={negCanvasRef} className="w-full h-full" />
              </div>
            </div>

            {/* Neutral cloud */}
            <div className="glass-card p-5 border border-black/5 text-left flex flex-col justify-between h-[380px]">
              <div className="border-b border-black/5 pb-2.5 mb-3">
                <span className="text-xs font-bold text-sentimentNeutral uppercase tracking-wide">Neutral Sentiment cloud</span>
              </div>
              <div className="flex-1 bg-white/40 border border-white/50 rounded-xl relative overflow-hidden">
                <canvas ref={neuCanvasRef} className="w-full h-full" />
              </div>
            </div>

          </div>
        )}
      </div>
    </Layout>
  );
};

export default WordCloud;
