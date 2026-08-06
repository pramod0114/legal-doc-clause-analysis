import React, { useEffect, useState, useRef } from 'react';
import {
  FileText,
  AlertTriangle,
  CheckCircle,
  ShieldAlert,
  Search,
  Tag,
  Sparkles,
  GitCompare,
  FileDown,
  Loader2,
  Calendar,
  DollarSign,
  Clock,
  Building,
  Info
} from 'lucide-react';
import { fetchDocumentDetailsApi, analyzeDocumentApi } from '../services/api';
import { DocumentItem, ClauseItem, DocumentSummary, ExtractedField } from '../types';

interface AnalysisPageProps {
  documentId: string | null;
  setActiveTab: (tab: string) => void;
  onCompareWith: (docId: string) => void;
}

export const AnalysisPage: React.FC<AnalysisPageProps> = ({ documentId, setActiveTab, onCompareWith }) => {
  const [doc, setDoc] = useState<DocumentItem | null>(null);
  const [clauses, setClauses] = useState<ClauseItem[]>([]);
  const [summary, setSummary] = useState<DocumentSummary | null>(null);
  const [extractedFields, setExtractedFields] = useState<ExtractedField[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [rightTab, setRightTab] = useState<'summary' | 'clauses' | 'entities' | 'search'>('summary');
  const [activeClauseId, setActiveClauseId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [reviewFilter, setReviewFilter] = useState<string>('ALL');

  const clauseRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!documentId) return;
    loadDetails();
  }, [documentId]);

  const loadDetails = async () => {
    if (!documentId) return;
    setLoading(true);
    try {
      const data = await fetchDocumentDetailsApi(documentId);
      setDoc(data.document);
      setClauses(data.clauses);
      setSummary(data.summary);
      setExtractedFields(data.extractedFields);

      if (data.clauses.length === 0) {
        handleRunAnalysis();
      }
    } catch (err) {
      console.error('Error loading document details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunAnalysis = async () => {
    if (!documentId) return;
    setAnalyzing(true);
    try {
      const res = await analyzeDocumentApi(documentId);
      setSummary(res.summary);
      setClauses(res.clauses);
      if (doc) setDoc({ ...doc, status: 'ANALYZED' });
    } catch (err) {
      console.error('Analysis error:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  const scrollToClause = (clauseId: string) => {
    setActiveClauseId(clauseId);
    const element = clauseRefs.current[clauseId];
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (!documentId) {
    return (
      <div className="bg-white p-10 rounded-xl border border-slate-200 text-center space-y-4 max-w-xl mx-auto my-12 shadow-2xs">
        <FileText className="w-10 h-10 text-slate-400 mx-auto" />
        <h2 className="text-base font-bold text-slate-900">No Document Active in Workspace</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Select an agreement from the Document Vault or upload a contract file to run Legal-BERT classification.
        </p>
        <button
          onClick={() => setActiveTab('upload')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-xs font-bold shadow-2xs inline-block cursor-pointer"
        >
          UPLOAD CONTRACT FILE
        </button>
      </div>
    );
  }

  if (loading || analyzing) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500 gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
        <p className="text-xs font-mono font-bold text-slate-800 uppercase tracking-wide">PROCESSING LEGAL-BERT CLAUSE EXTRACTION & RISK EVALUATION...</p>
        <p className="text-[11px] text-slate-500 font-mono">Tokenizing clauses, computing embeddings & scoring risk flags</p>
      </div>
    );
  }

  const filteredClauses = clauses.filter(c => {
    const text = (c.clause_text || (c as any).clauseText || '').toLowerCase();
    const cat = (c.category || '').toLowerCase();
    const query = (searchQuery || '').toLowerCase();
    const matchesSearch = !query || text.includes(query) || cat.includes(query);
    const matchesCat = categoryFilter === 'ALL' || c.category === categoryFilter;
    const revLevel = c.review_level || (c as any).reviewLevel;
    const matchesRev = reviewFilter === 'ALL' || revLevel === reviewFilter;
    return matchesSearch && matchesCat && matchesRev;
  });

  return (
    <div className="space-y-4">
      {/* Document Header Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base font-bold text-slate-900 truncate">{doc?.filename}</h1>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase border ${
              summary?.overallRisk === 'HIGH' ? 'bg-red-50 text-red-700 border-red-200' :
              summary?.overallRisk === 'MEDIUM' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}>
              RISK: {summary?.overallRisk || 'LOW'}
            </span>
            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono font-bold text-slate-700">
              {doc?.file_type}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 font-mono">
            {clauses.length} CLAUSES EXTRACTED • LEGAL-BERT NEURAL MODEL ANALYZED
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onCompareWith(documentId)}
            className="bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <GitCompare className="w-3.5 h-3.5 text-blue-600" />
            <span>COMPARE WITH SECOND CONTRACT</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>EXPORT AUDIT REPORT</span>
          </button>
        </div>
      </div>

      {/* Dual Pane Interactive Split View */}
      <div className="grid lg:grid-cols-2 gap-5 items-start">
        
        {/* LEFT PANE: Raw Document Text with Clause Anchors */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col h-[740px]">
          <div className="bg-slate-900 text-slate-200 p-3 text-xs font-bold flex items-center justify-between border-b border-slate-800">
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" />
              Document Clause Source Text
            </span>
            <span className="text-[10px] font-mono text-slate-400">SELECT CLAUSE TO ANCHOR</span>
          </div>

          <div className="p-4 overflow-y-auto space-y-3.5 flex-1 text-xs text-slate-800 leading-relaxed font-sans">
            {clauses.map((c) => {
              const isSelected = activeClauseId === c.id;
              const title = c.clause_title || (c as any).clauseTitle || `Clause ${c.clause_number || (c as any).clauseNumber}`;
              const revLevel = c.review_level || (c as any).reviewLevel;
              const text = c.clause_text || (c as any).clauseText || '';
              return (
                <div
                  key={c.id}
                  ref={(el) => (clauseRefs.current[c.id] = el)}
                  onClick={() => setActiveClauseId(c.id)}
                  className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-500 ring-2 ring-blue-300 shadow-2xs'
                      : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100/80'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold mb-1">
                    <span className="text-blue-700 font-mono text-xs">
                      {title}
                    </span>
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      revLevel === 'RED' ? 'bg-red-100 text-red-700' :
                      revLevel === 'YELLOW' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {c.category}
                    </span>
                  </div>
                  <p className="text-slate-800 leading-relaxed text-[12px]">{text}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT PANE: Deep Learning AI Analysis Controls & Tabs */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col h-[740px]">
          {/* Tabs Navigation */}
          <div className="bg-slate-50 border-b border-slate-200 p-1 flex items-center gap-1 text-xs font-bold">
            <button
              onClick={() => setRightTab('summary')}
              className={`flex-1 py-2 rounded text-center transition-colors cursor-pointer ${
                rightTab === 'summary' ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Executive Summary
            </button>

            <button
              onClick={() => setRightTab('clauses')}
              className={`flex-1 py-2 rounded text-center transition-colors cursor-pointer ${
                rightTab === 'clauses' ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Clauses ({clauses.length})
            </button>

            <button
              onClick={() => setRightTab('entities')}
              className={`flex-1 py-2 rounded text-center transition-colors cursor-pointer ${
                rightTab === 'entities' ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Extracted Info
            </button>

            <button
              onClick={() => setRightTab('search')}
              className={`flex-1 py-2 rounded text-center transition-colors cursor-pointer ${
                rightTab === 'search' ? 'bg-white text-blue-700 shadow-2xs border border-slate-200 font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Search
            </button>
          </div>

          <div className="p-4 overflow-y-auto flex-1 space-y-4 text-xs">
            
            {/* TAB 1: EXECUTIVE SUMMARY */}
            {rightTab === 'summary' && summary && (
              <div className="space-y-4">
                <div className="p-4 bg-slate-900 text-white rounded-xl space-y-2 border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">DOCUMENT RISK EVALUATION</span>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-lg font-extrabold text-white">{summary.overallRisk} RISK CONTRACT</span>
                      <p className="text-xs text-slate-300 mt-0.5 font-mono">{summary.redFlags} High Risk Flags • {summary.yellowFlags} Review Warnings</p>
                    </div>
                    <div className="text-right font-mono text-xs text-blue-400 font-bold">
                      {summary.totalClauses} CLAUSES
                    </div>
                  </div>
                </div>

                {/* Key Extracted Terms */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">KEY OBLIGATIONS & TERMS</span>
                  
                  <div className="grid grid-cols-1 gap-2">
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="font-bold text-slate-900 block text-[11px] font-mono">PAYMENT TERMS:</span>
                      <p className="text-slate-700 text-xs mt-0.5 leading-relaxed">{summary.paymentTerms}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="font-bold text-slate-900 block text-[11px] font-mono">TERMINATION TERMS:</span>
                      <p className="text-slate-700 text-xs mt-0.5 leading-relaxed">{summary.terminationTerms}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="font-bold text-slate-900 block text-[11px] font-mono">CONFIDENTIALITY:</span>
                      <p className="text-slate-700 text-xs mt-0.5 leading-relaxed">{summary.confidentialityTerms}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <span className="font-bold text-slate-900 block text-[11px] font-mono">GOVERNING LAW:</span>
                      <p className="text-slate-700 text-xs mt-0.5 leading-relaxed">{summary.governingLaw}</p>
                    </div>
                  </div>
                </div>

                {/* Missing Standard Clauses Alert */}
                {summary.missingRecommended.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-amber-900 space-y-1">
                    <span className="font-bold flex items-center gap-1.5 text-xs">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      MISSING STANDARD PROTECTIVE CLAUSES:
                    </span>
                    <p className="text-[11px] text-amber-800">
                      Agreement omits: <strong>{summary.missingRecommended.join(', ')}</strong>.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: CLAUSES LIST */}
            {rightTab === 'clauses' && (
              <div className="space-y-3">
                {/* Filters */}
                <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="p-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-800 font-mono"
                  >
                    <option value="ALL">All Categories</option>
                    {Array.from(new Set(clauses.map(c => c.category))).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>

                  <select
                    value={reviewFilter}
                    onChange={(e) => setReviewFilter(e.target.value)}
                    className="p-1.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-800 font-mono"
                  >
                    <option value="ALL">All Risk Flags</option>
                    <option value="RED">RED (High Risk)</option>
                    <option value="YELLOW">YELLOW (Warning)</option>
                    <option value="GREEN">GREEN (Standard)</option>
                  </select>
                </div>

                <div className="space-y-3">
                  {filteredClauses.map((c) => {
                    const title = c.clause_title || (c as any).clauseTitle || `Clause ${c.clause_number || (c as any).clauseNumber}`;
                    const revLevel = c.review_level || (c as any).reviewLevel;
                    const text = c.clause_text || (c as any).clauseText || '';
                    const revReason = c.review_reason || (c as any).reviewReason;

                    return (
                      <div
                        key={c.id}
                        onClick={() => scrollToClause(c.id)}
                        className={`p-3 rounded-lg border transition-all cursor-pointer hover:border-blue-400 ${
                          activeClauseId === c.id ? 'bg-blue-50/80 border-blue-500 shadow-2xs' : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-bold text-slate-900 truncate">{title}</span>
                          <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200">
                            {Math.round((c.confidence || 0.85) * 100)}% MATCH
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                            {c.category}
                          </span>

                          <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border ${
                            revLevel === 'RED' ? 'bg-red-50 text-red-700 border-red-200' :
                            revLevel === 'YELLOW' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}>
                            FLAG: {revLevel}
                          </span>
                        </div>

                        <p className="text-slate-700 line-clamp-3 leading-relaxed text-[11px]">{text}</p>

                        {revReason && (
                          <div className="mt-2 text-[10px] p-2 rounded bg-slate-50 border border-slate-200 text-slate-700 font-mono">
                            AI Reason: {revReason}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: EXTRACTED ENTITIES & FIELDS */}
            {rightTab === 'entities' && (
              <div className="space-y-4">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">EXTRACTED METADATA ENTITIES</span>
                
                <div className="space-y-2">
                  {extractedFields.length > 0 ? (
                    extractedFields.map((f, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                        <span className="font-bold text-slate-800 text-xs">{f.name}</span>
                        <span className="font-mono text-blue-700 font-bold text-xs">{f.value}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-slate-400 text-center py-6 font-mono text-xs">
                      NO SPECIFIC ENTITIES LOGGED.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: SEARCH IN CONTRACT */}
            {rightTab === 'search' && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search clause keyword or category..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-800 focus:outline-hidden focus:border-blue-500 font-mono"
                  />
                </div>

                <div className="space-y-2">
                  {filteredClauses.map((c) => {
                    const title = c.clause_title || (c as any).clauseTitle || `Clause ${c.clause_number || (c as any).clauseNumber}`;
                    const text = c.clause_text || (c as any).clauseText || '';
                    return (
                      <div
                        key={c.id}
                        onClick={() => scrollToClause(c.id)}
                        className="p-3 bg-slate-50 rounded-lg border border-slate-200 hover:border-blue-400 cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span>{title}</span>
                          <span className="text-[10px] text-blue-600 font-mono">{c.category}</span>
                        </div>
                        <p className="text-slate-700 line-clamp-2 text-[11px]">{text}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};

