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
  Users,
  Download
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
import { getStoredDocuments, computeDashboardStats, seedDemoContracts, getDocumentRawText, triggerFileDownload } from '../services/documentStore';
import { DashboardStats, DocumentItem } from '../types';

interface DashboardPageProps {
  setActiveTab: (tab: string) => void;
  onSelectDocument: (docId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ setActiveTab, onSelectDocument }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingSamples, setLoadingSamples] = useState<boolean>(false);

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Calculate live local baseline stats from all stored/uploaded documents
      const localStats = computeDashboardStats();
      const docs = getStoredDocuments();
      setDocuments(docs);

      // 2. Attempt fetching from backend API and merge seamlessly
      try {
        const backendStats = await fetchDashboardStatsApi();
        if (backendStats && backendStats.totalDocuments > 0) {
          // Merge category distribution
          const catMap = new Map<string, number>();
          backendStats.categoryDistribution.forEach(c => catMap.set(c.category, c.count));
          localStats.categoryDistribution.forEach(c => {
            const current = catMap.get(c.category) || 0;
            catMap.set(c.category, Math.max(current, c.count));
          });
          const mergedCategories = Array.from(catMap.entries())
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count);

          setStats({
            totalUsers: Math.max(backendStats.totalUsers || 2, 2),
            totalDocuments: Math.max(backendStats.totalDocuments, localStats.totalDocuments, docs.length),
            analyzedDocuments: Math.max(backendStats.analyzedDocuments, localStats.analyzedDocuments, docs.length),
            totalClauses: Math.max(backendStats.totalClauses, localStats.totalClauses),
            totalComparisons: Math.max(backendStats.totalComparisons, localStats.totalComparisons),
            reviewFlags: {
              red: Math.max(backendStats.reviewFlags.red, localStats.reviewFlags.red),
              yellow: Math.max(backendStats.reviewFlags.yellow, localStats.reviewFlags.yellow),
              green: Math.max(backendStats.reviewFlags.green, localStats.reviewFlags.green)
            },
            categoryDistribution: mergedCategories,
            recentActivity: backendStats.recentActivity && backendStats.recentActivity.length > 0
              ? backendStats.recentActivity
              : localStats.recentActivity
          });
        } else {
          // Backend has 0 documents (e.g. serverless cold start / fresh deployment) -> use rich client store
          setStats(localStats);
        }
      } catch (backendErr) {
        // Backend offline or unreachable -> use rich client store
        setStats(localStats);
      }
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
      setStats(computeDashboardStats());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Re-fetch automatically whenever a document is uploaded, analyzed, or modified
    const handleDocumentUpdate = () => {
      loadData();
    };

    window.addEventListener('lexi-document-updated', handleDocumentUpdate);
    return () => {
      window.removeEventListener('lexi-document-updated', handleDocumentUpdate);
    };
  }, []);

  const handleLoadSamples = async () => {
    setLoadingSamples(true);
    try {
      // 1. Seed into persistent client store immediately
      seedDemoContracts();
      // 2. Trigger backend seeding if accessible
      try {
        await loadSampleContractsApi();
      } catch (err) {
        // ignore backend failure in serverless environment
      }
      await loadData();
    } catch (err) {
      console.error('Failed to load samples:', err);
    } finally {
      setLoadingSamples(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500 gap-2 text-xs font-semibold">
        <Loader2 className="w-5 h-5 animate-spin text-[#6355d8]" />
        <span>Initializing Legal-BERT analytics engine...</span>
      </div>
    );
  }

  const COLORS = ['#f43f5e', '#f59e0b', '#10b981'];
  const pieData = stats ? [
    { name: 'Red (High Risk)', value: stats.reviewFlags.red },
    { name: 'Yellow (Review)', value: stats.reviewFlags.yellow },
    { name: 'Green (Normal)', value: stats.reviewFlags.green }
  ] : [];

  return (
    <div className="space-y-6">
      {/* Top Banner & Control Panel */}
      <div className="bg-white border border-slate-200/80 p-6 sm:p-7 rounded-2xl shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ede9fe] text-[#6355d8] text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#6355d8]" />
            <span>Control Panel • Legal-BERT Analysis Hub</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Contract Intelligence Analytics</h1>
          <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
            Real-time analytics across contract corpus, 20-class Legal-BERT clause classification, risk flags, and semantic delta tracking.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleLoadSamples}
            disabled={loadingSamples}
            className="bg-[#6355d8] hover:bg-[#5244ca] text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loadingSamples ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Layers className="w-3.5 h-3.5" />}
            <span>Load Demo Contract Suite</span>
          </button>

          <button
            onClick={() => setActiveTab('upload')}
            className="bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200/80 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>New Upload</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Metric Data Grid Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block mb-1">Total Documents</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{stats?.totalDocuments || 0}</span>
            <div className="w-8 h-8 rounded-xl bg-[#ede9fe] text-[#6355d8] flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-medium">{stats?.analyzedDocuments || 0} Fully Analyzed</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block mb-1">Clauses Classified</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#6355d8]">{stats?.totalClauses || 0}</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#6355d8] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="text-[11px] text-[#6355d8] mt-2 font-semibold">20 BERT Categories</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block mb-1">High Risk Flags</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-rose-600">{stats?.reviewFlags.red || 0}</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-medium">{stats?.reviewFlags.yellow || 0} Review Warnings</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 block mb-1">Comparisons Run</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{stats?.totalComparisons || 0}</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <GitCompare className="w-4 h-4" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-medium">Sentence-BERT Diffed</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs col-span-2 lg:col-span-1">
          <span className="text-xs font-medium text-slate-500 block mb-1">System Accounts</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{stats?.totalUsers || 0}</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 font-medium">Role Auth Enabled</p>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid lg:grid-cols-3 gap-5">
        
        {/* Clause Distribution Bar Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="w-2 h-2 rounded-full bg-[#6355d8]" />
                <span className="text-xs font-semibold text-slate-500">Distribution Breakdown</span>
              </div>
              <h2 className="text-sm font-bold text-slate-900">Legal Clause Taxonomy Distribution</h2>
            </div>
            <span className="px-3 py-1 bg-[#ede9fe] border border-purple-200/80 rounded-full text-xs font-semibold text-[#6355d8]">
              Top Categories
            </span>
          </div>

          <div className="h-64">
            {stats && stats.categoryDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.categoryDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} angle={-30} textAnchor="end" />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e1b4b', color: '#fff', fontSize: '11px', borderRadius: '12px', border: 'none' }} />
                  <Bar dataKey="count" fill="#6355d8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No contract data yet. Click "Load Demo Contract Suite".
              </div>
            )}
          </div>
        </div>

        {/* Risk Flags Donut Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span className="text-xs font-semibold text-slate-500">Risk Evaluation</span>
            </div>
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
                  <Tooltip contentStyle={{ backgroundColor: '#1e1b4b', color: '#fff', fontSize: '11px', borderRadius: '12px', border: 'none' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-400 text-center">No risk flags logged yet.</div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                Red (High Risk)
              </span>
              <span className="font-bold text-slate-900">{stats?.reviewFlags.red || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                Yellow (Review Warning)
              </span>
              <span className="font-bold text-slate-900">{stats?.reviewFlags.yellow || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                Green (Standard Clause)
              </span>
              <span className="font-bold text-slate-900">{stats?.reviewFlags.green || 0}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Active Analyzed Documents Portfolio */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs">
        <div className="bg-slate-50/70 px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold text-slate-500">Active Corpus</span>
            </div>
            <h2 className="text-sm font-bold text-slate-900">Analyzed Legal Documents ({documents.length})</h2>
          </div>
          <button
            onClick={() => setActiveTab('upload')}
            className="text-xs text-[#6355d8] hover:text-[#5244ca] font-semibold flex items-center gap-1 cursor-pointer"
          >
            <span>+ Upload Another</span>
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {documents.map((docItem) => (
            <div
              key={docItem.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
            >
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#6355d8] border border-purple-100 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xs font-bold text-slate-900">{docItem.filename}</h3>
                    <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">
                      {docItem.status || 'ANALYZED'}
                    </span>
                    <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                      {docItem.document_type || 'Contract'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Uploaded on {new Date(docItem.created_at).toLocaleDateString()} • Ingested for Legal-BERT clause classification
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const text = getDocumentRawText(docItem.id, docItem.filename);
                    const dlName = docItem.filename.endsWith('.txt') ? docItem.filename : `${docItem.filename.replace(/\.[^/.]+$/, '')}.txt`;
                    triggerFileDownload(dlName, text);
                  }}
                  className="bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Download contract document"
                >
                  <Download className="w-3.5 h-3.5 text-slate-600" />
                  <span>Download</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectDocument(docItem.id)}
                  className="bg-[#6355d8] hover:bg-[#5244ca] text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                >
                  <span>Open in Clause Analysis</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity Data Grid Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs space-y-0">
        <div className="bg-slate-50/70 px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-[#6355d8]" />
              <span className="text-xs font-semibold text-slate-500">Audit Log Trail</span>
            </div>
            <h2 className="text-sm font-bold text-slate-900">Recent Platform Operations</h2>
          </div>
          <button
            onClick={() => setActiveTab('history')}
            className="text-xs text-[#6355d8] hover:text-[#5244ca] font-semibold cursor-pointer"
          >
            Full Vault History →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/70 text-slate-600 font-semibold text-[11px] border-b border-slate-200/80">
              <tr>
                <th className="p-3.5 pl-5">Action</th>
                <th className="p-3.5">Details</th>
                <th className="p-3.5">User</th>
                <th className="p-3.5 text-right pr-5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {stats?.recentActivity && stats.recentActivity.length > 0 ? (
                stats.recentActivity.map((act, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3.5 pl-5 text-xs font-semibold text-[#6355d8]">{act.action}</td>
                    <td className="p-3.5 font-medium text-slate-900 max-w-md truncate">{act.details}</td>
                    <td className="p-3.5 text-slate-600 text-xs">{act.userName}</td>
                    <td className="p-3.5 text-right pr-5 text-slate-500 text-xs">
                      {new Date(act.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-slate-400 text-xs">
                    No activity logged yet.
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
        <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200/80 px-3.5 py-1.5 rounded-xl text-slate-700 text-xs font-medium">
          <span>Developed & Maintained by</span>
          <span className="font-semibold text-[#6355d8]">Pramod Mahajan</span>
        </div>
      </div>
    </div>
  );
};

