import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Loader, TrendingUp, Sparkles, Hash, Layers } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FrostedTooltip } from '../components/charts/FrostedTooltip';

export const TrendAnalysis = () => {
  const [loading, setLoading] = useState(true);
  const [trends, setTrends] = useState([]);

  // Mock hashtags and topic clusters
  const hashtags = [
    { name: '#SocialPulse', count: 184 },
    { name: '#SentimentIntelligence', count: 142 },
    { name: '#CustomerFeedback', count: 98 },
    { name: '#NLPAnalytics', count: 85 },
    { name: '#LinearUX', count: 64 },
    { name: '#SaaSIntegration', count: 42 }
  ];

  const clusters = [
    { name: 'Customer Service & Support', count: 120, sentiment: 'positive', description: 'User mentions praising quick ticket resolution and customer success interactions.' },
    { name: 'Product Latency & Performance', count: 75, sentiment: 'negative', description: 'Mentions highlighting dashboard page crashes and bulk analysis timeouts.' },
    { name: 'SaaS Pricing & Subscriptions', count: 48, sentiment: 'neutral', description: 'Discussions comparing plans, credit packages, and team billing updates.' }
  ];

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        setLoading(true);
        const res = await api.get('/dashboard/trends?period=30d');
        if (res.success) {
          setTrends(res.data);
        }
      } catch (err) {
        toast.error('Failed to load timeline trends');
      } finally {
        setLoading(false);
      }
    };
    fetchTrends();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
          <Loader className="animate-spin text-accentPrimary" size={36} />
          <p className="text-xs text-textSecondary font-medium">Clustering sentiment trends...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col gap-6 text-left">
        {/* Title Header */}
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">Trend & Topic Clusters</h1>
          <p className="text-xs text-textSecondary mt-1">Audit timeline volume charts, trending hashtag frequencies, and topic clusters.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Timeline chart */}
          <div className="lg:col-span-8 glass-card p-5 border border-black/5">
            <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4 flex items-center gap-1">
              <TrendingUp size={14} />
              <span>30-Day Sentiment Volatility</span>
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.03)" />
                  <XAxis dataKey="date" style={{ fontSize: 9, fill: '#64748B' }} tickLine={false} axisLine={false} />
                  <YAxis style={{ fontSize: 9, fill: '#64748B' }} tickLine={false} axisLine={false} />
                  <Tooltip content={<FrostedTooltip />} />
                  <Line type="monotone" dataKey="positive" name="Positive" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="negative" name="Negative" stroke="#F87171" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Hashtags list */}
          <div className="lg:col-span-4 glass-card p-5 border border-black/5 flex flex-col justify-between min-h-[345px]">
            <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4 flex items-center gap-1">
              <Hash size={14} />
              <span>Top Tag Mentions</span>
            </h3>
            <div className="flex flex-col gap-2.5">
              {hashtags.map((tag) => (
                <div key={tag.name} className="flex items-center justify-between p-2.5 border border-black/5 bg-white/40 hover:bg-white/70 rounded-xl transition-all">
                  <span className="text-xs font-semibold text-accentPrimary">{tag.name}</span>
                  <span className="text-[10px] font-bold font-mono bg-black/5 text-textSecondary px-2 py-0.5 rounded">
                    {tag.count} mentions
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Topic clusters */}
          <div className="lg:col-span-12 glass-card p-5 border border-black/5">
            <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4 flex items-center gap-1.5">
              <Layers size={14} />
              <span>Extracted Topic Clusters</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {clusters.map((c) => {
                const color = c.sentiment === 'positive' ? 'border-sentimentPositive/30 bg-sentimentPositive/5' : (c.sentiment === 'negative' ? 'border-sentimentNegative/30 bg-sentimentNegative/5' : 'border-sentimentNeutral/30 bg-sentimentNeutral/5');
                return (
                  <div key={c.name} className={`p-4 rounded-xl border flex flex-col justify-between gap-3 text-left ${color}`}>
                    <div>
                      <div className="flex items-center justify-between border-b border-black/5 pb-2 mb-2">
                        <span className="text-xs font-bold text-textPrimary truncate max-w-[170px]" title={c.name}>{c.name}</span>
                        <span className="text-[9px] font-bold font-mono bg-black/5 text-textSecondary px-1.5 py-0.5 rounded">
                          {c.count} items
                        </span>
                      </div>
                      <p className="text-[10px] text-textSecondary leading-relaxed">{c.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TrendAnalysis;
