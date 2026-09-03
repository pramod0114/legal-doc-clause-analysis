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

  const [notification, setNotification] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 5000);
  };

  const generateReportHtml = () => {
    const filename = doc?.filename || 'Document';
    const dateStr = new Date().toLocaleDateString();

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>LexiClause AI Pro Audit Report - ${filename}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 40px; color: #0f172a; line-height: 1.5; background: #fff; }
    .header { border-bottom: 3px solid #0f172a; padding-bottom: 20px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center; }
    .logo { background: #2563eb; color: white; padding: 6px 14px; font-weight: bold; font-size: 20px; border-radius: 6px; display: inline-block; }
    .disclaimer { background: #fef3c7; border: 1px solid #fde047; padding: 12px 16px; border-radius: 8px; font-size: 12px; color: #713f12; margin-bottom: 24px; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 24px; font-size: 13px; }
    .label { font-size: 10px; color: #64748b; font-weight: bold; text-transform: uppercase; font-family: monospace; }
    .val { font-weight: bold; color: #0f172a; margin-top: 2px; }
    .summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 24px; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px 16px; border-radius: 8px; font-size: 12px; }
    .card-title { font-weight: bold; color: #0f172a; font-family: monospace; font-size: 11px; margin-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 12px; }
    th { background: #f1f5f9; text-align: left; padding: 10px; font-family: monospace; font-size: 11px; text-transform: uppercase; border-bottom: 2px solid #cbd5e1; }
    td { padding: 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    .badge-RED { background: #fef2f2; color: #dc2626; border: 1px solid #fca5a5; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-family: monospace; font-size: 10px; }
    .badge-YELLOW { background: #fefce8; color: #ca8a04; border: 1px solid #fde047; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-family: monospace; font-size: 10px; }
    .badge-GREEN { background: #f0fdf4; color: #16a34a; border: 1px solid #86efac; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-family: monospace; font-size: 10px; }
    .print-btn-bar { margin-bottom: 20px; text-align: right; }
    .btn { background: #2563eb; color: white; border: none; padding: 10px 20px; font-weight: bold; border-radius: 6px; cursor: pointer; font-size: 13px; }
    @media print {
      .print-btn-bar { display: none; }
      body { margin: 0; }
    }
  </style>
</head>
<body>
  <div class="print-btn-bar">
    <button class="btn" onclick="window.print()">🖨️ Print or Save as PDF</button>
  </div>
  <div class="header">
    <div>
      <span class="logo">L</span>
      <h2 style="display:inline-block; margin-left: 12px; margin-top:0; margin-bottom:0; text-transform: uppercase;">LexiClause AI Pro Audit Report</h2>
      <div style="font-size: 11px; color: #64748b; font-family: monospace;">Automated Legal-BERT Clause Classification Audit</div>
    </div>
    <div style="text-align: right; font-size: 12px; font-family: monospace;">
      <div><strong>REPORT DATE:</strong> ${dateStr}</div>
      <div><strong>DOCUMENT ID:</strong> ${doc?.id || 'N/A'}</div>
    </div>
  </div>

  <div class="disclaimer">
    <strong>LEGAL DISCLAIMER:</strong> This report is generated automatically using deep learning neural models for research and decision support. It does NOT constitute formal attorney representation or binding legal counsel.
  </div>

  <div class="grid">
    <div>
      <div class="label">AGREEMENT FILE</div>
      <div class="val">${filename}</div>
    </div>
    <div>
      <div class="label">CLAUSES EXTRACTED</div>
      <div class="val">${clauses.length} Clauses</div>
    </div>
    <div>
      <div class="label">OVERALL RISK</div>
      <div class="val" style="color:#2563eb;">${summary?.overallRisk || 'LOW'} RISK</div>
    </div>
    <div>
      <div class="label">NLP MODEL</div>
      <div class="val">Legal-BERT 1.2</div>
    </div>
  </div>

  ${summary ? `
  <div style="font-size: 11px; font-weight: bold; font-family: monospace; color: #64748b; margin-bottom: 8px;">KEY CONTRACTUAL OBLIGATIONS</div>
  <div class="summary-grid">
    <div class="card"><div class="card-title">PAYMENT TERMS</div>${summary.paymentTerms}</div>
    <div class="card"><div class="card-title">TERMINATION TERMS</div>${summary.terminationTerms}</div>
    <div class="card"><div class="card-title">CONFIDENTIALITY</div>${summary.confidentialityTerms}</div>
    <div class="card"><div class="card-title">GOVERNING LAW</div>${summary.governingLaw}</div>
  </div>
  ` : ''}

  <div style="font-size: 11px; font-weight: bold; font-family: monospace; color: #64748b; margin-bottom: 8px; margin-top: 24px;">CLASSIFIED CLAUSES BREAKDOWN</div>
  <table>
    <thead>
      <tr>
        <th style="width: 40px;">#</th>
        <th>Category</th>
        <th>Confidence</th>
        <th>Risk Flag</th>
        <th>Clause Text</th>
      </tr>
    </thead>
    <tbody>
      ${clauses.map(c => `
        <tr>
          <td style="font-weight: bold; font-family: monospace;">${c.clause_number || (c as any).clauseNumber}</td>
          <td style="font-weight: bold; color: #2563eb; font-family: monospace;">${c.category}</td>
          <td style="font-family: monospace;">${Math.round((c.confidence || 0.85) * 100)}%</td>
          <td><span class="badge-${c.review_level || (c as any).reviewLevel}">${c.review_level || (c as any).reviewLevel}</span></td>
          <td style="line-height: 1.4; color: #334155;">${c.clause_text || (c as any).clauseText}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 16px; text-align: center; font-size: 11px; color: #94a3b8; font-family: monospace;">
    LexiClause AI Pro Deep Learning Legal System • Evaluation Framework Report
  </div>
</body>
</html>`;
  };

  const generateReportTxt = () => {
    const filename = doc?.filename || 'Document';
    const dateStr = new Date().toLocaleDateString();

    let txt = `=================================================================\n`;
    txt += `LEXICLAUSE AI PRO - LEGAL DOCUMENT AUDIT REPORT\n`;
    txt += `=================================================================\n`;
    txt += `DOCUMENT: ${filename}\n`;
    txt += `REPORT DATE: ${dateStr}\n`;
    txt += `DOCUMENT ID: ${doc?.id || 'N/A'}\n`;
    txt += `OVERALL RISK: ${summary?.overallRisk || 'LOW'}\n`;
    txt += `TOTAL CLAUSES: ${clauses.length}\n`;
    txt += `=================================================================\n\n`;

    txt += `LEGAL DISCLAIMER:\n`;
    txt += `This report is generated automatically using deep learning neural models for research and decision support. It does NOT constitute formal attorney representation or binding legal counsel.\n\n`;

    if (summary) {
      txt += `-----------------------------------------------------------------\n`;
      txt += `KEY CONTRACTUAL OBLIGATIONS SUMMARY\n`;
      txt += `-----------------------------------------------------------------\n`;
      txt += `Payment Terms: ${summary.paymentTerms}\n\n`;
      txt += `Termination Terms: ${summary.terminationTerms}\n\n`;
      txt += `Confidentiality: ${summary.confidentialityTerms}\n\n`;
      txt += `Governing Law: ${summary.governingLaw}\n\n`;
    }

    txt += `-----------------------------------------------------------------\n`;
    txt += `CLASSIFIED CLAUSES (${clauses.length})\n`;
    txt += `-----------------------------------------------------------------\n`;

    clauses.forEach((c) => {
      const cNum = c.clause_number || (c as any).clauseNumber;
      const cTitle = c.clause_title || (c as any).clauseTitle;
      const cText = c.clause_text || (c as any).clauseText;
      const cRevLevel = c.review_level || (c as any).reviewLevel;
      const cRevReason = c.review_reason || (c as any).reviewReason;

      txt += `\n[Clause ${cNum}] - ${c.category.toUpperCase()} | Flag: ${cRevLevel} | Match: ${Math.round((c.confidence || 0.85) * 100)}%\n`;
      if (cTitle) txt += `Title: ${cTitle}\n`;
      txt += `Text: ${cText}\n`;
      if (cRevReason) txt += `AI Flag Reason: ${cRevReason}\n`;
      txt += `-----------------------------------------------------------------\n`;
    });

    return txt;
  };

  const handleDownloadHtml = () => {
    const htmlContent = generateReportHtml();
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (doc?.filename || 'contract').replace(/[^a-z0-9]/gi, '_');
    link.href = url;
    link.download = `LexiClause_Audit_Report_${safeName}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice(`Downloaded HTML Audit Report for "${doc?.filename || 'Document'}"! Open file to print/save as PDF.`);
  };

  const handleDownloadTxt = () => {
    const txtContent = generateReportTxt();
    const blob = new Blob([txtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (doc?.filename || 'contract').replace(/[^a-z0-9]/gi, '_');
    link.href = url;
    link.download = `LexiClause_Audit_Report_${safeName}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice(`Downloaded Text Audit Report for "${doc?.filename || 'Document'}"!`);
  };

  const handlePrint = () => {
    // Attempt standard window.print
    try {
      window.print();
    } catch (e) {
      console.warn('window.print() error in iframe, falling back to html report download', e);
    }
    // Also trigger HTML report download as fallback so the user always receives their file!
    handleDownloadHtml();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Notification banner */}
      {notification && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3 rounded-lg text-xs font-bold font-mono flex items-center justify-between shadow-2xs print:hidden animate-fade-in">
          <span>✅ {notification}</span>
          <button onClick={() => setNotification(null)} className="text-emerald-700 hover:text-emerald-900 text-xs">✕</button>
        </div>
      )}

      {/* Top Header Controls */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[#6355d8]" />
            <span className="text-xs font-semibold text-slate-500">Audit Export</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Legal Document Analysis Audit Report</h1>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Generate printable or PDF-exportable legal audit reports containing Legal-BERT metrics and clause flags.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedDocId}
            onChange={(e) => setSelectedDocId(e.target.value)}
            className="px-3.5 py-2 bg-white border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 shadow-2xs cursor-pointer focus:outline-hidden focus:border-[#6355d8]"
          >
            {documents.map((d) => (
              <option key={d.id} value={d.id}>{d.filename}</option>
            ))}
          </select>

          <button
            onClick={handlePrint}
            title="Trigger Print dialog & Download PDF"
            className="bg-[#6355d8] hover:bg-[#5244ca] text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>

          <button
            onClick={handleDownloadHtml}
            title="Download formatted HTML audit report file"
            className="bg-white border border-[#6355d8]/40 text-[#6355d8] hover:bg-purple-50 px-4 py-2 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <FileDown className="w-4 h-4" />
            <span>HTML Report</span>
          </button>

          <button
            onClick={handleDownloadTxt}
            title="Download plain text audit report file"
            className="bg-white border border-slate-200/90 text-slate-700 hover:bg-slate-50 px-3.5 py-2 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <FileDown className="w-4 h-4 text-slate-500" />
            <span>TXT Report</span>
          </button>
        </div>
      </div>

      {/* Printable Report Document Container */}
      <div id="printable-report" className="bg-white p-8 sm:p-10 rounded-2xl border border-slate-200/80 shadow-2xs space-y-6 text-slate-900 font-sans">
        
        {/* Report Header */}
        <div className="border-b border-slate-200/80 pb-6 flex items-start justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 bg-[#ede9fe] text-[#6355d8] rounded-2xl flex items-center justify-center font-bold text-lg shadow-2xs border border-purple-100">
              <Scale className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">LexiClause AI Audit Report</h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">Automated Legal-BERT Clause Classification Audit</p>
            </div>
          </div>

          <div className="text-right text-xs text-slate-500 font-medium">
            <p><span className="text-slate-400">Report Date:</span> <strong className="text-slate-700">{new Date().toLocaleDateString()}</strong></p>
            <p className="mt-0.5"><span className="text-slate-400">Document ID:</span> <span className="font-mono text-slate-700">{doc?.id || 'sample-msa'}</span></p>
          </div>
        </div>

        {/* Disclaimer Box */}
        <div className="bg-amber-50/70 border border-amber-200/80 p-3.5 rounded-xl text-xs text-amber-900 leading-relaxed flex items-center gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong className="font-bold">Legal Disclaimer:</strong> This report is generated automatically using deep learning neural models for research and decision support. It does not constitute formal attorney representation or binding legal counsel.
          </span>
        </div>

        {/* Contract Overview Meta */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50/70 rounded-xl border border-slate-200/70 text-xs">
          <div>
            <span className="text-[11px] text-slate-500 font-medium block">Agreement File</span>
            <span className="font-bold text-slate-900 truncate block mt-0.5">{doc?.filename || 'Sample_Master_Services_Agreement.pdf'}</span>
          </div>

          <div>
            <span className="text-[11px] text-slate-500 font-medium block">Extracted Clauses</span>
            <span className="font-bold text-slate-900 block mt-0.5">{clauses.length} Clauses</span>
          </div>

          <div>
            <span className="text-[11px] text-slate-500 font-medium block">Overall Risk Level</span>
            <span className={`font-bold uppercase mt-0.5 inline-block ${
              summary?.overallRisk === 'HIGH' ? 'text-rose-600' :
              summary?.overallRisk === 'MEDIUM' ? 'text-amber-600' : 'text-emerald-600'
            }`}>
              {summary?.overallRisk || 'LOW'} Risk
            </span>
          </div>

          <div>
            <span className="text-[11px] text-slate-500 font-medium block">NLP Model</span>
            <span className="font-bold text-slate-900 block mt-0.5">Legal-BERT 1.2</span>
          </div>
        </div>

        {/* Summary Breakdown */}
        {summary && (
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wide block">Key Contractual Obligations</span>
            
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-2xs">
                <span className="font-bold text-slate-900 text-xs block mb-1">Payment Terms</span>
                <p className="text-slate-600 leading-relaxed">{summary.paymentTerms}</p>
              </div>

              <div className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-2xs">
                <span className="font-bold text-slate-900 text-xs block mb-1">Termination Terms</span>
                <p className="text-slate-600 leading-relaxed">{summary.terminationTerms}</p>
              </div>

              <div className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-2xs">
                <span className="font-bold text-slate-900 text-xs block mb-1">Confidentiality</span>
                <p className="text-slate-600 leading-relaxed">{summary.confidentialityTerms}</p>
              </div>

              <div className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-2xs">
                <span className="font-bold text-slate-900 text-xs block mb-1">Governing Law</span>
                <p className="text-slate-600 leading-relaxed">{summary.governingLaw}</p>
              </div>
            </div>
          </div>
        )}

        {/* Clause Classification Table */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">Classified Clauses Audit</span>
            <span className="text-xs text-slate-500 font-medium">{clauses.length} items logged</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold text-[11px] border-b border-slate-200/80">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Confidence</th>
                  <th className="p-3">Risk Flag</th>
                  <th className="p-3">Clause Text</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {clauses.map((c, i) => {
                  const cNum = c.clause_number || (c as any).clauseNumber || (i + 1);
                  const revLevel = c.review_level || (c as any).reviewLevel || 'LOW';
                  return (
                    <tr key={c.id || i} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-3 font-semibold text-slate-500">{cNum}</td>
                      <td className="p-3 font-bold text-[#6355d8] whitespace-nowrap">{c.category}</td>
                      <td className="p-3 text-slate-600 whitespace-nowrap">{Math.round((c.confidence || 0.85) * 100)}%</td>
                      <td className="p-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-md font-semibold text-[10px] ${
                          revLevel === 'HIGH' || revLevel === 'RED' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                          revLevel === 'MEDIUM' || revLevel === 'YELLOW' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
                          'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}>
                          {revLevel}
                        </span>
                      </td>
                      <td className="p-3 text-slate-700 leading-relaxed min-w-[300px]">
                        {c.clause_text || (c as any).clauseText}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Signature Block */}
        <div className="pt-6 border-t border-slate-200/80 text-center text-xs text-slate-400">
          <p>Generated by LexiClause AI • Legal-BERT Deep Learning Audit Pipeline</p>
        </div>
      </div>
    </div>
  );
};

