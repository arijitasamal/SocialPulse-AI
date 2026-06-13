import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Layout } from '../components/layout/Layout';
import { FrostedTooltip } from '../components/charts/FrostedTooltip';
import { sentimentColors } from '../utils/sentimentColors';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Sliders, Layers, Database, Sparkles, TrendingUp, AlertCircle, Loader } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [keywords, setKeywords] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fire requests concurrently
        const [statsRes, trendsRes, keywordsRes, historyRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/trends?period=30d'),
          api.get('/dashboard/keywords'),
          api.get('/analysis/history?limit=6')
        ]);
        
        if (statsRes.success) setStats(statsRes.data);
        if (trendsRes.success) setTrends(trendsRes.data);
        if (keywordsRes.success) setKeywords(keywordsRes.data);
        if (historyRes.success) setHistory(historyRes.data.analyses);
      } catch (err) {
        toast.error(err.message || 'Failed to retrieve dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
          <Loader className="animate-spin text-accentPrimary" size={36} />
          <p className="text-xs text-textSecondary font-medium">Assembling workspace analytics...</p>
        </div>
      </Layout>
    );
  }

  // Prep data for Sentiment Donut Chart
  const pieData = stats ? [
    { name: 'Positive', value: stats.positive_count, color: '#10B981' },
    { name: 'Neutral', value: stats.neutral_count, color: '#94A3B8' },
    { name: 'Negative', value: stats.negative_count, color: '#F87171' }
  ].filter(d => d.value > 0) : [];

  // If no reviews exist yet, show a welcome instructions card
  const noData = !stats || stats.total_analyses === 0;

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="text-left">
            <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">Workspace Dashboard</h1>
            <p className="text-xs text-textSecondary mt-1">Review aggregated sentiment data and intelligence summaries.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/analysis/single" className="px-4 py-2.5 bg-accentPrimary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5">
              <Sliders size={14} />
              <span>Single NLP Test</span>
            </Link>
            <Link to="/analysis/bulk" className="px-4 py-2.5 bg-white hover:bg-black/5 text-textPrimary border border-black/10 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5">
              <Layers size={14} />
              <span>Bulk Ingest</span>
            </Link>
          </div>
        </div>

        {noData ? (
          <div className="glass-card p-10 border border-dashed border-accentPrimary/30 text-center flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-accentPrimary/10 flex items-center justify-center text-accentPrimary">
              <Sparkles size={24} />
            </div>
            <h2 className="text-base font-bold text-textPrimary heading">Welcome to SocialPulse AI!</h2>
            <p className="text-xs text-textSecondary max-w-md">
              There is no analysis records in your database yet. Trigger a single sentiment analysis or ingest a bulk CSV dataset to populate your charts.
            </p>
            <Link to="/analysis/single" className="px-4 py-2 bg-accentPrimary text-white rounded-lg text-xs font-bold shadow-sm">
              Create Your First Analysis
            </Link>
          </div>
        ) : (
          <>
            {/* Metric Tiles row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="glass-card p-5 border border-black/5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-accentPrimary/10 flex items-center justify-center text-accentPrimary"><Sliders size={18} /></div>
                <div className="text-left">
                  <p className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Total Analyses</p>
                  <h3 className="text-2xl font-extrabold text-textPrimary mt-1 font-mono">{stats.total_analyses}</h3>
                </div>
              </div>

              <div className="glass-card p-5 border border-black/5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-sentimentPositive/10 flex items-center justify-center text-sentimentPositive"><TrendingUp size={18} /></div>
                <div className="text-left">
                  <p className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Avg Polarity</p>
                  <h3 className="text-2xl font-extrabold text-textPrimary mt-1 font-mono">{stats.avg_polarity.toFixed(3)}</h3>
                </div>
              </div>

              <div className="glass-card p-5 border border-black/5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-accentSecondary/10 flex items-center justify-center text-accentSecondary"><Database size={18} /></div>
                <div className="text-left">
                  <p className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Ingested Datasets</p>
                  <h3 className="text-2xl font-extrabold text-textPrimary mt-1 font-mono">{stats.active_dataset_count}</h3>
                </div>
              </div>

              <div className="glass-card p-5 border border-black/5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-accentTertiary/10 flex items-center justify-center text-accentTertiary"><Sparkles size={18} /></div>
                <div className="text-left">
                  <p className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Active NLP Model</p>
                  <h3 className="text-xs font-bold text-textPrimary mt-2 uppercase tracking-wide truncate max-w-[130px]" title={stats.active_model}>
                    {stats.active_model.replace('_', ' ')}
                  </h3>
                </div>
              </div>
            </div>

            {/* Graphs Grid layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 30-Day Trend Timeline */}
              <div className="glass-card p-5 border border-black/5 lg:col-span-2 flex flex-col justify-between">
                <div className="text-left mb-4">
                  <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider">30-Day Sentiment Timeline</h3>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trends} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorPos" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorNeg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F87171" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#F87171" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.03)" />
                      <XAxis dataKey="date" tickLine={false} axisLine={false} style={{ fontSize: 9, fill: '#64748B' }} />
                      <YAxis tickLine={false} axisLine={false} style={{ fontSize: 9, fill: '#64748B' }} />
                      <Tooltip content={<FrostedTooltip />} />
                      <Area type="monotone" dataKey="positive" name="Positive" stroke="#10B981" fillOpacity={1} fill="url(#colorPos)" strokeWidth={2} />
                      <Area type="monotone" dataKey="negative" name="Negative" stroke="#F87171" fillOpacity={1} fill="url(#colorNeg)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Sentiment Ratio Donut */}
              <div className="glass-card p-5 border border-black/5 flex flex-col justify-between items-center">
                <div className="text-left w-full mb-2">
                  <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider">Sentiment Breakdown</h3>
                </div>
                <div className="h-48 w-full relative flex items-center justify-center">
                  {pieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<FrostedTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-xs text-textSecondary">No breakdown values available</p>
                  )}
                  
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-2xl font-extrabold font-mono text-textPrimary leading-none">
                      {Math.round((stats.positive_count / stats.total_analyses) * 100 || 0)}%
                    </span>
                    <span className="text-[8px] uppercase tracking-wider text-textSecondary font-bold mt-1">Positive</span>
                  </div>
                </div>
                
                {/* Legends */}
                <div className="flex gap-4 text-[10px] text-textSecondary font-semibold">
                  <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-sentimentPositive" /> Pos</span>
                  <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-sentimentNeutral" /> Neu</span>
                  <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-sentimentNegative" /> Neg</span>
                </div>
              </div>
            </div>

            {/* Bottom Row: Keywords + History */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Analyses feed */}
              <div className="glass-card p-5 border border-black/5 lg:col-span-2 flex flex-col">
                <div className="text-left mb-4 flex items-center justify-between">
                  <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider">Recent Activity Log</h3>
                  <Link to="/analysis/single" className="text-[10px] text-accentPrimary font-bold hover:underline">View all</Link>
                </div>
                <div className="flex flex-col gap-3">
                  {history.map((item) => {
                    const colorMap = sentimentColors[item.sentiment] || sentimentColors.neutral;
                    return (
                      <div key={item.id} className="p-3 border border-black/5 bg-white/40 hover:bg-white/70 rounded-xl flex items-center justify-between gap-4 transition-all">
                        <div className="text-left min-w-0">
                          <p className="text-xs text-textPrimary truncate max-w-[300px] font-medium">"{item.input_text}"</p>
                          <p className="text-[9px] text-textSecondary mt-1 uppercase font-semibold font-mono">Model: {item.model_used.replace('_', ' ')} • {new Date(item.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${colorMap.badge}`}>
                            {item.sentiment}
                          </span>
                          <span className="text-xs font-bold font-mono text-textPrimary">{Math.round(item.confidence * 100)}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Keywords cloud pill box */}
              <div className="glass-card p-5 border border-black/5 flex flex-col">
                <div className="text-left mb-4">
                  <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider">Top Entities / Keywords</h3>
                </div>
                <div className="flex flex-wrap gap-2 content-start flex-1 overflow-y-auto">
                  {keywords.length > 0 ? (
                    keywords.map((kw) => (
                      <span 
                        key={kw.text}
                        className="px-2.5 py-1 bg-white hover:bg-accentPrimary/10 border border-black/5 hover:border-accentPrimary/25 text-xs text-textSecondary hover:text-accentPrimary rounded-full transition-all cursor-pointer font-medium"
                      >
                        {kw.text} <span className="text-[10px] opacity-60 font-mono">({kw.value})</span>
                      </span>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center flex-1 py-12 text-center text-textSecondary gap-2">
                      <AlertCircle size={20} />
                      <p className="text-xs">No keywords extracted yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
