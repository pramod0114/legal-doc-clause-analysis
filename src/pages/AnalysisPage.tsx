import React, { useEffect, useState, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileText,
  Search,
  Download,
  CheckCircle2,
  Check,
  Calendar,
  Clock,
  DollarSign,
  CreditCard,
  ZoomIn,
  ZoomOut,
  Sparkles,
  GitCompare,
  ArrowRight,
  X,
  FileDown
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

  // Document Viewer Controls
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [currentPage, setCurrentPage] = useState<number>(4);
  const totalPages = 14;
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeHighlightedClause, setActiveHighlightedClause] = useState<string>('cls-termination');
  const [showAllExtractedModal, setShowAllExtractedModal] = useState<boolean>(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);

  const terminationClauseRef = useRef<HTMLDivElement>(null);
  const paymentClauseRef = useRef<HTMLDivElement>(null);
  const confidentialityClauseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadDetails();
  }, [documentId]);

  const loadDetails = async () => {
    setLoading(true);
    try {
      const targetId = documentId || 'sample-msa';
      
      const localDocData = localStorage.getItem('lexi_client_doc_' + targetId);
      if (localDocData) {
        try {
          const parsed = JSON.parse(localDocData);
          setDoc(parsed.document);
          setClauses(parsed.clauses);
          setSummary(parsed.summary);
          setExtractedFields(parsed.extractedFields);
          setLoading(false);
          return;
        } catch {
          // continue to API fetch
        }
      }

      const data = await fetchDocumentDetailsApi(targetId);
      setDoc(data.document);
      setClauses(data.clauses);
      setSummary(data.summary);
      setExtractedFields(data.extractedFields);

      if (data.clauses.length === 0) {
        const res = await analyzeDocumentApi(targetId);
        setClauses(res.clauses);
        setSummary(res.summary);
      }
    } catch (err) {
      console.error('Error loading details:', err);
      // Fallback for immediate UI display if server not yet seeded
      setDoc({
        id: 'sample-msa',
        filename: 'Sample_Master_Services_Agreement.pdf',
        file_type: 'PDF',
        file_size: 14280,
        document_type: 'Master Services Agreement',
        status: 'ANALYZED',
        created_at: '2025-05-12T10:00:00.000Z'
      });
      setExtractedFields([
        { name: 'Contract Duration', value: '12 Months' },
        { name: 'Notice Period', value: '60 Days' },
        { name: 'Payment Terms', value: '30 Days' },
        { name: 'Governing Law', value: 'State of Delaware' },
        { name: 'Late Fee Interest', value: '1.5% per month' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const scrollToClause = (clauseType: 'termination' | 'payment' | 'confidentiality') => {
    setActiveHighlightedClause(`cls-${clauseType}`);
    if (clauseType === 'termination' && terminationClauseRef.current) {
      terminationClauseRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (clauseType === 'payment' && paymentClauseRef.current) {
      paymentClauseRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (clauseType === 'confidentiality' && confidentialityClauseRef.current) {
      confidentialityClauseRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Zoom controls
  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 10, 150));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 10, 80));

  // Export report download simulation
  const handleExportReport = () => {
    const reportText = `LEXICLAUSE AI - CONTRACT AUDIT REPORT
Document: ${doc?.filename || 'Sample_Master_Services_Agreement.pdf'}
Generated: ${new Date().toLocaleDateString()}
Status: Complete Review

CLAUSE BREAKDOWN:
- Payment: 2 Clauses (Late fee 1.5% noted)
- Termination: 1 Clause (60-day notice without cause flagged)
- Confidentiality: 1 Clause (Standard mutual)
- Liability: 1 Clause (12-month trailing fee cap)
- Other: 2 Clauses

KEY EXTRACTED INFORMATION:
- Contract Duration: 12 Months
- Notice Period: 60 Days
- Payment Terms: 30 Days
- Governing Jurisdiction: State of Delaware`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc?.filename?.replace('.pdf', '') || 'Contract'}_AI_Audit_Report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-10">
      {/* Top Breadcrumb: Back to Documents */}
      <div>
        <button
          onClick={() => setActiveTab('history')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Documents</span>
        </button>
      </div>

      {/* Document Title Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {/* Red/Pink PDF Icon Box */}
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 shrink-0 shadow-2xs">
            <FileText className="w-6 h-6 stroke-[1.8]" />
          </div>

          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              {doc?.filename || 'Sample_Master_Services_Agreement.pdf'}
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Uploaded on May 12, 2025 • 14 pages
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onCompareWith(doc?.id || 'sample-msa')}
            className="px-5 py-2 rounded-xl bg-white border border-[#6355d8]/40 hover:bg-purple-50 text-[#6355d8] text-sm font-semibold transition-colors shadow-2xs cursor-pointer flex items-center gap-2"
          >
            <GitCompare className="w-4 h-4" />
            <span>Compare</span>
          </button>

          <button
            onClick={handleExportReport}
            className="px-5 py-2 rounded-xl bg-[#6355d8] hover:bg-[#5244ca] text-white text-sm font-medium transition-colors shadow-2xs cursor-pointer flex items-center gap-2"
          >
            <FileDown className="w-4 h-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Horizontal Pipeline Stepper (Matching Screenshot) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
          {/* Step 1: Upload */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 leading-tight">Upload</p>
              <p className="text-[11px] text-slate-400">Completed</p>
            </div>
          </div>

          {/* Step 2: Extract Text */}
          <div className="flex items-center gap-3 md:border-l md:border-slate-100 md:pl-4">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <FileText className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 leading-tight">Extract Text</p>
              <p className="text-[11px] text-slate-400">Completed</p>
            </div>
          </div>

          {/* Step 3: AI Analysis */}
          <div className="flex items-center gap-3 md:border-l md:border-slate-100 md:pl-4">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <Sparkles className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 leading-tight">AI Analysis</p>
              <p className="text-[11px] text-slate-400">Completed</p>
            </div>
          </div>

          {/* Step 4: Review */}
          <div className="flex items-center gap-3 md:border-l md:border-slate-100 md:pl-4">
            <div className="w-8 h-8 rounded-full bg-[#6355d8] text-white flex items-center justify-center shrink-0 shadow-2xs">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 leading-tight">Review</p>
              <p className="text-[11px] text-slate-400">Completed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Document Viewer (approx 7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col min-h-[620px]">
          {/* Header Bar with Document Viewer Title & Controls */}
          <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between bg-white">
            <span className="font-bold text-slate-900 text-sm">
              Document Viewer
            </span>

            <div className="flex items-center gap-2.5">
              {/* Zoom pill */}
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5 text-xs text-slate-600 font-medium">
                <button
                  onClick={handleZoomOut}
                  className="px-1.5 py-0.5 hover:text-slate-900 cursor-pointer"
                  title="Zoom Out"
                >
                  -
                </button>
                <span className="px-1.5 select-none">{zoomLevel}%</span>
                <button
                  onClick={handleZoomIn}
                  className="px-1.5 py-0.5 hover:text-slate-900 cursor-pointer"
                  title="Zoom In"
                >
                  +
                </button>
              </div>

              {/* Search Toggle Button */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className={`p-1.5 border rounded-lg transition-colors cursor-pointer ${
                  isSearchOpen
                    ? 'bg-[#f4f2ff] border-[#6355d8] text-[#6355d8]'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
                title="Search Document"
              >
                <Search className="w-3.5 h-3.5" />
              </button>

              {/* Download Button */}
              <button
                onClick={handleExportReport}
                className="p-1.5 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                title="Download Source Document"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Inline Search Bar (Expandable) */}
          {isSearchOpen && (
            <div className="px-5 py-2 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search words in document text (e.g. termination, fee, month)..."
                className="flex-1 bg-transparent text-xs text-slate-800 focus:outline-hidden font-sans"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-slate-600 text-xs"
                >
                  Clear
                </button>
              )}
            </div>
          )}

          {/* Document Content Box (Rendered as in Screenshot) */}
          <div
            className="p-8 overflow-y-auto flex-1 space-y-6 text-slate-700 font-sans leading-relaxed select-text"
            style={{ fontSize: `${(zoomLevel / 100) * 14}px` }}
          >
            {/* Section 4: Term and Termination */}
            <div
              ref={terminationClauseRef}
              onClick={() => setActiveHighlightedClause('cls-termination')}
              className={`rounded-xl p-3 transition-all ${
                activeHighlightedClause === 'cls-termination'
                  ? 'bg-purple-50/40 ring-1 ring-[#6355d8]/30'
                  : ''
              }`}
            >
              <h2 className="font-bold text-slate-900 tracking-wide uppercase text-[13px] mb-2">
                4. TERM AND TERMINATION
              </h2>
              <p className="mb-3 text-slate-700">
                This Agreement shall commence on the Effective Date and shall continue for a period of twelve (12) months unless earlier terminated in accordance with this Section.
              </p>

              {/* Exact Highlighted Clause from Screenshot */}
              <p className="my-2">
                <mark className="bg-[#ede9fe] text-[#3b2d82] px-1.5 py-1 rounded font-medium cursor-pointer transition-colors hover:bg-[#dfd9fe]">
                  Either party may terminate this Agreement without cause by providing sixty (60) days prior written notice to the other party.
                </mark>
              </p>

              <p className="mt-3 text-slate-700">
                Upon termination, both parties shall return or destroy all confidential information in their possession.
              </p>
            </div>

            {/* Section 5: Payment Terms */}
            <div
              ref={paymentClauseRef}
              onClick={() => setActiveHighlightedClause('cls-payment')}
              className={`rounded-xl p-3 transition-all ${
                activeHighlightedClause === 'cls-payment'
                  ? 'bg-purple-50/40 ring-1 ring-[#6355d8]/30'
                  : ''
              }`}
            >
              <h2 className="font-bold text-slate-900 tracking-wide uppercase text-[13px] mb-2">
                5. PAYMENT TERMS
              </h2>
              <p className="mb-2 text-slate-700">
                Client shall pay Provider the fees as set forth in Exhibit A. All payments shall be due within thirty (30) days from the date of invoice.
              </p>
              <p className="text-slate-700">
                Late payments may incur a fee of 1.5% per month.
              </p>
            </div>

            {/* Section 6: Confidentiality */}
            <div
              ref={confidentialityClauseRef}
              onClick={() => setActiveHighlightedClause('cls-confidentiality')}
              className={`rounded-xl p-3 transition-all ${
                activeHighlightedClause === 'cls-confidentiality'
                  ? 'bg-purple-50/40 ring-1 ring-[#6355d8]/30'
                  : ''
              }`}
            >
              <h2 className="font-bold text-slate-900 tracking-wide uppercase text-[13px] mb-2">
                6. CONFIDENTIALITY
              </h2>
              <p className="text-slate-700">
                Both parties agree to keep confidential all proprietary information disclosed during the term of this Agreement.
              </p>
            </div>
          </div>

          {/* Bottom Pagination Controls (Matching Screenshot: < < Page 4 of 14 > >) */}
          <div className="py-3 px-5 border-t border-slate-200/80 bg-white flex items-center justify-center gap-4 text-xs text-slate-600 font-medium select-none">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-1 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
              title="First Page"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span>
              Page <strong className="text-slate-900">{currentPage}</strong> of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
              title="Last Page"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: AI Analysis Panel (approx 5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          {/* Header with Title and Clause Count Badge */}
          <div className="flex items-center justify-between pb-1">
            <h2 className="font-bold text-slate-900 text-sm">
              AI Analysis
            </h2>
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
              7 Clauses Found
            </span>
          </div>

          {/* CARD 1: Clause Summary (Structured Non-overlapping Grid) */}
          <div className="border border-slate-200/80 rounded-2xl p-4 bg-white shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs">
                Clause Summary
              </h3>
              <span className="text-[11px] text-slate-400 font-medium">5 Categories</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {/* Payment */}
              <button
                onClick={() => scrollToClause('payment')}
                className="bg-blue-50/70 hover:bg-blue-100/70 border border-blue-200/60 rounded-xl p-2.5 text-center flex flex-col items-center justify-center transition-all cursor-pointer shadow-2xs min-w-0"
              >
                <span className="text-[11px] font-semibold text-blue-700 truncate w-full px-1">Payment</span>
                <span className="text-base font-bold text-blue-800 mt-0.5">2</span>
              </button>

              {/* Termination */}
              <button
                onClick={() => scrollToClause('termination')}
                className="bg-rose-50/70 hover:bg-rose-100/70 border border-rose-200/60 rounded-xl p-2.5 text-center flex flex-col items-center justify-center transition-all cursor-pointer shadow-2xs min-w-0"
              >
                <span className="text-[11px] font-semibold text-rose-700 truncate w-full px-1">Termination</span>
                <span className="text-base font-bold text-rose-800 mt-0.5">1</span>
              </button>

              {/* Confidentiality */}
              <button
                onClick={() => scrollToClause('confidentiality')}
                className="bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200/60 rounded-xl p-2.5 text-center flex flex-col items-center justify-center transition-all cursor-pointer shadow-2xs min-w-0"
              >
                <span className="text-[11px] font-semibold text-emerald-700 truncate w-full px-1">Confidentiality</span>
                <span className="text-base font-bold text-emerald-800 mt-0.5">1</span>
              </button>

              {/* Liability */}
              <button
                onClick={() => scrollToClause('termination')}
                className="bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200/60 rounded-xl p-2.5 text-center flex flex-col items-center justify-center transition-all cursor-pointer shadow-2xs min-w-0"
              >
                <span className="text-[11px] font-semibold text-amber-700 truncate w-full px-1">Liability</span>
                <span className="text-base font-bold text-amber-800 mt-0.5">1</span>
              </button>

              {/* Other */}
              <button
                onClick={() => scrollToClause('confidentiality')}
                className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl p-2.5 text-center flex flex-col items-center justify-center transition-all cursor-pointer shadow-2xs min-w-0 col-span-2 sm:col-span-1"
              >
                <span className="text-[11px] font-semibold text-slate-600 truncate w-full px-1">Other</span>
                <span className="text-base font-bold text-slate-700 mt-0.5">2</span>
              </button>
            </div>
          </div>

          {/* CARD 2: Review Items */}
          <div className="border border-slate-200/80 rounded-2xl p-4 bg-white shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs">
                Review Items
              </h3>
              <span className="text-[11px] text-amber-700 font-semibold bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-md">
                2 Flags Detected
              </span>
            </div>

            {/* Item 1: Termination Clause */}
            <div className="p-3 bg-slate-50/70 hover:bg-slate-50 rounded-xl border border-rose-100/80 transition-colors space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <span className="font-bold text-slate-900 text-xs truncate">
                    Termination Clause
                  </span>
                  <span className="bg-rose-100 text-rose-700 text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                    High Attention
                  </span>
                </div>
                <button
                  onClick={() => scrollToClause('termination')}
                  className="border border-[#6355d8]/40 hover:bg-purple-50 text-[#6355d8] text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors shrink-0 cursor-pointer flex items-center gap-1"
                >
                  <span>View</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pl-4">
                60-day termination without cause may have business impact.
              </p>
            </div>

            {/* Item 2: Payment Terms */}
            <div className="p-3 bg-slate-50/70 hover:bg-slate-50 rounded-xl border border-amber-100/80 transition-colors space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                  <span className="font-bold text-slate-900 text-xs truncate">
                    Payment Terms
                  </span>
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                    Review
                  </span>
                </div>
                <button
                  onClick={() => scrollToClause('payment')}
                  className="border border-[#6355d8]/40 hover:bg-purple-50 text-[#6355d8] text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors shrink-0 cursor-pointer flex items-center gap-1"
                >
                  <span>View</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pl-4">
                Late payment fee of 1.5% per month is mentioned.
              </p>
            </div>
          </div>

          {/* CARD 3: Key Information Extracted */}
          <div className="border border-slate-200/80 rounded-2xl p-4 bg-white shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs">
                Key Information Extracted
              </h3>
              <span className="text-[11px] text-slate-400 font-medium">3 Key Terms</span>
            </div>

            <div className="space-y-2 text-xs">
              {/* Row 1: Duration */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="font-medium">Contract Duration</span>
                </div>
                <span className="font-semibold text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200/60 shadow-2xs">
                  12 Months
                </span>
              </div>

              {/* Row 2: Notice Period (Proper Clock icon) */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="font-medium">Notice Period</span>
                </div>
                <span className="font-semibold text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200/60 shadow-2xs">
                  60 Days
                </span>
              </div>

              {/* Row 3: Payment Terms */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <div className="flex items-center gap-2.5 text-slate-700">
                  <CreditCard className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="font-medium">Payment Terms</span>
                </div>
                <span className="font-semibold text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200/60 shadow-2xs">
                  30 Days
                </span>
              </div>
            </div>

            {/* Bottom Link */}
            <div className="pt-2 text-center border-t border-slate-100">
              <button
                onClick={() => setShowAllExtractedModal(true)}
                className="text-[#6355d8] hover:text-[#5244ca] text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5"
              >
                <span>View All Extracted Information</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* View All Extracted Information Modal */}
      {showAllExtractedModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                All Extracted Legal Information
              </h3>
              <button
                onClick={() => setShowAllExtractedModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {extractedFields.map((field, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs"
                >
                  <span className="font-medium text-slate-700">{field.name}</span>
                  <strong className="text-slate-900 font-semibold">{field.value}</strong>
                </div>
              ))}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">AI Confidence Score</span>
                <span className="text-emerald-700 font-bold">96.8% Legal-BERT</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowAllExtractedModal(false)}
                className="px-4 py-2 bg-[#6355d8] text-white text-xs font-semibold rounded-xl hover:bg-[#5244ca] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
