import React, { useState, useEffect } from 'react';
import { Search, FileText, ArrowRight } from 'lucide-react';
import { fetchDocumentsApi, searchDocumentClausesApi } from '../services/api';
import { DocumentItem, ClauseItem } from '../types';

interface SearchPageProps {
  onSelectDocument: (docId: string) => void;
  setActiveTab: (tab: string) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({ onSelectDocument, setActiveTab }) => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [query, setQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [reviewFilter, setReviewFilter] = useState<string>('ALL');
  const [results, setResults] = useState<ClauseItem[]>([]);
  const [searching, setSearching] = useState<boolean>(false);

  useEffect(() => {
    loadDocs();
  }, []);

  const loadDocs = async () => {
    try {
      const list = await fetchDocumentsApi();
      setDocuments(list);
      if (list.length > 0) setSelectedDocId(list[0].id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedDocId) return;

    setSearching(true);
    try {
      const res = await searchDocumentClausesApi(selectedDocId, query, categoryFilter, reviewFilter);
      setResults(res);
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (selectedDocId) {
      handleSearch();
    }
  }, [selectedDocId, categoryFilter, reviewFilter]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-4">
        <div>
          <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider block mb-1">CONTRACT QUERY ENGINE</span>
          <h1 className="text-xl font-bold text-slate-900">Clause Search & Taxonomy Query</h1>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Search for specific contractual terms, obligations, notice periods, or penalty triggers across ingested agreements.
          </p>
        </div>

        {/* Search Bar & Filters */}
        <form onSubmit={handleSearch} className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search keyword e.g. termination, 30 days notice, liability cap, payment..."
              className="w-full pl-9 pr-28 py-2.5 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-hidden focus:border-blue-500 font-mono"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-xs font-bold transition-colors cursor-pointer"
            >
              SEARCH
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-mono">TARGET AGREEMENT:</label>
              <select
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs text-slate-800 font-mono font-semibold"
              >
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>{d.filename}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-mono">CLAUSE CATEGORY:</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs text-slate-800 font-mono font-semibold"
              >
                <option value="ALL">All Categories</option>
                {[
                  'Payment', 'Termination', 'Confidentiality', 'Liability', 'Indemnification',
                  'Intellectual Property', 'Governing Law', 'Dispute Resolution', 'Penalty', 'Non-Compete'
                ].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 font-mono">RISK FLAG LEVEL:</label>
              <select
                value={reviewFilter}
                onChange={(e) => setReviewFilter(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs text-slate-800 font-mono font-semibold"
              >
                <option value="ALL">All Risk Flag Levels</option>
                <option value="RED">RED (High Risk)</option>
                <option value="YELLOW">YELLOW (Review Warning)</option>
                <option value="GREEN">GREEN (Standard)</option>
              </select>
            </div>
          </div>
        </form>
      </div>

      {/* Search Results List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden space-y-0">
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Matching Clauses ({results.length})</h2>
          <span className="text-xs text-slate-500 font-mono font-bold">QUERY FILTER ACTIVE</span>
        </div>

        <div className="p-5 space-y-3">
          {results.length > 0 ? (
            results.map((c) => (
              <div
                key={c.id}
                className="p-4 bg-slate-50/50 rounded-lg border border-slate-200 space-y-2 hover:border-blue-400 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 text-xs">{c.clause_title || `Clause ${c.clause_number}`}</span>
                  <div className="flex items-center gap-2">
                    <span className="bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold font-mono px-2 py-0.5 rounded">
                      {c.category}
                    </span>
                    <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border ${
                      c.review_level === 'RED' ? 'bg-red-50 text-red-700 border-red-200' :
                      c.review_level === 'YELLOW' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                      {c.review_level}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-800 leading-relaxed font-sans">{c.clause_text}</p>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => {
                      onSelectDocument(c.document_id);
                      setActiveTab('analysis');
                    }}
                    className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <span>OPEN IN ANALYSIS WORKSPACE</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs font-mono">
              No matching clauses found. Try adjusting search keywords or changing filter categories.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

