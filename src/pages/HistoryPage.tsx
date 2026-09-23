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
  Plus,
  Download
} from 'lucide-react';
import { fetchDocumentsApi, deleteDocumentApi, loadSampleContractsApi } from '../services/api';
import { getStoredDocuments, seedDemoContracts, getDocumentRawText, triggerFileDownload } from '../services/documentStore';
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
      const storedDocs = getStoredDocuments();
      try {
        const backendList = await fetchDocumentsApi();
        if (backendList && backendList.length > 0) {
          // Merge unique docs
          const map = new Map<string, DocumentItem>();
          backendList.forEach(d => map.set(d.id, d));
          storedDocs.forEach(d => {
            if (!map.has(d.id)) map.set(d.id, d);
          });
          setDocuments(Array.from(map.values()));
        } else {
          setDocuments(storedDocs);
        }
      } catch {
        setDocuments(storedDocs);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
      setDocuments(getStoredDocuments());
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}" and all associated clause analysis records?`)) return;
    try {
      localStorage.removeItem('lexi_client_doc_' + id);
      const remaining = getStoredDocuments().filter(d => d.id !== id);
      localStorage.setItem('lexi_document_registry', JSON.stringify(remaining));
      window.dispatchEvent(new CustomEvent('lexi-document-updated'));
      try {
        await deleteDocumentApi(id);
      } catch {}
      await loadDocs();
    } catch (err: any) {
      alert(err.message || 'Delete failed.');
    }
  };

  const handleDownloadDocument = (doc: DocumentItem) => {
    const filename = doc.filename || 'Contract.txt';
    const text = getDocumentRawText(doc.id, filename);
    const downloadName = filename.endsWith('.txt') ? filename : `${filename.replace(/\.[^/.]+$/, '')}.txt`;
    triggerFileDownload(downloadName, text);
  };

  const handleLoadSamples = async () => {
    try {
      seedDemoContracts();
      try {
        await loadSampleContractsApi();
      } catch {}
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
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#6355d8]" />
            <span className="text-xs font-semibold text-slate-500">Document Registry</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Document Vault & Processing Records</h1>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Manage legal agreements, inspect Legal-BERT analysis logs, launch comparisons, or purge vault entries.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleLoadSamples}
            className="text-xs bg-white hover:bg-slate-50 text-slate-700 font-semibold px-4 py-2 rounded-xl border border-slate-200/90 shadow-2xs transition-colors cursor-pointer"
          >
            Load Sample Contracts
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className="bg-[#6355d8] hover:bg-[#5244ca] text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Upload New Contract</span>
          </button>
        </div>
      </div>

      {/* Filter and Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden space-y-0">
        <div className="p-4 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by contract title or type..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:border-[#6355d8]"
            />
          </div>
          <span className="text-xs font-medium text-slate-500">
            Total Records: <strong className="text-slate-700">{filtered.length}</strong>
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-500 gap-2 text-xs font-semibold">
            <Loader2 className="w-5 h-5 animate-spin text-[#6355d8]" />
            <span>Fetching document vault records...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400 space-y-2">
            <FileText className="w-10 h-10 mx-auto text-slate-300" />
            <p className="text-xs">No document records found matching filter criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-slate-50/70 text-slate-600 font-semibold text-[11px] border-b border-slate-200/80">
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
                  <tr key={doc.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#ede9fe] text-[#6355d8] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <span>{doc.filename}</span>
                    </td>
                    <td className="p-3.5 text-slate-600 font-medium">{doc.document_type}</td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full font-semibold text-[11px] border ${
                        doc.status === 'ANALYZED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80' : 'bg-amber-50 text-amber-700 border-amber-200/80'
                      }`}>
                        {doc.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-500 font-medium text-xs">{(doc.file_size / 1024).toFixed(1)} KB</td>
                    <td className="p-3.5 text-slate-500 font-medium text-xs">{new Date(doc.created_at).toLocaleDateString()}</td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleDownloadDocument(doc)}
                        className="bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-xl font-semibold text-xs transition-colors cursor-pointer inline-flex items-center gap-1"
                        title="Download contract file to device"
                      >
                        <Download className="w-3.5 h-3.5 text-slate-600" />
                        <span>Download</span>
                      </button>

                      <button
                        onClick={() => {
                          onSelectDocument(doc.id);
                          setActiveTab('analysis');
                        }}
                        className="bg-[#6355d8]/10 hover:bg-[#6355d8]/20 text-[#6355d8] border border-[#6355d8]/20 px-3 py-1.5 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Open Audit
                      </button>

                      <button
                        onClick={() => {
                          onCompareDocument(doc.id);
                          setActiveTab('comparison');
                        }}
                        className="bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Compare
                      </button>

                      <button
                        onClick={() => handleDelete(doc.id, doc.filename)}
                        className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg inline-block cursor-pointer transition-colors"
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

