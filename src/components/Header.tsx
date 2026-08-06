import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Scale, Cpu, LogOut, FileText, Sparkles } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const { user, logout, quickDemoLogin } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-6 shrink-0 shadow-xs">
      {/* Left: Brand / Context path */}
      <div className="flex items-center gap-4">
        <div 
          onClick={() => setActiveTab('dashboard')} 
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white text-sm shadow-xs group-hover:bg-blue-700 transition-colors">
            L
          </div>
          <span className="font-bold text-slate-900 tracking-tight text-base">LexiClause AI Pro</span>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-400 pl-4 border-l border-slate-200">
          <span>Contracts</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-semibold">Legal-BERT Clause Engine</span>
          <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono font-bold text-slate-700">v2.4</span>
        </div>
      </div>

      {/* Right: Model Status & Auth Actions */}
      <div className="flex items-center gap-3">
        <div className="hidden lg:flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200 text-xs text-slate-600 font-medium">
          <Cpu className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
          <span>NLP Status: <strong className="text-slate-900 font-mono">Legal-BERT 1.2</strong> • <span className="text-emerald-600 font-bold">Active</span></span>
        </div>

        {user ? (
          <div className="flex items-center gap-3 border-l border-slate-200 pl-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-slate-900 leading-tight">{user.name}</p>
              <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${user.role === 'ADMIN' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-blue-50 text-blue-700 border border-blue-100'}`}>
                {user.role}
              </span>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => quickDemoLogin('USER')}
              className="px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-xs transition-colors"
            >
              Demo User
            </button>
            <button
              onClick={() => quickDemoLogin('ADMIN')}
              className="px-3 py-1.5 text-xs font-semibold border border-slate-200 text-slate-700 rounded-md hover:bg-slate-50 transition-colors"
            >
              Demo Admin
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

