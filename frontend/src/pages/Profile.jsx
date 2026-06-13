import React, { useState, useEffect } from 'react';
import { Layout } from '../components/layout/Layout';
import { User, Mail, Shield, Lock, Loader2, Clock, Sparkles } from 'lucide-react';
import useStore from '../store/store';
import toast from 'react-hot-toast';
import api from '../services/api';

export const Profile = () => {
  const { user, updateUser } = useStore();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [activity, setActivity] = useState([]);
  
  useEffect(() => {
    // Generate simple mock activities for user's audit log
    setActivity([
      { action: 'Session authenticated successfully', ip: '127.0.0.1', date: 'Today, 14:20' },
      { action: 'Executed Single Sentiment Analysis', ip: '127.0.0.1', date: 'Yesterday, 10:45' },
      { action: 'Uploaded Ingestion Dataset: customer_reviews.csv', ip: '127.0.0.1', date: '3 days ago' },
      { action: 'Compiled platform overview PDF report', ip: '127.0.0.1', date: '4 days ago' }
    ]);
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name || !email) {
      toast.error('Name and email cannot be blank');
      return;
    }
    
    setLoading(true);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    updateUser({ ...user, name, email });
    toast.success('Profile details updated!');
    setLoading(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      toast.error('Please fill in password fields');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success('Password changed successfully!');
    setPassword('');
    setConfirmPassword('');
    setLoading(false);
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6 text-left">
        {/* Title Header */}
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight heading">User Profile</h1>
          <p className="text-xs text-textSecondary mt-1">Manage avatar seeds, password security, and inspect account activity logs.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Profile info */}
          <div className="lg:col-span-4 glass-card p-6 border border-black/5 flex flex-col items-center justify-between text-center gap-4">
            <img 
              src={user?.avatar_url || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Guest'} 
              alt="avatar" 
              className="w-24 h-24 rounded-full border-2 border-accentPrimary bg-white"
            />
            
            <div>
              <h2 className="text-sm font-bold text-textPrimary leading-none">{user?.name}</h2>
              <span className="text-[10px] font-bold text-accentPrimary bg-accentPrimary/10 border border-accentPrimary/20 px-2 py-0.5 rounded-full mt-2 inline-block capitalize">
                Role: {user?.role}
              </span>
            </div>

            <div className="w-full border-t border-black/5 pt-4 text-left flex flex-col gap-3 mt-2">
              <div className="flex items-center gap-2 text-xs text-textSecondary">
                <Mail size={14} />
                <span>{user?.email}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-textSecondary">
                <Shield size={14} />
                <span className="capitalize">System status: {user?.role} permissions active</span>
              </div>
            </div>
          </div>

          {/* Right Panel: Settings + Activities logs */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Update details form */}
            <div className="glass-card p-5 border border-black/5 text-left">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4 flex items-center gap-1">
                <User size={14} />
                <span>Edit Profile</span>
              </h3>
              
              <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] uppercase font-bold text-textSecondary">Full Name</label>
                  <input
                    type="text"
                    className="px-3 py-2 text-xs glass-input outline-none"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] uppercase font-bold text-textSecondary">Email Address</label>
                  <input
                    type="email"
                    className="px-3 py-2 text-xs glass-input outline-none"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="sm:col-span-2 py-2 bg-accentPrimary hover:bg-opacity-95 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 mt-2"
                >
                  {loading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                  <span>Save Profile</span>
                </button>
              </form>
            </div>

            {/* Password edit form */}
            <div className="glass-card p-5 border border-black/5 text-left">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4 flex items-center gap-1">
                <Lock size={14} />
                <span>Change Password</span>
              </h3>
              
              <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] uppercase font-bold text-textSecondary">New Password</label>
                  <input
                    type="password"
                    className="px-3 py-2 text-xs glass-input outline-none"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] uppercase font-bold text-textSecondary">Confirm Password</label>
                  <input
                    type="password"
                    className="px-3 py-2 text-xs glass-input outline-none"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="sm:col-span-2 py-2 bg-textPrimary hover:bg-opacity-90 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 mt-2"
                >
                  {loading ? <Loader2 size={12} className="animate-spin" /> : <Lock size={12} />}
                  <span>Modify Credentials</span>
                </button>
              </form>
            </div>

            {/* Activity audit log logs */}
            <div className="glass-card p-5 border border-black/5 text-left">
              <h3 className="text-xs uppercase font-extrabold text-textSecondary tracking-wider mb-4 flex items-center gap-1.5">
                <Clock size={14} />
                <span>Audit Activity Logs</span>
              </h3>
              <div className="flex flex-col gap-3">
                {activity.map((act, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2.5 hover:bg-black/2 rounded-xl transition-all border border-black/5 bg-white/40">
                    <div className="text-left">
                      <p className="text-xs text-textPrimary font-semibold">{act.action}</p>
                      <p className="text-[9px] text-textSecondary font-mono mt-0.5">IP Node: {act.ip}</p>
                    </div>
                    <span className="text-[9px] font-bold text-textSecondary shrink-0">{act.date}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
