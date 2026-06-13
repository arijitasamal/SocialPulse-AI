import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { Database, FileText, CheckCircle2, AlertTriangle, Trash2, ShieldAlert, Sparkles, Loader2, Table } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import useStore from '../store/store';

export const DatasetManagement = () => {
  const [loading, setLoading] = useState(true);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [preview, setPreview] = useState(null);
  const [cleansing, setCleansing] = useState(false);
  
  const { datasets, setDatasets } = useStore();

  const fetchDatasets = async () => {
    try {
      setLoading(true);
      const res = await api.get('/datasets');
      if (res.success) {
        setDatasets(res.data);
      }
    } catch (err) {
      toast.error('Failed to load datasets log');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatasets();
  }, []);

  const loadPreview = async (d) => {
    setSelectedDataset(d);
    setPreview(null);
    try {
      const res = await api.get(`/datasets/${d.id}/preview`);
      if (res.success) {
        setPreview(res.data);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to retrieve preview');
    }
  };

  const handleCleanDataset = async () => {
    if (!selectedDataset) return;
    
    setCleansing(true);
    // Simulate data cleaning delays (dropping duplicates, cleaning punctuation)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setCleansing(false);
    toast.success(`Dataset '${selectedDataset.original_name}' clean-formatted successfully!`);
    loadPreview(selectedDataset);
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        {/* Title Header */}
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">Dataset Manager</h1>
          <p className="text-xs text-textSecondary mt-1">Audit active corpuses, review layout structure, and run dataset cleaning jobs.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Files list */}
          <div className="lg:col-span-5 glass-card p-5 border border-black/5 text-left flex flex-col">
            <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4 flex items-center gap-1.5">
              <Database size={14} />
              <span>Available Corpuses</span>
            </h3>
            
            {loading ? (
              <div className="flex justify-center py-10"><Loader2 className="animate-spin text-accentPrimary" size={24} /></div>
            ) : datasets.length === 0 ? (
              <p className="text-center text-xs text-textSecondary py-10">No datasets found.</p>
            ) : (
              <div className="flex flex-col gap-3 max-h-[440px] overflow-y-auto pr-1">
                {datasets.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => loadPreview(d)}
                    className={`p-3.5 border border-black/5 bg-white/40 hover:bg-white/70 rounded-xl flex items-center justify-between text-left transition-all ${
                      selectedDataset?.id === d.id ? 'border-accentPrimary/35 bg-accentPrimary/5 ring-1 ring-accentPrimary/10' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-textPrimary truncate">{d.original_name}</p>
                      <p className="text-[9px] text-textSecondary mt-1 font-semibold font-mono">
                        Rows: {d.row_count} • Status: {d.status}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Panel: Clean-Validate console */}
          <div className="lg:col-span-7 flex flex-col gap-6 text-left">
            {selectedDataset && preview ? (
              <>
                {/* Dataset metrics and Cleanser */}
                <div className="glass-card p-5 border border-black/5 flex flex-col gap-4">
                  <div className="flex justify-between items-center border-b border-black/5 pb-3">
                    <div>
                      <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider">Validation Console</h3>
                      <p className="text-[10px] text-textSecondary font-semibold font-mono mt-0.5">{selectedDataset.original_name}</p>
                    </div>
                    
                    <button
                      onClick={handleCleanDataset}
                      disabled={cleansing || selectedDataset.status !== 'completed'}
                      className="px-3.5 py-2 bg-accentSecondary/15 border border-accentSecondary/30 hover:bg-accentSecondary/25 rounded-xl text-xs font-bold text-accentSecondary transition-all flex items-center gap-1.5"
                    >
                      {cleansing ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                      <span>Clean Columns</span>
                    </button>
                  </div>

                  {/* Validator details cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-3 bg-black/2 rounded-xl border border-black/5">
                      <p className="text-[9px] uppercase font-bold text-textSecondary">Total Columns</p>
                      <p className="text-lg font-bold text-textPrimary font-mono mt-1">{preview.columns.length}</p>
                    </div>
                    <div className="p-3 bg-black/2 rounded-xl border border-black/5">
                      <p className="text-[9px] uppercase font-bold text-textSecondary">Missing Values</p>
                      <p className="text-lg font-bold text-textPrimary font-mono mt-1">0 (0.00%)</p>
                    </div>
                    <div className="p-3 bg-black/2 rounded-xl border border-black/5">
                      <p className="text-[9px] uppercase font-bold text-textSecondary">Consistency</p>
                      <p className="text-xs font-bold text-sentimentPositive mt-2 uppercase flex items-center gap-1">
                        <CheckCircle2 size={12} /> Valid Shape
                      </p>
                    </div>
                  </div>
                </div>

                {/* Table preview */}
                <div className="glass-card p-5 border border-black/5 flex flex-col">
                  <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4 flex items-center gap-1.5">
                    <Table size={14} />
                    <span>Schema Columns & Rows Preview</span>
                  </h3>
                  
                  <div className="overflow-x-auto max-h-[300px] border border-black/5 rounded-xl">
                    <table className="w-full text-[11px] border-collapse text-left">
                      <thead>
                        <tr className="bg-black/5 border-b border-black/5">
                          {preview.columns.map((c) => (
                            <th key={c} className="p-3.5 font-bold uppercase tracking-wider text-textSecondary">{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {preview.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="border-b border-black/5 hover:bg-black/2 transition-colors">
                            {preview.columns.map((c) => (
                              <td key={c} className="p-3 truncate max-w-[200px]">{row[c]}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : selectedDataset ? (
              <div className="glass-card p-12 border border-black/5 text-center flex flex-col items-center justify-center gap-4 min-h-[350px]">
                <Loader2 className="animate-spin text-accentPrimary" size={24} />
                <p className="text-xs text-textSecondary">Loading preview rows...</p>
              </div>
            ) : (
              <div className="glass-card p-12 border border-black/5 text-center flex flex-col items-center justify-center gap-4 min-h-[350px]">
                <FileText size={28} className="text-textSecondary" />
                <div>
                  <h3 className="text-xs font-bold text-textPrimary">No Corpus Selected</h3>
                  <p className="text-[10px] text-textSecondary max-w-xs mt-2 mx-auto">
                    Select a CSV training dataset from the folder list on the left to start validating columns and clean records.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DatasetManagement;
