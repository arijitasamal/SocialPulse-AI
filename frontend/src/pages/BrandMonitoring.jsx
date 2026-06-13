import React, { useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { ReputationDial } from '../components/ui/ReputationDial';
import { Search, Loader2, Sparkles, MessageSquare, ShieldCheck, AlertCircle } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { sentimentColors } from '../utils/sentimentColors';

export const BrandMonitoring = () => {
  const [brandName, setBrandName] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!brandName.trim()) {
      toast.error('Please enter a brand name to analyze');
      return;
    }
    
    setLoading(true);
    try {
      const res = await api.post('/brand/analyze', { brand_name: brandName });
      if (res.success) {
        setData(res.data);
        toast.success(`Brand audit complete for '${brandName}'`);
      }
    } catch (err) {
      toast.error(err.message || 'Brand search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        {/* Title Header */}
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">Brand Reputation Monitoring</h1>
          <p className="text-xs text-textSecondary mt-1">Audit customer trust levels, trending keywords, and positive engagement indicators.</p>
        </div>

        {/* Search Toolbar */}
        <div className="glass-card p-4 border border-black/5 flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex-1 flex gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-textSecondary"><Search size={16} /></span>
              <input
                type="text"
                placeholder="Enter brand name to monitor... (e.g. Nike, Apple, CocaCola)"
                className="w-full pl-10 pr-4 py-3 text-xs glass-input outline-none"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                disabled={loading}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-accentPrimary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span>Audit Brand</span>
            </button>
          </form>
        </div>

        {/* Main Stats display */}
        {data ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left dial widget */}
            <div className="lg:col-span-5 glass-card p-6 border border-black/5 flex flex-col items-center justify-between min-h-[360px]">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider w-full text-left mb-4">Reputation Score</h3>
              <ReputationDial score={data.reputation_score} />
              
              <div className="w-full border-t border-black/5 pt-4 mt-4 text-center">
                <p className="text-xs text-textSecondary">
                  Estimated from <span className="font-bold text-textPrimary font-mono">{data.total_mentions}</span> customer mentions.
                </p>
              </div>
            </div>

            {/* Right breakdown panels */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Sentiment ratio card */}
              <div className="glass-card p-5 border border-black/5 text-left">
                <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4">Engagement Index</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-3 bg-sentimentPositive/10 rounded-xl border border-sentimentPositive/20">
                    <p className="text-[9px] uppercase font-bold text-sentimentPositive">Positive</p>
                    <p className="text-xl font-bold text-textPrimary font-mono mt-1">{data.sentiment_distribution.positive}%</p>
                  </div>
                  <div className="p-3 bg-sentimentNeutral/10 rounded-xl border border-sentimentNeutral/20">
                    <p className="text-[9px] uppercase font-bold text-sentimentNeutral">Neutral</p>
                    <p className="text-xl font-bold text-textPrimary font-mono mt-1">{data.sentiment_distribution.neutral}%</p>
                  </div>
                  <div className="p-3 bg-sentimentNegative/10 rounded-xl border border-sentimentNegative/20">
                    <p className="text-[9px] uppercase font-bold text-sentimentNegative">Negative</p>
                    <p className="text-xl font-bold text-textPrimary font-mono mt-1">{data.sentiment_distribution.negative}%</p>
                  </div>
                </div>
              </div>

              {/* Hashtag topic cloud */}
              <div className="glass-card p-5 border border-black/5 text-left">
                <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4">Trending Brand Topics</h3>
                <div className="flex flex-wrap gap-2">
                  {data.trending_topics.map((t) => (
                    <span 
                      key={t.text}
                      className="px-2.5 py-1 bg-white hover:bg-accentPrimary/10 border border-black/5 hover:border-accentPrimary/25 text-xs text-textSecondary hover:text-accentPrimary rounded-full transition-all cursor-pointer font-medium"
                    >
                      {t.text}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom: Recent Mentions table list */}
            <div className="lg:col-span-12 glass-card p-5 border border-black/5 text-left">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4 flex items-center gap-1.5">
                <MessageSquare size={14} />
                <span>Audited Mentions Feed</span>
              </h3>
              
              <div className="flex flex-col gap-3">
                {data.recent_mentions.map((m, idx) => {
                  const colors = sentimentColors[m.sentiment] || sentimentColors.neutral;
                  return (
                    <div key={idx} className="p-3 border border-black/5 bg-white/40 hover:bg-white/70 rounded-xl flex items-center justify-between gap-4 transition-all">
                      <div className="min-w-0 text-left">
                        <p className="text-xs text-textPrimary font-medium">"{m.text}"</p>
                        <p className="text-[9px] text-textSecondary font-semibold mt-1 font-mono">Timestamp: {m.date}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${colors.badge}`}>
                          {m.sentiment}
                        </span>
                        <span className="text-xs font-bold font-mono text-textPrimary">
                          {Math.round(m.confidence * 100)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-card p-12 border border-black/5 text-center flex flex-col items-center justify-center gap-4 min-h-[300px]">
            <div className="w-12 h-12 rounded-full bg-accentPrimary/5 border border-accentPrimary/20 flex items-center justify-center text-accentPrimary">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-textPrimary">Awaiting Brand Query</h3>
              <p className="text-[10px] text-textSecondary max-w-xs mt-2 mx-auto">
                Type a brand or product name in the search bar above to pull real-time sentiment metrics and reputation dial charts.
              </p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default BrandMonitoring;
