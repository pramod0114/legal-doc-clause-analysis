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
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-500/10 border border-blue-500/20 text-blue-700 text-xs font-mono font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>SENTENCE-BERT EMBEDDING MATCHING ENGINE</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">Side-by-Side Contract Delta Comparison</h1>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Sentence-BERT semantic embedding matching compares Contract A vs Contract B side-by-side, detecting modified terms, added clauses, and omitted obligations.
          </p>
        </div>

        {/* Contract Selectors */}
        <div className="grid md:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider">CONTRACT A (BASELINE VERSION):</label>
            <select
              value={docAId}
              onChange={(e) => setDocAId(e.target.value)}
              className="w-full p-2 bg-white border border-slate-300 rounded-md text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-blue-500"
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
            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider">CONTRACT B (REVISED VERSION):</label>
            <select
              value={docBId}
              onChange={(e) => setDocBId(e.target.value)}
              className="w-full p-2 bg-white border border-slate-300 rounded-md text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-blue-500"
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
            className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-4 py-2 rounded-md border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-blue-600" />
            <span>LOAD DEMO COMPARISON (v1 vs v2)</span>
          </button>

          <button
            onClick={handleRunComparison}
            disabled={!docAId || !docBId || docAId === docBId || comparing}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md text-xs font-bold shadow-2xs flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            {comparing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>COMPARING CLAUSES...</span>
              </>
            ) : (
              <>
                <GitCompare className="w-4 h-4" />
                <span>EXECUTE DEEP LEARNING COMPARISON</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Comparison Results Area */}
      {comparison && (
        <div className="space-y-6">
          
          {/* Executive Comparison Summary Metrics */}
          <div className="bg-slate-900 text-white p-6 rounded-xl shadow-md border border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">SEMANTIC SIMILARITY</span>
              <p className="text-3xl font-extrabold font-mono text-blue-400 mt-1">
                {Math.round(comparison.similarity_score * 100)}%
              </p>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">MODIFIED CLAUSES</span>
              <p className="text-3xl font-extrabold font-mono text-amber-400 mt-1">
                {comparison.total_changed}
              </p>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">ADDED CLAUSES</span>
              <p className="text-3xl font-extrabold font-mono text-emerald-400 mt-1">
                {comparison.total_added}
              </p>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">REMOVED CLAUSES</span>
              <p className="text-3xl font-extrabold font-mono text-red-400 mt-1">
                {comparison.total_removed}
              </p>
            </div>
          </div>

          {/* Side-by-Side Comparison List */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden space-y-0">
            <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">DELTA BREAKDOWN</span>
                <h2 className="text-sm font-bold text-slate-900">Side-by-Side Clause Differences</h2>
              </div>

              {/* Filter */}
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-slate-600 font-mono text-[11px]">FILTER:</span>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="p-1.5 bg-white border border-slate-300 rounded text-xs text-slate-800 font-mono font-semibold"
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
                    className={`rounded-lg border p-4 transition-all ${
                      isSame ? 'border-slate-200 bg-slate-50/50' :
                      isModified ? 'border-amber-300 bg-amber-50/20' :
                      isAdded ? 'border-emerald-300 bg-emerald-50/20' : 'border-red-300 bg-red-50/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-200/80 text-xs">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] border ${
                          isSame ? 'bg-slate-200 text-slate-800 border-slate-300' :
                          isModified ? 'bg-amber-100 text-amber-900 border-amber-300' :
                          isAdded ? 'bg-emerald-100 text-emerald-900 border-emerald-300' : 'bg-red-100 text-red-900 border-red-300'
                        }`}>
                          {res.change_type}
                        </span>
                        <span className="font-bold text-slate-900">{res.category}</span>
                      </div>

                      <span className="text-[11px] font-mono font-bold text-slate-600">
                        SIMILARITY: {Math.round(res.similarity_score * 100)}%
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 text-xs">
                      {/* Left: Contract A */}
                      <div className="space-y-1 p-3 rounded bg-white border border-slate-200">
                        <span className="font-mono font-bold text-slate-500 text-[10px] uppercase block">Contract A Text:</span>
                        <p className={res.clause_a_text ? 'text-slate-900 leading-relaxed' : 'text-slate-400 italic font-mono'}>
                          {res.clause_a_text || '[Clause absent in Contract A]'}
                        </p>
                      </div>

                      {/* Right: Contract B */}
                      <div className="space-y-1 p-3 rounded bg-white border border-slate-200">
                        <span className="font-mono font-bold text-slate-500 text-[10px] uppercase block">Contract B Text:</span>
                        <p className={res.clause_b_text ? 'text-slate-900 leading-relaxed' : 'text-slate-400 italic font-mono'}>
                          {res.clause_b_text || '[Clause removed in Contract B]'}
                        </p>
                      </div>
                    </div>

                    {res.difference_description && (
                      <div className="mt-3 text-[11px] font-mono text-amber-950 bg-amber-100/80 p-2 rounded border border-amber-300">
                        Difference Note: {res.difference_description}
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

