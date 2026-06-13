import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Loader, BarChart3, TrendingUp, Calendar, Heart, HelpCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { FrostedTooltip } from '../components/charts/FrostedTooltip';

export const Analytics = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [distribution, setDistribution] = useState([]);
  const [wordFreq, setWordFreq] = useState({});
  const [emotions, setEmotions] = useState([]);
  const [trends, setTrends] = useState([]);

  // Mock heatmap hourly distribution data (7 days x 24 hours)
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hourlyData = Array.from({ length: 7 }, (_, dayIdx) => 
    Array.from({ length: 24 }, (_, hourIdx) => {
      // Create some peak hours (e.g. noon and evening)
      let score = 0;
      if (hourIdx >= 9 && hourIdx <= 17) score = Math.floor(Math.random() * 60) + 40;
      else if (hourIdx >= 18 && hourIdx <= 22) score = Math.floor(Math.random() * 80) + 50;
      else score = Math.floor(Math.random() * 20);
      return score;
    })
  );

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const [distRes, freqRes, emoRes, trendRes] = await Promise.all([
          api.get('/analytics/sentiment-distribution'),
          api.get('/analytics/word-frequency'),
          api.get('/analytics/emotions'),
          api.get('/dashboard/trends?period=7d')
        ]);

        if (distRes.success) setDistribution(distRes.data);
        if (freqRes.success) setWordFreq(freqRes.data);
        if (emoRes.success) setEmotions(emoRes.data);
        if (trendRes.success) setTrends(trendRes.data);
      } catch (err) {
        toast.error('Failed to load analytics records');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
          <Loader className="animate-spin text-accentPrimary" size={36} />
          <p className="text-xs text-textSecondary font-medium">Computing historical sentiment metrics...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        {/* Title Header */}
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">Analytics Workspace</h1>
          <p className="text-xs text-textSecondary mt-1">Deep-dive into keyword densities, customer emotions, and hourly activity clusters.</p>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-black/5 gap-4 text-xs font-semibold">
          {[
            { id: 'overview', name: 'Overview', icon: BarChart3 },
            { id: 'trends', name: 'Timeline Trends', icon: TrendingUp },
            { id: 'keywords', name: 'Word Densities', icon: Calendar },
            { id: 'emotions', name: 'Emotional Metrics', icon: Heart }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 pb-3.5 border-b-2 transition-all ${
                  active 
                    ? 'border-accentPrimary text-accentPrimary' 
                    : 'border-transparent text-textSecondary hover:text-textPrimary'
                }`}
              >
                <Icon size={14} />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="transition-all">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
              {/* Sentiment distribution bar */}
              <div className="glass-card p-5 border border-black/5 lg:col-span-2">
                <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4">Volume Distribution</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={distribution}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.03)" />
                      <XAxis dataKey="sentiment" style={{ fontSize: 9, fill: '#64748B' }} tickLine={false} axisLine={false} />
                      <YAxis style={{ fontSize: 9, fill: '#64748B' }} tickLine={false} axisLine={false} />
                      <Tooltip content={<FrostedTooltip />} />
                      <Bar dataKey="count" fill="#7C6FF7" radius={[4, 4, 0, 0]} name="Analyses Count" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Sentiment Summary Box */}
              <div className="glass-card p-5 border border-black/5 flex flex-col justify-between">
                <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4">Sentiment Indexes</h3>
                <div className="flex flex-col gap-3">
                  {distribution.map((d) => (
                    <div key={d.sentiment} className="flex items-center justify-between p-3 border border-black/5 bg-white/40 rounded-xl">
                      <span className="text-xs font-semibold capitalize text-textPrimary">{d.sentiment}</span>
                      <div className="text-right">
                        <p className="text-xs font-bold text-textPrimary font-mono">{d.count} reviews</p>
                        <p className="text-[9px] text-textSecondary font-semibold mt-0.5">{d.percentage}% share</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-black/5 pt-4 mt-4 text-[10px] text-textSecondary flex items-center gap-1">
                  <HelpCircle size={12} />
                  <span>Calculated from active MySQL database reviews.</span>
                </div>
              </div>

              {/* Heatmap: Hourly Mentions distribution */}
              <div className="glass-card p-5 border border-black/5 lg:col-span-3">
                <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4">Hourly Activity Heatmap (Weekly Density)</h3>
                
                <div className="flex flex-col gap-2 overflow-x-auto pb-2">
                  <div className="flex text-[9px] text-textSecondary font-bold min-w-[640px]">
                    <div className="w-12 shrink-0"></div>
                    {Array.from({ length: 24 }, (_, i) => (
                      <div key={i} className="flex-1 text-center font-mono">{String(i).padStart(2, '0')}:00</div>
                    ))}
                  </div>
                  
                  {daysOfWeek.map((day, dIdx) => (
                    <div key={day} className="flex items-center gap-1.5 min-w-[640px]">
                      <div className="w-12 text-left text-xs font-bold text-textPrimary">{day}</div>
                      {hourlyData[dIdx].map((val, hIdx) => {
                        // Color ranges based on count density (light purple to dark purple)
                        let bgClass = 'bg-accentPrimary/5';
                        if (val > 80) bgClass = 'bg-accentPrimary';
                        else if (val > 50) bgClass = 'bg-accentPrimary/70';
                        else if (val > 30) bgClass = 'bg-accentPrimary/40';
                        else if (val > 10) bgClass = 'bg-accentPrimary/20';
                        
                        return (
                          <div 
                            key={hIdx}
                            className={`flex-1 h-7 rounded transition-all cursor-pointer hover:ring-1 hover:ring-accentPrimary ${bgClass}`}
                            title={`${day} at ${hIdx}:00 -> Mentions Density: ${val}`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
                
                {/* Heatmap Legends */}
                <div className="flex justify-end gap-3 items-center text-[10px] text-textSecondary font-semibold mt-4">
                  <span>Quiet</span>
                  <div className="w-3.5 h-3.5 bg-accentPrimary/5 rounded" />
                  <div className="w-3.5 h-3.5 bg-accentPrimary/20 rounded" />
                  <div className="w-3.5 h-3.5 bg-accentPrimary/40 rounded" />
                  <div className="w-3.5 h-3.5 bg-accentPrimary/70 rounded" />
                  <div className="w-3.5 h-3.5 bg-accentPrimary rounded" />
                  <span>High Volume</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'trends' && (
            <div className="glass-card p-5 border border-black/5 text-left">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4">Volume Timeline Trends</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.03)" />
                    <XAxis dataKey="date" style={{ fontSize: 9, fill: '#64748B' }} tickLine={false} axisLine={false} />
                    <YAxis style={{ fontSize: 9, fill: '#64748B' }} tickLine={false} axisLine={false} />
                    <Tooltip content={<FrostedTooltip />} />
                    <Line type="monotone" dataKey="positive" name="Positive" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="neutral" name="Neutral" stroke="#94A3B8" strokeWidth={2} dot={{ r: 2 }} />
                    <Line type="monotone" dataKey="negative" name="Negative" stroke="#F87171" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === 'keywords' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              {['positive', 'negative', 'neutral'].map((sentiment) => {
                const words = wordFreq[sentiment] || [];
                return (
                  <div key={sentiment} className="glass-card p-5 border border-black/5 flex flex-col">
                    <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4 capitalize">
                      {sentiment} Word Densities
                    </h3>
                    <div className="flex flex-col gap-2">
                      {words.length === 0 ? (
                        <p className="text-xs text-textSecondary py-10 text-center">No words logged.</p>
                      ) : (
                        words.map((w, idx) => (
                          <div key={w.text} className="flex items-center justify-between p-2 hover:bg-black/2 rounded-lg transition-colors">
                            <span className="text-xs font-medium text-textPrimary">
                              {idx + 1}. {w.text}
                            </span>
                            <span className="text-[10px] font-bold font-mono bg-black/5 text-textSecondary px-2 py-0.5 rounded">
                              {w.value} count
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'emotions' && (
            <div className="glass-card p-5 border border-black/5 text-left">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4">Emotional Profiles (Plutchik Breakdown)</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={emotions} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(0,0,0,0.03)" />
                    <XAxis type="number" style={{ fontSize: 9, fill: '#64748B' }} tickLine={false} axisLine={false} />
                    <YAxis dataKey="emotion" type="category" style={{ fontSize: 10, fill: '#1A1A2E', fontWeight: 600 }} tickLine={false} axisLine={false} />
                    <Tooltip content={<FrostedTooltip />} />
                    <Bar dataKey="percentage" name="Percentage Share (%)" fill="#7C6FF7" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Analytics;
