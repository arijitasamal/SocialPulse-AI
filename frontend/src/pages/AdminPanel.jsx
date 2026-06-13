import React, { useEffect, useState, useRef } from 'react';
import { Layout } from '../components/layout/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Loader2, ShieldAlert, Users, Terminal, HardDrive, RefreshCw, Sparkles, UserCheck } from 'lucide-react';

export const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [logs, setLogs] = useState([]);
  const [retraining, setRetraining] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const terminalEndRef = useRef(null);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [usersRes, auditRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/audit-logs')
      ]);
      if (usersRes.success) setUsers(usersRes.data);
      if (auditRes.success) setAuditLogs(auditRes.data);
    } catch (err) {
      toast.error('Access denied or failed to load administrative logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleRoleChange = async (userId, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await api.put(`/admin/users/${userId}/role`, { role: nextRole });
      if (res.success) {
        toast.success(`Updated role to ${nextRole}`);
        setUsers(users.map(u => u.id === userId ? { ...u, role: nextRole } : u));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to modify role');
    }
  };

  const startRetrainJob = async () => {
    setLogs([]);
    setRetraining(true);
    try {
      const res = await api.post('/admin/models/retrain');
      if (res.success) {
        toast.success('Retraining job started!');
        
        // Connect SSE EventSource to tail logs
        const token = localStorage.getItem('sp_token');
        const es = new EventSource(`http://localhost:8000/api/v1/admin/logs?token=${token}`);
        
        es.onmessage = (event) => {
          setLogs((prev) => [...prev, event.data]);
          // Scroll terminal down
          setTimeout(() => {
            terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
          }, 30);
        };
        
        es.onerror = () => {
          es.close();
          setRetraining(false);
          toast.success('Retraining complete. System models are re-cached.');
        };
      }
    } catch (err) {
      toast.error(err.message || 'Could not start retrain');
      setRetraining(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
          <Loader2 className="animate-spin text-accentPrimary" size={36} />
          <p className="text-xs text-textSecondary">Loading administration console...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col gap-6 text-left font-sans">
        {/* Title Header */}
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">System Admin Console</h1>
          <p className="text-xs text-textSecondary mt-1">Audit security logs, moderate user permissions, and trigger retraining loops.</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-black/5 gap-4 text-xs font-semibold">
          {[
            { id: 'users', name: 'User Moderation', icon: Users },
            { id: 'models', name: 'Models Retraining', icon: Terminal },
            { id: 'diagnostics', name: 'Diagnostics', icon: HardDrive },
            { id: 'audit', name: 'Security Audit Logs', icon: ShieldAlert }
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

        {/* Tab display views */}
        <div className="transition-all">
          {activeTab === 'users' && (
            <div className="glass-card p-5 border border-black/5 flex flex-col text-left">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4">Users Administration</h3>
              <div className="overflow-x-auto border border-black/5 rounded-xl">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-black/5 border-b border-black/5">
                      <th className="p-3.5 font-bold uppercase tracking-wider text-textSecondary">Name</th>
                      <th className="p-3.5 font-bold uppercase tracking-wider text-textSecondary">Email</th>
                      <th className="p-3.5 font-bold uppercase tracking-wider text-textSecondary">Role</th>
                      <th className="p-3.5 font-bold uppercase tracking-wider text-textSecondary text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-black/5 hover:bg-black/2 transition-colors">
                        <td className="p-3 font-semibold text-textPrimary">{u.name}</td>
                        <td className="p-3 text-textSecondary">{u.email}</td>
                        <td className="p-3">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            u.role === 'admin' ? 'bg-purple-100 text-purple-600 border border-purple-200' : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleRoleChange(u.id, u.role)}
                            className="px-2.5 py-1.5 bg-black/5 hover:bg-black/10 border border-black/5 rounded-lg text-[10px] font-bold text-textPrimary flex items-center gap-1.5 ml-auto transition-all"
                          >
                            <UserCheck size={12} />
                            <span>Toggle Role</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'models' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start text-left">
              {/* Controls panel */}
              <div className="glass-card p-5 border border-black/5 flex flex-col gap-4">
                <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider">Models Retrain Console</h3>
                <p className="text-[11px] text-textSecondary leading-relaxed">
                  Trigger model retraining processes. The system will fit a TF-IDF vectorizer and re-initialize classifiers on the database reviews corpus.
                </p>
                <button
                  onClick={startRetrainJob}
                  disabled={retraining}
                  className="w-full py-2.5 bg-accentPrimary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
                >
                  {retraining ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
                  <span>Trigger Retraining Job</span>
                </button>
              </div>

              {/* SSE Live Log terminal */}
              <div className="lg:col-span-2 glass-card p-5 border border-black/5 flex flex-col justify-between h-[400px]">
                <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-3">Live Retraining Console Logs (SSE)</h3>
                
                <div className="flex-1 bg-black p-4 rounded-xl border border-white/10 font-mono text-[10px] text-green-400 overflow-y-auto leading-relaxed text-left flex flex-col gap-1 select-all select-text selection:bg-green-500/20">
                  {logs.length === 0 ? (
                    <p className="text-zinc-500">Awaiting training instructions...</p>
                  ) : (
                    logs.map((line, idx) => (
                      <p key={idx}>{line}</p>
                    ))
                  )}
                  <div ref={terminalEndRef} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'diagnostics' && (
            <div className="glass-card p-5 border border-black/5 text-left flex flex-col gap-4">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider">Load Diagnostics</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="p-4 bg-black/2 rounded-xl border border-black/5">
                  <p className="text-[9px] uppercase font-bold text-textSecondary">Active DB Engine</p>
                  <p className="text-sm font-bold text-textPrimary mt-1.5">SQLite (Local-Dev)</p>
                </div>
                <div className="p-4 bg-black/2 rounded-xl border border-black/5">
                  <p className="text-[9px] uppercase font-bold text-textSecondary">Memory Usage</p>
                  <p className="text-sm font-bold text-textPrimary mt-1.5">38.4 MB (FastAPI thread)</p>
                </div>
                <div className="p-4 bg-black/2 rounded-xl border border-black/5">
                  <p className="text-[9px] uppercase font-bold text-textSecondary">Caches</p>
                  <p className="text-sm font-bold text-textPrimary mt-1.5">Vectorizer & 4 Classifiers</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="glass-card p-5 border border-black/5 flex flex-col text-left">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4">Security Access Logs</h3>
              <div className="flex flex-col gap-3 max-h-[440px] overflow-y-auto pr-1">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-3 border border-black/5 bg-white/40 hover:bg-white/70 rounded-xl flex items-center justify-between text-left transition-all">
                    <div>
                      <p className="text-xs font-semibold text-textPrimary">{log.action}</p>
                      <p className="text-[9px] text-textSecondary font-mono mt-1 font-semibold">
                        Actor: {log.user_name} • Node: {log.ip_address || '127.0.0.1'}
                      </p>
                    </div>
                    <span className="text-[9px] font-bold text-textSecondary shrink-0 font-mono">
                      {new Date(log.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AdminPanel;
