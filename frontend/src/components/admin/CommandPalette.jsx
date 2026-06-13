import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Terminal, Sliders, LayoutDashboard, Layers, BarChart3, Database, LogOut, X } from 'lucide-react';
import { useStore } from '../../store/store';

export const CommandPalette = () => {
  const { commandPaletteOpen, setCommandPaletteOpen, user, logout } = useStore();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const commands = [
    { name: 'Go to Dashboard', path: '/dashboard', icon: LayoutDashboard, role: 'all' },
    { name: 'Single Text Sentiment Analysis', path: '/analysis/single', icon: Sliders, role: 'all' },
    { name: 'Bulk Dataset Upload / Analysis', path: '/analysis/bulk', icon: Layers, role: 'all' },
    { name: 'Platform Wide Analytics', path: '/analytics', icon: BarChart3, role: 'all' },
    { name: 'Brand Monitoring Search', path: '/brand', icon: Search, role: 'all' },
    { name: 'Dataset Manager', path: '/datasets', icon: Database, role: 'all' },
    { name: 'Retrain Sentiment Models (Admin)', path: '/admin', action: 'retrain', icon: Terminal, role: 'admin' },
    { name: 'System Logs console (Admin)', path: '/admin', icon: Terminal, role: 'admin' },
    { name: 'Sign out Session', action: 'logout', icon: LogOut, role: 'all' }
  ];

  // Filter commands by query and role
  const filteredCommands = commands.filter(cmd => {
    const matchesQuery = cmd.name.toLowerCase().includes(query.toLowerCase());
    const matchesRole = cmd.role === 'all' || (cmd.role === 'admin' && user?.role === 'admin');
    return matchesQuery && matchesRole;
  });

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [commandPaletteOpen]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setCommandPaletteOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev + 1) % filteredCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[activeIndex]) {
        executeCommand(filteredCommands[activeIndex]);
      }
    }
  };

  const executeCommand = (cmd) => {
    setCommandPaletteOpen(false);
    if (cmd.action === 'logout') {
      logout();
      navigate('/');
    } else if (cmd.action === 'retrain') {
      navigate('/admin?tab=models');
    } else if (cmd.path) {
      navigate(cmd.path);
    }
  };

  if (!commandPaletteOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-[#1A1A2E]/35 backdrop-blur-sm"
      onClick={() => setSidebarOpen(false)}
    >
      <div 
        className="w-full max-w-xl glass-card bg-white/90 shadow-2xl overflow-hidden border border-black/10 transition-transform scale-100"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search header bar */}
        <div className="flex items-center gap-3 px-4 border-b border-black/5 py-3.5">
          <Search className="text-textSecondary" size={18} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a page name or administrative command..."
            className="flex-1 bg-transparent border-0 outline-none text-textPrimary text-sm placeholder:text-textSecondary"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
          />
          <button 
            onClick={() => setCommandPaletteOpen(false)}
            className="p-1 hover:bg-black/5 rounded-md text-textSecondary"
          >
            <X size={16} />
          </button>
        </div>
        
        {/* Commands list */}
        <div className="max-h-72 overflow-y-auto py-2">
          {filteredCommands.length === 0 ? (
            <p className="text-center text-xs text-textSecondary py-8">No results found for "{query}"</p>
          ) : (
            filteredCommands.map((cmd, idx) => {
              const Icon = cmd.icon;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={cmd.name}
                  onClick={() => executeCommand(cmd)}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between transition-all ${
                    isActive 
                      ? 'bg-accentPrimary/10 text-accentPrimary font-semibold' 
                      : 'text-textPrimary hover:bg-black/5'
                  }`}
                >
                  <div className="flex items-center gap-3 text-xs">
                    <Icon size={16} className={isActive ? 'text-accentPrimary' : 'text-textSecondary'} />
                    <span>{cmd.name}</span>
                  </div>
                  {isActive && <span className="text-[10px] bg-accentPrimary/10 border border-accentPrimary/20 px-2 py-0.5 rounded text-accentPrimary font-bold">Select</span>}
                </button>
              );
            })
          )}
        </div>
        
        {/* Footer shortcuts helper */}
        <div className="bg-black/5 border-t border-black/5 px-4 py-2 flex items-center justify-between text-[10px] text-textSecondary">
          <div className="flex gap-4">
            <span><kbd className="bg-white border rounded px-1.5 py-0.5 shadow-sm">↓↑</kbd> Navigate</span>
            <span><kbd className="bg-white border rounded px-1.5 py-0.5 shadow-sm">Enter</kbd> Select</span>
          </div>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
