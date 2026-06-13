import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { FileText, Download, Sparkles, Loader2, Calendar } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [brandFilter, setBrandFilter] = useState('');

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports');
      if (res.success) {
        setReports(res.data);
      }
    } catch (err) {
      toast.error('Failed to load reports archive');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerateReport = async (type) => {
    setGenerating(true);
    try {
      const payload = {
        report_type: type,
        brand_name: type === 'brand' ? (brandFilter || 'Generic') : null
      };
      
      const res = await api.post('/reports/generate', payload);
      if (res.success) {
        toast.success(res.message || 'PDF Report generated!');
        setReports([res.data, ...reports]);
        setBrandFilter('');
      }
    } catch (err) {
      toast.error(err.message || 'Report compile failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = (report) => {
    const token = localStorage.getItem('sp_token');
    window.open(`http://localhost:8000/api/v1/reports/${report.id}/download?token=${token}`, '_blank');
    toast.success(`Downloading: ${report.report_name}`);
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6 text-left">
        {/* Title Header */}
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">Reports Archive</h1>
          <p className="text-xs text-textSecondary mt-1">Generate and download structured PDF reports summarizing sentiment indices and audit metrics.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Compile Console */}
          <div className="lg:col-span-5 glass-card p-5 border border-black/5 flex flex-col gap-4">
            <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider flex items-center gap-1.5">
              <Sparkles size={14} />
              <span>Compile Console</span>
            </h3>

            <div className="flex flex-col gap-4">
              {/* Overview report */}
              <div className="p-4 bg-white/40 border border-black/5 rounded-xl flex flex-col gap-3">
                <div className="text-left">
                  <p className="text-xs font-bold text-textPrimary">Platform Overview Report</p>
                  <p className="text-[10px] text-textSecondary leading-normal mt-1">Compiles aggregated volume trends, average confidence, and emotion distribution maps.</p>
                </div>
                <button
                  onClick={() => handleGenerateReport('dashboard')}
                  disabled={generating}
                  className="w-full py-2 bg-accentPrimary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
                >
                  {generating ? <Loader2 size={12} className="animate-spin" /> : <FileText size={12} />}
                  <span>Generate PDF</span>
                </button>
              </div>

              {/* Brand filter report */}
              <div className="p-4 bg-white/40 border border-black/5 rounded-xl flex flex-col gap-3">
                <div className="text-left">
                  <p className="text-xs font-bold text-textPrimary">Brand Audit Report</p>
                  <p className="text-[10px] text-textSecondary leading-normal mt-1">Compiles reputation indices, mention logs, and topic frequencies filtered by brand.</p>
                </div>
                <div className="flex flex-col gap-1 text-left">
                  <label className="text-[9px] uppercase font-bold text-textSecondary">Brand Filter</label>
                  <input
                    type="text"
                    placeholder="Enter brand name... (e.g. Nike)"
                    className="px-3 py-2 text-xs glass-input outline-none"
                    value={brandFilter}
                    onChange={(e) => setBrandFilter(e.target.value)}
                    disabled={generating}
                  />
                </div>
                <button
                  onClick={() => handleGenerateReport('brand')}
                  disabled={generating || !brandFilter.trim()}
                  className="w-full py-2 bg-accentTertiary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
                >
                  {generating ? <Loader2 size={12} className="animate-spin" /> : <FileText size={12} />}
                  <span>Generate Brand PDF</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel: Archives Log */}
          <div className="lg:col-span-7 glass-card p-5 border border-black/5 flex flex-col">
            <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4">Historical Archives</h3>
            
            {loading ? (
              <div className="flex justify-center py-10"><Loader2 className="animate-spin text-accentPrimary" size={24} /></div>
            ) : reports.length === 0 ? (
              <p className="text-center text-xs text-textSecondary py-10">No reports compiled yet.</p>
            ) : (
              <div className="flex flex-col gap-3 max-h-[440px] overflow-y-auto pr-1">
                {reports.map((r) => (
                  <div key={r.id} className="p-3.5 border border-black/5 bg-white/40 hover:bg-white/70 rounded-xl flex items-center justify-between text-left transition-all">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <FileText size={14} className="text-accentPrimary" />
                        <p className="text-xs font-semibold text-textPrimary truncate">{r.report_name}</p>
                      </div>
                      <p className="text-[9px] text-textSecondary mt-1.5 font-semibold font-mono">
                        Type: {r.report_type.toUpperCase()} • Generated: {new Date(r.generated_at).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDownload(r)}
                      className="p-2 hover:bg-accentPrimary/10 text-accentPrimary rounded-xl transition-colors border border-transparent hover:border-accentPrimary/20"
                      title="Download PDF"
                    >
                      <Download size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Reports;
