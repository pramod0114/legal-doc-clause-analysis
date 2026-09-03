import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Scale, Bell, ChevronDown, Check, LogOut, Sparkles } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const { user, logout, quickDemoLogin } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showEngineMenu, setShowEngineMenu] = useState(false);

  // Map header tabs to activeTab state
  const isAnalyzeActive = activeTab === 'analysis' || activeTab === 'overview' || activeTab === 'upload';
  const isCompareActive = activeTab === 'comparison';
  const isHistoryActive = activeTab === 'history';

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 sticky top-0 z-30 flex items-center justify-between px-6 shrink-0">
      {/* Left: Brand Identity */}
      <div className="flex items-center gap-3">
        <div 
          onClick={() => setActiveTab('analysis')} 
          className="flex items-center gap-2.5 cursor-pointer group select-none"
        >
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6355d8] transition-transform group-hover:scale-105">
            <Scale className="w-6 h-6 stroke-[2.2]" />
          </div>
          <span className="font-bold text-slate-900 tracking-tight text-lg">
            LexiClause AI
          </span>
        </div>
      </div>

      {/* Center: Primary Navigation Tabs */}
      <nav className="flex items-center gap-8 h-full">
        <button
          onClick={() => setActiveTab('analysis')}
          className={`relative h-full flex items-center text-sm font-semibold transition-colors cursor-pointer px-1 ${
            isAnalyzeActive
              ? 'text-[#6355d8]'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>Analyze</span>
          {isAnalyzeActive && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6355d8] rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('comparison')}
          className={`relative h-full flex items-center text-sm font-semibold transition-colors cursor-pointer px-1 ${
            isCompareActive
              ? 'text-[#6355d8]'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>Compare</span>
          {isCompareActive && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6355d8] rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`relative h-full flex items-center text-sm font-semibold transition-colors cursor-pointer px-1 ${
            isHistoryActive
              ? 'text-[#6355d8]'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>History</span>
          {isHistoryActive && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6355d8] rounded-full" />
          )}
        </button>
      </nav>

      {/* Right: AI Engine Pill, Notifications & User Avatar */}
      <div className="flex items-center gap-4">
        {/* AI Engine Status Pill with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowEngineMenu(!showEngineMenu)}
            className="flex items-center gap-2.5 bg-white hover:bg-slate-50 border border-slate-200/90 px-3 py-1.5 rounded-xl shadow-2xs text-xs cursor-pointer transition-all"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <div className="flex flex-col items-start leading-none text-left">
              <span className="font-semibold text-slate-800 text-[11px]">AI Engine</span>
              <span className="text-[10px] text-slate-500 font-medium flex items-center gap-0.5 mt-0.5">
                ↓ Legal-BERT
              </span>
            </div>
          </button>

          {showEngineMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-slate-200 p-3 z-50 text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-slate-900 pb-2 border-b border-slate-100">
                <span>Active NLP Pipeline</span>
                <span className="text-emerald-600 font-mono text-[11px]">Online</span>
              </div>
              <div className="space-y-1 text-slate-600">
                <p className="flex justify-between font-mono text-[11px]">
                  <span>Model:</span>
                  <strong className="text-slate-900">Legal-BERT-Base</strong>
                </p>
                <p className="flex justify-between font-mono text-[11px]">
                  <span>Categories:</span>
                  <strong className="text-slate-900">20 Clause Classes</strong>
                </p>
                <p className="flex justify-between font-mono text-[11px]">
                  <span>F1-Score:</span>
                  <strong className="text-emerald-600">92.4%</strong>
                </p>
              </div>
              <button
                onClick={() => {
                  setShowEngineMenu(false);
                  setActiveTab('model-performance');
                }}
                className="w-full mt-2 py-1.5 bg-[#f4f2ff] hover:bg-[#ebe6ff] text-[#6355d8] font-semibold text-[11px] rounded-lg text-center cursor-pointer transition-colors"
              >
                View Model Metrics & Confusion Matrix
              </button>
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        <button
          onClick={() => setActiveTab('history')}
          className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 rounded-xl transition-colors cursor-pointer"
          title="2 Notifications"
        >
          <Bell className="w-5 h-5 stroke-[1.8]" />
          <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center ring-2 ring-white">
            2
          </span>
        </button>

        {/* User Profile Avatar with dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-1.5 p-1 hover:bg-slate-100/80 rounded-xl cursor-pointer transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-[#ede9fe] text-[#6355d8] font-bold text-xs flex items-center justify-center">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2) : 'DM'}
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-slate-200 p-2 z-50 text-xs">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="font-bold text-slate-900 truncate">{user?.name || 'David Miller'}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email || 'david.m@legalcorp.ai'}</p>
                <span className="inline-block mt-1 text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-purple-50 text-[#6355d8]">
                  {user?.role || 'Legal Counsel'}
                </span>
              </div>
              <button
                onClick={() => {
                  quickDemoLogin(user?.role === 'ADMIN' ? 'USER' : 'ADMIN');
                  setShowProfileMenu(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
              >
                Switch to {user?.role === 'ADMIN' ? 'User' : 'Admin'} Role
              </button>
              <button
                onClick={() => {
                  setActiveTab('admin');
                  setShowProfileMenu(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
              >
                Governance & Admin
              </button>
              <button
                onClick={() => {
                  logout();
                  setShowProfileMenu(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-2 cursor-pointer mt-1 border-t border-slate-100"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

