import React, { useEffect, useState } from 'react';
import {
  FileText,
  CheckCircle,
  AlertTriangle,
  GitCompare,
  Layers,
  Sparkles,
  ArrowRight,
  Clock,
  Loader2,
  Activity,
  Users
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { fetchDashboardStatsApi, loadSampleContractsApi } from '../services/api';
import { DashboardStats } from '../types';

interface DashboardPageProps {
  setActiveTab: (tab: string) => void;
  onSelectDocument: (docId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ setActiveTab, onSelectDocument }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingSamples, setLoadingSamples] = useState<boolean>(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchDashboardStatsApi();
      setStats(data);
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLoadSamples = async () => {
    setLoadingSamples(true);
    try {
      await loadSampleContractsApi();
      await loadData();
    } catch (err) {
      console.error('Failed to load samples:', err);
    } finally {
      setLoadingSamples(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
        <span className="text-xs font-mono">INITIALIZING LEGAL-BERT ANALYTICS ENGINE...</span>
      </div>
    );
  }

  const COLORS = ['#ef4444', '#f59e0b', '#10b981'];
  const pieData = stats ? [
    { name: 'Red (High Risk)', value: stats.reviewFlags.red },
    { name: 'Yellow (Review)', value: stats.reviewFlags.yellow },
    { name: 'Green (Normal)', value: stats.reviewFlags.green }
  ] : [];

  return (
    <div className="space-y-6">
      {/* Top Banner & Control Panel */}
      <div className="bg-slate-900 border border-slate-800 text-white p-6 rounded-xl shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-blue-400 uppercase tracking-widest mb-1">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>CONTROL PANEL • LEGAL-BERT ANALYSIS HUB</span>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight">Contract Intelligence Analytics</h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Real-time analytics across contract corpus, 20-class Legal-BERT clause classification, risk flags, and semantic delta tracking.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleLoadSamples}
            disabled={loadingSamples}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-xs font-bold tracking-wide flex items-center gap-2 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
          >
            {loadingSamples ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Layers className="w-3.5 h-3.5" />}
            <span>LOAD DEMO CONTRACT SUITE</span>
          </button>

          <button
            onClick={() => setActiveTab('upload')}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2 rounded-md text-xs font-bold tracking-wide flex items-center gap-2 transition-all cursor-pointer"
          >
            <span>NEW UPLOAD</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Metric Data Grid Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1">TOTAL DOCUMENTS</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">{stats?.totalDocuments || 0}</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">{stats?.analyzedDocuments || 0} Fully Analyzed</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1">CLAUSES CLASSIFIED</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">{stats?.totalClauses || 0}</span>
            <Layers className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-[10px] text-emerald-600 mt-2 font-mono font-bold">20 BERT Categories</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1">HIGH RISK FLAGS</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-red-600">{stats?.reviewFlags.red || 0}</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">{stats?.reviewFlags.yellow || 0} Review Warnings</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1">COMPARISONS RUN</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">{stats?.totalComparisons || 0}</span>
            <GitCompare className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">Sentence-BERT Diffed</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs col-span-2 lg:col-span-1">
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1">SYSTEM ACCOUNTS</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">{stats?.totalUsers || 0}</span>
            <Users className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">Role Auth Enabled</p>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid lg:grid-cols-3 gap-5">
        
        {/* Clause Distribution Bar Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">DISTRIBUTION BREAKDOWN</span>
              <h2 className="text-sm font-bold text-slate-900">Legal Clause Taxonomy Distribution</h2>
            </div>
            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono font-bold text-slate-700">
              Top Categories
            </span>
          </div>

          <div className="h-64">
            {stats && stats.categoryDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.categoryDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} angle={-30} textAnchor="end" />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', fontSize: '11px', borderRadius: '6px' }} />
                  <Bar dataKey="count" fill="#2563eb" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 font-mono">
                NO CONTRACT DATA YET. CLICK "LOAD DEMO CONTRACT SUITE".
              </div>
            )}
          </div>
        </div>

        {/* Risk Flags Donut Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">RISK EVALUATION</span>
            <h2 className="text-sm font-bold text-slate-900">AI Review Flags Summary</h2>
          </div>

          <div className="h-48 flex items-center justify-center">
            {stats && (stats.reviewFlags.red + stats.reviewFlags.yellow + stats.reviewFlags.green) > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', color: '#fff', fontSize: '11px', borderRadius: '6px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-400 font-mono text-center">NO RISK FLAGS LOGGED YET.</div>
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs font-mono">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                Red (High Risk)
              </span>
              <span className="font-bold text-slate-900">{stats?.reviewFlags.red || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                Yellow (Review Warning)
              </span>
              <span className="font-bold text-slate-900">{stats?.reviewFlags.yellow || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                Green (Standard Clause)
              </span>
              <span className="font-bold text-slate-900">{stats?.reviewFlags.green || 0}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Recent Activity Data Grid Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs space-y-0">
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">AUDIT LOG TRAIL</span>
            <h2 className="text-sm font-bold text-slate-900">Recent Platform Operations</h2>
          </div>
          <button
            onClick={() => setActiveTab('history')}
            className="text-xs text-blue-600 hover:text-blue-700 font-bold"
          >
            Full Vault History →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-200 tracking-wider">
              <tr>
                <th className="p-3 pl-5">Action</th>
                <th className="p-3">Details</th>
                <th className="p-3">User</th>
                <th className="p-3 text-right pr-5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {stats?.recentActivity && stats.recentActivity.length > 0 ? (
                stats.recentActivity.map((act, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 pl-5 font-mono text-[11px] font-bold text-blue-600">{act.action}</td>
                    <td className="p-3 font-medium text-slate-900 max-w-md truncate">{act.details}</td>
                    <td className="p-3 text-slate-600 font-mono text-[11px]">{act.userName}</td>
                    <td className="p-3 text-right pr-5 text-slate-500 text-[11px] font-mono">
                      {new Date(act.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-slate-400 font-mono">
                    NO ACTIVITY LOGGED YET.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Project Credits Footer */}
      <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-sans gap-2 pb-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700">LexiClause AI Pro</span>
          <span className="text-slate-300">•</span>
          <span>Deep Learning Contract Intelligence</span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-md text-slate-700 font-mono text-[11px]">
          <span>Developed & Maintained by</span>
          <span className="font-bold text-blue-700">Pramod Mahajan</span>
        </div>
      </div>
    </div>
  );
};

