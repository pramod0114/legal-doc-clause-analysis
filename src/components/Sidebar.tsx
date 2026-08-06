import React from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  FileText,
  GitCompare,
  Search,
  History,
  FileDown,
  Shield,
  Activity,
  Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedDocId: string | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, selectedDocId }) => {
  const { user } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Analysis Hub', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Document', icon: UploadCloud },
    { id: 'analysis', label: 'Contract Analysis', icon: FileText, badge: selectedDocId ? 'Active' : undefined },
    { id: 'comparison', label: 'Comparison Engine', icon: GitCompare },
    { id: 'search', label: 'In-Depth Search', icon: Search },
    { id: 'history', label: 'Document Vault', icon: History },
    { id: 'reports', label: 'Export Reports', icon: FileDown },
  ];

  if (user?.role === 'ADMIN') {
    navItems.push(
      { id: 'admin', label: 'Model Governance', icon: Shield },
      { id: 'model-performance', label: 'Model Metrics', icon: Activity }
    );
  }

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col justify-between shrink-0 py-4">
      <div className="space-y-6">
        <div>
          <div className="px-4 mb-3 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
            Main Menu
          </div>
          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-5 py-2.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-slate-800 text-blue-400 border-r-4 border-blue-500 font-bold'
                      : 'hover:bg-slate-800/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[9px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-mono font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Categories Quick Reference Box */}
        <div className="mx-4 bg-slate-950/60 rounded-lg p-3 border border-slate-800 text-xs space-y-1.5">
          <div className="flex items-center gap-2 text-slate-300 font-bold text-[11px]">
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span>Legal-BERT Classifier</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            20 standard categories: Payment, Termination, Indemnity, IP, Liability, Governing Law, Penalty, Force Majeure.
          </p>
        </div>
      </div>

      {/* Footer Disclaimer */}
      <div className="px-4 pt-4 border-t border-slate-800/80 bg-slate-950/50">
        <p className="text-[10px] leading-relaxed text-slate-500 font-mono">
          DISCLAIMER: AI-assisted analysis. Not a replacement for legal counsel.
        </p>
      </div>
    </aside>
  );
};

