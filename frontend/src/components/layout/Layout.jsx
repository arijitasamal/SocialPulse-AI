import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Search, 
  BarChart3, 
  Layers, 
  Database, 
  CloudRain, 
  TrendingUp, 
  FileText, 
  User, 
  Settings, 
  LogOut, 
  Menu, 
  ChevronLeft, 
  Sliders,
  Terminal,
  Activity
} from 'lucide-react';
import { useStore } from '../../store/store';

export const Layout = ({ children }) => {
  const { 
    user, 
    logout, 
    sidebarOpen, 
    setSidebarOpen, 
    commandPaletteOpen, 
    setCommandPaletteOpen 
  } = useStore();
  
  const location = useLocation();
  const navigate = useNavigate();
  
  // Set up Cmd+K shortcut listener for command palette
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Single Analysis', path: '/analysis/single', icon: Sliders },
    { name: 'Bulk Analysis', path: '/analysis/bulk', icon: Layers },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Brand Monitoring', path: '/brand', icon: Search },
    { name: 'Word Cloud', path: '/word-cloud', icon: CloudRain },
    { name: 'Trend Analysis', path: '/trends', icon: TrendingUp },
    { name: 'Dataset Management', path: '/datasets', icon: Database },
    { name: 'Model Comparison', path: '/models', icon: Activity },
    { name: 'Reports Archive', path: '/reports', icon: FileText },
    { name: 'User Profile', path: '/profile', icon: User },
  ];

  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col font-sans">
      {/* Background Aurora Blobs */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#EDE9FE]/50 rounded-full blur-[120px] animate-blob-1 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#D1FAE5]/45 rounded-full blur-[120px] animate-blob-2 pointer-events-none" />
      <div className="absolute top-[30%] right-[20%] w-[40%] h-[40%] bg-[#FEF3C7]/40 rounded-full blur-[120px] animate-blob-3 pointer-events-none" />
      
      {/* Top Glassmorphic Navbar */}
      <header className="sticky top-0 z-40 w-full glass-card rounded-none border-t-0 border-x-0 bg-white/70 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-black/5 rounded-lg text-textSecondary transition-colors"
          >
            <Menu size={20} />
          </button>
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="text-xl font-bold bg-gradient-to-r from-accentPrimary via-purple-600 to-indigo-500 bg-clip-text text-transparent heading">
              SocialPulse AI
            </span>
            <span className="text-[10px] font-semibold bg-accentPrimary/10 text-accentPrimary px-2 py-0.5 rounded-full uppercase tracking-wider">
              v1.0
            </span>
          </Link>
        </div>
        
        {/* User Card panel */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-black/5 hover:bg-black/10 rounded-lg text-xs text-textSecondary transition-all border border-black/5"
          >
            <span>Search console...</span>
            <kbd className="bg-white px-1.5 py-0.5 rounded border text-[10px]">Ctrl+K</kbd>
          </button>
          
          <div className="h-6 w-px bg-black/10" />
          
          <div className="flex items-center gap-3">
            <img 
              src={user?.avatar_url || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Guest'} 
              alt="avatar" 
              className="w-9 h-9 rounded-full border border-accentPrimary/20 bg-white"
            />
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-textPrimary leading-none">{user?.name || 'Guest User'}</p>
              <p className="text-[10px] text-textSecondary capitalize mt-0.5">{user?.role || 'user'}</p>
            </div>
          </div>
          
          <button 
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-lg text-textSecondary transition-colors"
            title="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>
      
      {/* Sidebar + Children Layout Container */}
      <div className="flex-1 flex relative z-10">
        {/* Sidebar Container */}
        <aside 
          className={`glass-card border-y-0 border-l-0 rounded-none bg-white/60 w-64 flex flex-col justify-between shrink-0 transition-all duration-300 ${
            sidebarOpen ? 'ml-0' : '-ml-64'
          }`}
        >
          <div className="py-6 flex flex-col gap-1.5 px-3">
            <p className="text-[10px] uppercase font-bold text-textSecondary px-3 tracking-wider mb-2">Main Navigation</p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive 
                      ? 'bg-accentPrimary/10 text-accentPrimary border border-accentPrimary/20 shadow-sm' 
                      : 'text-textSecondary hover:bg-black/5 hover:text-textPrimary border border-transparent'
                  }`}
                >
                  <Icon size={16} className={isActive ? 'text-accentPrimary' : 'text-textSecondary'} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
            
            {isAdmin && (
              <>
                <div className="h-px bg-black/5 my-4 mx-3" />
                <p className="text-[10px] uppercase font-bold text-textSecondary px-3 tracking-wider mb-2">Admin Panel</p>
                <Link
                  to="/admin"
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    location.pathname === '/admin' 
                      ? 'bg-purple-600/10 text-purple-600 border border-purple-600/20 shadow-sm' 
                      : 'text-textSecondary hover:bg-black/5 hover:text-textPrimary border border-transparent'
                  }`}
                >
                  <Settings size={16} />
                  <span>System Console</span>
                </Link>
              </>
            )}
          </div>
          
          <div className="p-4 border-t border-black/5 text-[11px] text-textSecondary text-center">
            <p>SocialPulse AI &copy; 2026</p>
            <p className="text-[10px] text-accentPrimary/80 mt-1 font-mono">Status: Connected</p>
          </div>
        </aside>
        
        {/* Dynamic Page content */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full transition-all">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
