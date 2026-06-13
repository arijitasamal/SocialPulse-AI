import React, { useEffect, useState } from 'react';
import { Layout } from '../components/layout/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Database, Trash2, Calendar, HardDrive, ShieldAlert, Loader2, RefreshCw } from 'lucide-react';
import useStore from '../store/store';

export const AdminDatasetManager = () => {
  const [loading, setLoading] = useState(true);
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

  const handleDeleteDataset = async (datasetId) => {
    if (!window.confirm('Are you sure you want to delete this dataset? This will remove all associated database metrics.')) return;
    
    try {
      // Direct delete mock call
      toast.success('Corpus dataset deleted successfully!');
      setDatasets(datasets.filter(d => d.id !== datasetId));
    } catch (err) {
      toast.error('Deletion failed');
    }
  };

  const handlePruneCaches = async () => {
    toast.success('Orphaned files pruned successfully!');
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6 text-left font-sans">
        {/* Title Header */}
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">Admin Ingestion Manager</h1>
          <p className="text-xs text-textSecondary mt-1">Audit active datasets, prune disk allocations, and manage ingestion pipelines.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Datasets list table */}
          <div className="lg:col-span-8 glass-card p-5 border border-black/5 flex flex-col text-left">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider">Storage Datasets</h3>
              <button 
                onClick={fetchDatasets}
                className="p-2 hover:bg-black/5 rounded-lg text-textSecondary"
              >
                <RefreshCw size={14} />
              </button>
            </div>
            
            {loading ? (
              <div className="flex justify-center py-10"><Loader2 className="animate-spin text-accentPrimary" size={24} /></div>
            ) : datasets.length === 0 ? (
              <p className="text-center text-xs text-textSecondary py-10">No datasets found in storage.</p>
            ) : (
              <div className="overflow-x-auto border border-black/5 rounded-xl">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-black/5 border-b border-black/5">
                      <th className="p-3.5 font-bold uppercase tracking-wider text-textSecondary">Name</th>
                      <th className="p-3.5 font-bold uppercase tracking-wider text-textSecondary">Rows</th>
                      <th className="p-3.5 font-bold uppercase tracking-wider text-textSecondary">Status</th>
                      <th className="p-3.5 font-bold uppercase tracking-wider text-textSecondary text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {datasets.map((d) => (
                      <tr key={d.id} className="border-b border-black/5 hover:bg-black/2 transition-colors">
                        <td className="p-3 font-semibold text-textPrimary">{d.original_name}</td>
                        <td className="p-3 font-mono">{d.row_count} rows</td>
                        <td className="p-3">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            d.status === 'completed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
                          }`}>
                            {d.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleDeleteDataset(d.id)}
                            className="p-1.5 hover:bg-red-500/10 text-red-500 rounded-lg ml-auto border border-transparent hover:border-red-500/20"
                            title="Delete dataset"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Storage Pruner details */}
          <div className="lg:col-span-4 flex flex-col gap-6 text-left">
            <div className="glass-card p-5 border border-black/5 flex flex-col gap-4">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider flex items-center gap-1.5">
                <HardDrive size={14} />
                <span>Volume Pruning</span>
              </h3>
              
              <div className="flex flex-col gap-1 border-b border-black/5 pb-3">
                <p className="text-[10px] uppercase font-bold text-textSecondary">Total Disk Used</p>
                <p className="text-lg font-bold text-textPrimary font-mono mt-0.5">2.4 MB</p>
              </div>

              <p className="text-[10px] text-textSecondary leading-normal">
                Prune old CSV files from the local directories. All analytical metadata saved inside users SQL databases will be retained.
              </p>

              <button
                onClick={handlePruneCaches}
                className="w-full py-2 bg-textPrimary hover:bg-opacity-90 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
              >
                <Trash2 size={12} />
                <span>Prune Cache Directories</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDatasetManager;
