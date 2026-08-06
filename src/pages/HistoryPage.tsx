import React, { useEffect, useState } from 'react';
import {
  History,
  FileText,
  Search,
  Trash2,
  GitCompare,
  FileDown,
  Loader2,
  ExternalLink,
  Plus
} from 'lucide-react';
import { fetchDocumentsApi, deleteDocumentApi, loadSampleContractsApi } from '../services/api';
import { DocumentItem } from '../types';

interface HistoryPageProps {
  onSelectDocument: (docId: string) => void;
  onCompareDocument: (docId: string) => void;
  setActiveTab: (tab: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ onSelectDocument, onCompareDocument, setActiveTab }) => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    loadDocs();
  }, []);

  const loadDocs = async () => {
    setLoading(true);
    try {
      const list = await fetchDocumentsApi();
      setDocuments(list);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}" and all associated clause analysis records?`)) return;
    try {
      await deleteDocumentApi(id);
      await loadDocs();
    } catch (err: any) {
      alert(err.message || 'Delete failed.');
    }
  };

  const handleLoadSamples = async () => {
    try {
      await loadSampleContractsApi();
      await loadDocs();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = documents.filter(d => {
    const fn = (d.filename || '').toLowerCase();
    const dt = (d.document_type || (d as any).documentType || '').toLowerCase();
    const q = (searchQuery || '').toLowerCase();
    return fn.includes(q) || dt.includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider block mb-1">CONTRACT REGISTRY</span>
          <h1 className="text-xl font-bold text-slate-900">Document Vault & Processing Records</h1>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Manage legal agreements, inspect Legal-BERT analysis logs, launch comparisons, or purge vault entries.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleLoadSamples}
            className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3.5 py-2 rounded-md border border-slate-200 transition-colors cursor-pointer"
          >
            LOAD SAMPLE CONTRACTS
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>UPLOAD NEW CONTRACT</span>
          </button>
        </div>
      </div>

      {/* Filter and Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden space-y-0">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by contract title or type..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-800 focus:outline-hidden focus:border-blue-500 font-mono"
            />
          </div>
          <span className="text-xs font-mono font-bold text-slate-500">
            TOTAL RECORDS: {filtered.length}
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-500 gap-2 font-mono text-xs font-bold">
            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            <span>FETCHING DOCUMENT VAULT RECORDS...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400 space-y-2">
            <FileText className="w-10 h-10 mx-auto text-slate-300" />
            <p className="text-xs font-mono">No document records found matching filter criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-slate-100 text-slate-600 font-mono text-[10px] uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Document Title</th>
                  <th className="p-3.5">Agreement Type</th>
                  <th className="p-3.5">Pipeline Status</th>
                  <th className="p-3.5">File Size</th>
                  <th className="p-3.5">Ingested Date</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {filtered.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>{doc.filename}</span>
                    </td>
                    <td className="p-3.5 font-mono text-slate-600">{doc.document_type}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] border ${
                        doc.status === 'ANALYZED' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {doc.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-500 font-mono text-[11px]">{(doc.file_size / 1024).toFixed(1)} KB</td>
                    <td className="p-3.5 text-slate-500 font-mono text-[11px]">{new Date(doc.created_at).toLocaleDateString()}</td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        onClick={() => {
                          onSelectDocument(doc.id);
                          setActiveTab('analysis');
                        }}
                        className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-2.5 py-1 rounded font-bold text-[11px] transition-colors cursor-pointer"
                      >
                        OPEN AUDIT
                      </button>

                      <button
                        onClick={() => {
                          onCompareDocument(doc.id);
                          setActiveTab('comparison');
                        }}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 px-2.5 py-1 rounded font-bold text-[11px] transition-colors cursor-pointer"
                      >
                        COMPARE
                      </button>

                      <button
                        onClick={() => handleDelete(doc.id, doc.filename)}
                        className="text-red-500 hover:text-red-700 p-1 rounded inline-block cursor-pointer"
                        title="Delete Document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

