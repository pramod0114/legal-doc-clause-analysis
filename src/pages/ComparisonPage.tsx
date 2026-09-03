import React, { useState, useEffect } from 'react';
import {
  GitCompare,
  CheckCircle,
  AlertTriangle,
  PlusCircle,
  MinusCircle,
  Sparkles,
  Loader2,
  Layers,
  ArrowRight
} from 'lucide-react';
import { fetchDocumentsApi, createComparisonApi, loadSampleContractsApi } from '../services/api';
import { DocumentItem, ContractComparison, ComparisonResultItem } from '../types';

export const ComparisonPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [docAId, setDocAId] = useState<string>('');
  const [docBId, setDocBId] = useState<string>('');
  const [comparison, setComparison] = useState<ContractComparison | null>(null);
  const [loadingDocs, setLoadingDocs] = useState<boolean>(true);
  const [comparing, setComparing] = useState<boolean>(false);
  const [filterType, setFilterType] = useState<string>('ALL');

  useEffect(() => {
    loadDocs();
  }, []);

  const loadDocs = async () => {
    setLoadingDocs(true);
    try {
      const list = await fetchDocumentsApi();
      setDocuments(list);

      if (list.length >= 2) {
        setDocAId(list[0].id);
        setDocBId(list[1].id);
      } else if (list.length === 1) {
        setDocAId(list[0].id);
      }
    } catch (err) {
      console.error('Error loading documents list:', err);
    } finally {
      setLoadingDocs(false);
    }
  };

  const handleRunComparison = async () => {
    if (!docAId || !docBId) return;
    if (docAId === docBId) {
      alert('Please select two distinct contracts for comparison.');
      return;
    }

    setComparing(true);
    try {
      const res = await createComparisonApi(docAId, docBId);
      setComparison(res);
    } catch (err: any) {
      alert(err.message || 'Comparison failed.');
    } finally {
      setComparing(false);
    }
  };

  const handleQuickDemoComparison = async () => {
    setComparing(true);
    try {
      await loadSampleContractsApi();
      const updatedList = await fetchDocumentsApi();
      setDocuments(updatedList);

      const emp1 = updatedList.find(d => d.id === 'sample-emp-v1') || updatedList[0];
      const emp2 = updatedList.find(d => d.id === 'sample-emp-v2') || updatedList[1];

      if (emp1 && emp2) {
        setDocAId(emp1.id);
        setDocBId(emp2.id);
        const res = await createComparisonApi(emp1.id, emp2.id);
        setComparison(res);
      }
    } catch (err: any) {
      alert(err.message || 'Quick comparison failed.');
    } finally {
      setComparing(false);
    }
  };

  const filteredResults = comparison?.results?.filter((r) => {
    if (filterType === 'ALL') return true;
    return r.change_type === filterType;
  }) || [];

  return (
    <div className="space-y-6">
      {/* Comparison Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ede9fe] text-[#6355d8] text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#6355d8]" />
            <span>Sentence-BERT Semantic Matching</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Side-by-Side Contract Delta Comparison</h1>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Sentence-BERT semantic embedding matching compares Contract A vs Contract B side-by-side, detecting modified terms, added clauses, and omitted obligations.
          </p>
        </div>

        {/* Contract Selectors */}
        <div className="grid md:grid-cols-2 gap-4 p-4 bg-slate-50/70 rounded-xl border border-slate-200/70">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Contract A (Baseline Version):</label>
            <select
              value={docAId}
              onChange={(e) => setDocAId(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-900 shadow-2xs focus:outline-hidden focus:border-[#6355d8]"
            >
              <option value="">-- Select First Contract --</option>
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.filename} ({d.document_type})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Contract B (Revised Version):</label>
            <select
              value={docBId}
              onChange={(e) => setDocBId(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-900 shadow-2xs focus:outline-hidden focus:border-[#6355d8]"
            >
              <option value="">-- Select Second Contract --</option>
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.filename} ({d.document_type})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            onClick={handleQuickDemoComparison}
            disabled={comparing}
            className="text-xs bg-white hover:bg-slate-50 text-slate-700 font-semibold px-4 py-2 rounded-xl border border-slate-200/90 shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#6355d8]" />
            <span>Load Demo Comparison (v1 vs v2)</span>
          </button>

          <button
            onClick={handleRunComparison}
            disabled={!docAId || !docBId || docAId === docBId || comparing}
            className="bg-[#6355d8] hover:bg-[#5244ca] text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            {comparing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Comparing Clauses...</span>
              </>
            ) : (
              <>
                <GitCompare className="w-4 h-4" />
                <span>Execute Deep Learning Comparison</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Comparison Results Area */}
      {comparison && (
        <div className="space-y-6">
          
          {/* Executive Comparison Summary Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500 block">Semantic Similarity</span>
              <p className="text-3xl font-bold text-[#6355d8] mt-1.5">
                {Math.round(comparison.similarity_score * 100)}%
              </p>
              <span className="text-[11px] text-slate-400 mt-0.5 block">Sentence-BERT cosine match</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500 block">Modified Clauses</span>
              <p className="text-3xl font-bold text-amber-600 mt-1.5">
                {comparison.total_changed}
              </p>
              <span className="text-[11px] text-slate-400 mt-0.5 block">Altered contractual terms</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500 block">Added Clauses</span>
              <p className="text-3xl font-bold text-emerald-600 mt-1.5">
                {comparison.total_added}
              </p>
              <span className="text-[11px] text-slate-400 mt-0.5 block">Newly inserted obligations</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
              <span className="text-xs font-medium text-slate-500 block">Removed Clauses</span>
              <p className="text-3xl font-bold text-rose-600 mt-1.5">
                {comparison.total_removed}
              </p>
              <span className="text-[11px] text-slate-400 mt-0.5 block">Deleted clauses or terms</span>
            </div>
          </div>

          {/* Side-by-Side Comparison List */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden space-y-0">
            <div className="bg-slate-50/70 p-4 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="w-2 h-2 rounded-full bg-[#6355d8]" />
                  <span className="text-xs font-semibold text-slate-500">Delta Breakdown</span>
                </div>
                <h2 className="text-sm font-bold text-slate-900">Side-by-Side Clause Differences</h2>
              </div>

              {/* Filter */}
              <div className="flex items-center gap-2 text-xs">
                <span className="font-medium text-slate-600">Filter:</span>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-800 font-semibold shadow-2xs focus:outline-hidden focus:border-[#6355d8]"
                >
                  <option value="ALL">All Clauses ({comparison.results?.length || 0})</option>
                  <option value="MODIFIED">Modified ({comparison.total_changed})</option>
                  <option value="ADDED">Added ({comparison.total_added})</option>
                  <option value="REMOVED">Removed ({comparison.total_removed})</option>
                  <option value="SAME">Identical / Same</option>
                </select>
              </div>
            </div>

            <div className="p-5 space-y-4">
              {filteredResults.map((res, idx) => {
                const isSame = res.change_type === 'SAME';
                const isModified = res.change_type === 'MODIFIED';
                const isAdded = res.change_type === 'ADDED';
                const isRemoved = res.change_type === 'REMOVED';

                return (
                  <div
                    key={idx}
                    className={`rounded-2xl border p-4.5 transition-all ${
                      isSame ? 'border-slate-200 bg-slate-50/40' :
                      isModified ? 'border-amber-200 bg-amber-50/30' :
                      isAdded ? 'border-emerald-200 bg-emerald-50/30' : 'border-rose-200 bg-rose-50/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-200/80 text-xs">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full font-semibold text-[11px] border ${
                          isSame ? 'bg-slate-100 text-slate-700 border-slate-200' :
                          isModified ? 'bg-amber-100/70 text-amber-800 border-amber-200' :
                          isAdded ? 'bg-emerald-100/70 text-emerald-800 border-emerald-200' : 'bg-rose-100/70 text-rose-800 border-rose-200'
                        }`}>
                          {res.change_type}
                        </span>
                        <span className="font-bold text-slate-900">{res.category}</span>
                      </div>

                      <span className="text-xs font-semibold text-slate-600">
                        Similarity: <strong className="text-slate-800">{Math.round(res.similarity_score * 100)}%</strong>
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 text-xs">
                      {/* Left: Contract A */}
                      <div className="space-y-1.5 p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                        <span className="font-semibold text-slate-500 text-[11px] block">Contract A:</span>
                        <p className={res.clause_a_text ? 'text-slate-800 leading-relaxed' : 'text-slate-400 italic'}>
                          {res.clause_a_text || '[Clause absent in Contract A]'}
                        </p>
                      </div>

                      {/* Right: Contract B */}
                      <div className="space-y-1.5 p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                        <span className="font-semibold text-slate-500 text-[11px] block">Contract B:</span>
                        <p className={res.clause_b_text ? 'text-slate-800 leading-relaxed' : 'text-slate-400 italic'}>
                          {res.clause_b_text || '[Clause removed in Contract B]'}
                        </p>
                      </div>
                    </div>

                    {res.difference_description && (
                      <div className="mt-3 text-xs text-amber-900 bg-amber-50/80 p-3 rounded-xl border border-amber-200/80">
                        <strong>Difference Note:</strong> {res.difference_description}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

