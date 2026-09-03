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
      <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ede9fe] text-[#6355d8] text-xs font-semibold mb-2">
            <Search className="w-3.5 h-3.5 text-[#6355d8]" />
            <span>Contract Query Engine</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Clause Search & Taxonomy Query</h1>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Search for specific contractual terms, obligations, notice periods, or penalty triggers across ingested agreements.
          </p>
        </div>

        {/* Search Bar & Filters */}
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search keyword e.g. termination, 30 days notice, liability cap, payment..."
              className="w-full pl-10 pr-28 py-2.5 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:border-[#6355d8]"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bg-[#6355d8] hover:bg-[#5244ca] text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
            >
              Search
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Target Agreement:</label>
              <select
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-800 font-medium focus:outline-hidden focus:border-[#6355d8]"
              >
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>{d.filename}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Clause Category:</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-800 font-medium focus:outline-hidden focus:border-[#6355d8]"
              >
                <option value="ALL">All Categories</option>
                {[
                  'Payment', 'Termination', 'Confidentiality', 'Liability', 'Indemnification',
                  'Intellectual Property', 'Governing Law', 'Dispute Resolution', 'Penalty', 'Non-Compete'
                ].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Risk Flag Level:</label>
              <select
                value={reviewFilter}
                onChange={(e) => setReviewFilter(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-800 font-medium focus:outline-hidden focus:border-[#6355d8]"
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
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden space-y-0">
        <div className="bg-slate-50/70 p-4 border-b border-slate-200/80 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Matching Clauses ({results.length})</h2>
          <span className="text-xs text-slate-500 font-medium">Query Filter Active</span>
        </div>

        <div className="p-5 space-y-3">
          {results.length > 0 ? (
            results.map((c) => (
              <div
                key={c.id}
                className="p-4.5 bg-slate-50/60 rounded-xl border border-slate-200/70 space-y-2.5 hover:border-purple-300 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 text-xs">{c.clause_title || `Clause ${c.clause_number}`}</span>
                  <div className="flex items-center gap-2">
                    <span className="bg-[#ede9fe] border border-purple-200/80 text-[#6355d8] text-xs font-semibold px-2.5 py-0.5 rounded-full">
                      {c.category}
                    </span>
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                      c.review_level === 'RED' ? 'bg-rose-50 text-rose-700 border-rose-200/80' :
                      c.review_level === 'YELLOW' ? 'bg-amber-50 text-amber-800 border-amber-200/80' : 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                    }`}>
                      {c.review_level}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-sans">{c.clause_text}</p>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => {
                      onSelectDocument(c.document_id);
                      setActiveTab('analysis');
                    }}
                    className="text-xs text-[#6355d8] hover:text-[#5244ca] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <span>Open in Analysis Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs">
              No matching clauses found. Try adjusting search keywords or changing filter categories.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

