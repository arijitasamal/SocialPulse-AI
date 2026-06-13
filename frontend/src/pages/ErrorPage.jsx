import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, RefreshCcw } from 'lucide-react';

export const ErrorPage = ({ code = 404, message = 'Requested workspace path could not be resolved.' }) => {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex items-center justify-center p-6 font-sans">
      {/* Background Aurora */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#EDE9FE]/50 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#D1FAE5]/45 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md glass-card p-8 border border-black/5 flex flex-col items-center text-center gap-5 relative z-10 bg-white/70">
        <div className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500">
          <AlertCircle size={28} />
        </div>
        
        <div>
          <span className="text-4xl font-extrabold font-mono text-textPrimary leading-none">{code}</span>
          <h1 className="text-base font-bold text-textPrimary mt-3 heading">Workspace Diagnostics Alert</h1>
          <p className="text-xs text-textSecondary mt-2 leading-relaxed">{message}</p>
        </div>

        <div className="flex gap-2.5 w-full mt-2">
          {code === 500 ? (
            <button
              onClick={() => window.location.reload()}
              className="flex-1 py-2.5 bg-accentPrimary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <RefreshCcw size={14} />
              <span>Retry Reload</span>
            </button>
          ) : (
            <Link
              to="/dashboard"
              className="flex-1 py-2.5 bg-accentPrimary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <ArrowLeft size={14} />
              <span>Back to Dashboard</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
