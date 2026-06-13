import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Loader2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

import { useStore } from '../store/store';
import api from '../services/api';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const loginStore = useStore((state) => state.login);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.success && res.data) {
        loginStore(res.data.user, res.data.access_token);
        toast.success(res.message || 'Login successful!');
        navigate('/dashboard');
      } else {
        toast.error(res.message || 'Login failed');
      }
    } catch (err) {
      toast.error(err.message || 'An error occurred during sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex font-sans">
      {/* Left Column: Aurora Illustration */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-tr from-accentPrimary via-indigo-900 to-[#1A1A2E] text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Background Aurora overlay */}
        <div className="absolute top-[-10%] right-[-10%] w-[80%] h-[80%] bg-[#D1FAE5]/20 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent heading">
              SocialPulse AI
            </span>
          </Link>
        </div>
        
        <div className="relative z-10 max-w-md">
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mb-6">
            <Sparkles size={24} className="text-white" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight heading leading-tight mb-4">
            Turn conversations into clarity.
          </h1>
          <p className="text-sm text-purple-200 leading-relaxed">
            Extract emotional dimensions, tracking frequencies, and sentiment indexes from social review documents instantly.
          </p>
        </div>
        
        <div className="relative z-10 text-xs text-purple-300">
          <p>&copy; 2026 SocialPulse AI Inc.</p>
        </div>
      </div>

      {/* Right Column: Sign in form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-12 relative overflow-hidden">
        {/* Mobile background Aurora */}
        <div className="absolute lg:hidden top-[-20%] left-[-20%] w-[80%] h-[80%] bg-[#EDE9FE]/40 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="w-full max-w-md relative z-10 flex flex-col">
          {/* Header */}
          <div className="text-left mb-8">
            <h2 className="text-2xl font-extrabold text-textPrimary heading">Welcome back</h2>
            <p className="text-xs text-textSecondary mt-2">Sign in to your analytics workspace to continue.</p>
          </div>
          
          {/* Card Form */}
          <div className="glass-card p-6 border border-black/5">
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Email Address</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-textSecondary"><Mail size={16} /></span>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-3 text-xs glass-input outline-none"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-[10px] uppercase font-bold text-textSecondary tracking-wider">Password</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-textSecondary"><Lock size={16} /></span>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 text-xs glass-input outline-none"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-accentPrimary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 mt-2"
              >
                {loading ? <Loader2 className="animate-spin" size={16} /> : 'Sign In'}
              </button>
            </form>
          </div>
          
          {/* Footer Navigation */}
          <p className="text-center text-xs text-textSecondary mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-accentPrimary font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
