import React, { useState, useEffect } from 'react';
import { FileDown, Printer, Scale, ShieldAlert } from 'lucide-react';
import { fetchDocumentsApi, fetchDocumentDetailsApi } from '../services/api';
import { DocumentItem, ClauseItem, DocumentSummary } from '../types';

export const ReportsPage: React.FC<{ documentId: string | null }> = ({ documentId }) => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>(documentId || '');
  const [clauses, setClauses] = useState<ClauseItem[]>([]);
  const [summary, setSummary] = useState<DocumentSummary | null>(null);
  const [doc, setDoc] = useState<DocumentItem | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    loadDocList();
  }, []);

  useEffect(() => {
    if (selectedDocId) {
      loadReportDetails(selectedDocId);
    }
  }, [selectedDocId]);

  const loadDocList = async () => {
    try {
      const list = await fetchDocumentsApi();
      setDocuments(list);
      if (!selectedDocId && list.length > 0) {
        setSelectedDocId(list[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadReportDetails = async (id: string) => {
    setLoading(true);
    try {
      const data = await fetchDocumentDetailsApi(id);
      setDoc(data.document);
      setClauses(data.clauses);
      setSummary(data.summary);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header Controls */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider block mb-1">AUDIT EXPORT HUB</span>
          <h1 className="text-xl font-bold text-slate-900">Legal Document Analysis Audit Report</h1>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Generate printable or PDF-exportable legal audit reports containing Legal-BERT metrics and clause flags.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedDocId}
            onChange={(e) => setSelectedDocId(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-300 rounded text-xs font-semibold font-mono text-slate-800"
          >
            {documents.map((d) => (
              <option key={d.id} value={d.id}>{d.filename}</option>
            ))}
          </select>

          <button
            onClick={handlePrint}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-xs font-bold shadow-2xs flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>PRINT / SAVE PDF REPORT</span>
          </button>
        </div>
      </div>

      {/* Printable Report Document Container */}
      <div id="printable-report" className="bg-white p-8 sm:p-12 rounded-xl border border-slate-200 shadow-sm space-y-6 text-slate-900 font-sans">
        
        {/* Report Header */}
        <div className="border-b-2 border-slate-900 pb-6 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 text-white rounded flex items-center justify-center font-bold text-lg shadow-2xs">
              L
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-slate-900 uppercase">LexiClause AI Pro Audit Report</h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">Automated Legal-BERT Clause Classification Audit</p>
            </div>
          </div>

          <div className="text-right text-xs text-slate-600 font-mono">
            <p><strong>REPORT DATE:</strong> {new Date().toLocaleDateString()}</p>
            <p><strong>DOCUMENT ID:</strong> {doc?.id || 'N/A'}</p>
          </div>
        </div>

        {/* Mandatory Disclaimer Box */}
        <div className="bg-amber-50 border border-amber-300 p-3 rounded-lg text-[11px] text-amber-950 leading-relaxed flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>LEGAL DISCLAIMER:</strong> This report is generated automatically using deep learning neural models for research and decision support. It does NOT constitute formal attorney representation or binding legal counsel.
          </span>
        </div>

        {/* Contract Overview Meta */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200 text-xs">
          <div>
            <span className="text-[10px] text-slate-500 font-mono font-bold uppercase block">AGREEMENT FILE:</span>
            <span className="font-bold text-slate-900 truncate block">{doc?.filename}</span>
          </div>

          <div>
            <span className="text-[10px] text-slate-500 font-mono font-bold uppercase block">EXTRACTED CLAUSES:</span>
            <span className="font-bold text-slate-900">{clauses.length} Clauses</span>
          </div>

          <div>
            <span className="text-[10px] text-slate-500 font-mono font-bold uppercase block">OVERALL RISK LEVEL:</span>
            <span className="font-bold text-blue-700 uppercase font-mono">{summary?.overallRisk || 'LOW'} RISK</span>
          </div>

          <div>
            <span className="text-[10px] text-slate-500 font-mono font-bold uppercase block">NLP MODEL:</span>
            <span className="font-bold text-slate-900 font-mono">Legal-BERT 1.2</span>
          </div>
        </div>

        {/* Summary Breakdown */}
        {summary && (
          <div className="space-y-3">
            <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider block">KEY CONTRACTUAL OBLIGATIONS</span>
            
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="font-bold text-slate-900 text-[11px] font-mono block">PAYMENT TERMS:</span>
                <p className="text-slate-700 mt-1 leading-relaxed">{summary.paymentTerms}</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="font-bold text-slate-900 text-[11px] font-mono block">TERMINATION TERMS:</span>
                <p className="text-slate-700 mt-1 leading-relaxed">{summary.terminationTerms}</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="font-bold text-slate-900 text-[11px] font-mono block">CONFIDENTIALITY:</span>
                <p className="text-slate-700 mt-1 leading-relaxed">{summary.confidentialityTerms}</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="font-bold text-slate-900 text-[11px] font-mono block">GOVERNING LAW:</span>
                <p className="text-slate-700 mt-1 leading-relaxed">{summary.governingLaw}</p>
              </div>
            </div>
          </div>
        )}

        {/* Detailed Clauses Table */}
        <div className="space-y-3">
          <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider block">CLASSIFIED CLAUSES BREAKDOWN</span>

          <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
            <thead className="bg-slate-100 text-slate-600 font-mono text-[10px] uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-2.5">#</th>
                <th className="p-2.5">Category</th>
                <th className="p-2.5">Confidence</th>
                <th className="p-2.5">Risk Flag</th>
                <th className="p-2.5">Clause Text</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {clauses.map((c) => (
                <tr key={c.id}>
                  <td className="p-2.5 font-bold font-mono">{c.clause_number}</td>
                  <td className="p-2.5 font-bold text-blue-700 font-mono">{c.category}</td>
                  <td className="p-2.5 font-mono">{Math.round(c.confidence * 100)}%</td>
                  <td className="p-2.5 font-bold">
                    <span className={`px-2 py-0.5 rounded font-mono text-[10px] border ${
                      c.review_level === 'RED' ? 'bg-red-50 text-red-700 border-red-200' :
                      c.review_level === 'YELLOW' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                      {c.review_level}
                    </span>
                  </td>
                  <td className="p-2.5 text-slate-800 text-[11px] leading-relaxed max-w-sm">{c.clause_text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="pt-6 border-t border-slate-200 text-center text-[10px] text-slate-500 font-mono space-y-1">
          <p className="font-bold text-slate-700 uppercase">LexiClause AI Pro Deep Learning Legal System</p>
          <p>Generated for evaluation under MCA Dissertation Project Framework.</p>
        </div>

      </div>
    </div>
  );
};

