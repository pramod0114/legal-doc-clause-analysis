import React from 'react';
import {
  Home,
  FileText,
  GitCompare,
  History,
  FileBarChart,
  Settings,
  HelpCircle,
  Plus,
  BrainCircuit,
  Cpu
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedDocId: string | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, selectedDocId }) => {
  const { user } = useAuth();

  const mainNavItems = [
    { id: 'overview', targetTab: 'dashboard', label: 'Overview', icon: Home },
    { id: 'analysis', targetTab: 'analysis', label: 'Clause Analysis', icon: FileText },
    { id: 'comparison', targetTab: 'comparison', label: 'Compare Contracts', icon: GitCompare },
    { id: 'history', targetTab: 'history', label: 'Document History', icon: History },
    { id: 'reports', targetTab: 'reports', label: 'Reports', icon: FileBarChart },
  ];

  const secondaryNavItems = [
    { id: 'settings', targetTab: 'admin', label: 'Settings', icon: Settings },
    { id: 'help', targetTab: 'model-performance', label: 'Help & Support', icon: HelpCircle },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between shrink-0 p-4 min-h-[calc(100vh-4rem)]">
      <div className="space-y-6">
        {/* Top Primary Action: Upload Document */}
        <button
          onClick={() => setActiveTab('upload')}
          className="w-full bg-[#6355d8] hover:bg-[#5244ca] text-white font-medium text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Upload Document</span>
        </button>

        {/* Primary Navigation Menu */}
        <nav className="space-y-1">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            // Overview is active if analysis is active and we want overview highlighted, or if activeTab matches
            const isActive = 
              (item.id === 'overview' && (activeTab === 'analysis' || activeTab === 'overview')) ||
              (item.id === 'analysis' && activeTab === 'analysis-clauses') ||
              (item.id === activeTab);

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.targetTab)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#f5f3ff] text-[#6355d8] font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#6355d8]' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Divider & Secondary Navigation Menu */}
        <div className="pt-2 space-y-1 border-t border-slate-100">
          {secondaryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.targetTab;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.targetTab)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#f5f3ff] text-[#6355d8] font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#6355d8]' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom AI Engine Card (matching screenshot) */}
      <div className="bg-[#f5f3ff] border border-[#ede9fe] rounded-2xl p-3.5 flex items-center justify-between shadow-2xs mt-6">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI Engine</span>
          </div>
          <div className="font-bold text-slate-900 text-sm">
            Legal-BERT
          </div>
          <div className="text-[11px] text-slate-500">
            Active
          </div>
        </div>

        <div className="w-10 h-10 rounded-xl bg-[#ede9fe] flex items-center justify-center text-[#6355d8] shadow-2xs">
          <BrainCircuit className="w-5 h-5" />
        </div>
      </div>
    </aside>
  );
};

