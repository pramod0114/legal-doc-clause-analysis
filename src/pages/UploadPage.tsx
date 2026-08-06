import React, { useState } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle,
  AlertCircle,
  Loader2,
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { uploadDocumentApi, analyzeDocumentApi } from '../services/api';

interface UploadPageProps {
  onDocumentAnalyzed: (docId: string) => void;
}

export const UploadPage: React.FC<UploadPageProps> = ({ onDocumentAnalyzed }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [ocrEnabled, setOcrEnabled] = useState<boolean>(true);
  const [statusStep, setStatusStep] = useState<number>(0); // 0=idle, 1..7
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [textPreview, setTextPreview] = useState<string | null>(null);
  const [uploadedDocId, setUploadedDocId] = useState<string | null>(null);

  const SAMPLE_MSA_TEXT = `MASTER SERVICES AGREEMENT (MSA)

This Master Services Agreement ("Agreement") is entered into as of January 15, 2026 ("Effective Date"), by and between AlphaTech Solutions LLC, a Delaware corporation ("Provider"), and Nexus Global Inc., a California corporation ("Client").

1. SERVICES AND DELIVERABLES
Provider agrees to perform professional cloud engineering, software consulting, and infrastructure optimization services ("Services") as specified in executed Statements of Work ("SOW").

2. PAYMENT TERMS AND INVOICING
Client shall pay all undisputed invoices within thirty (30) days from the invoice date. Late payments shall accrue interest at the rate of 1.5% per month or the maximum rate permitted by applicable law. Client shall reimburse Provider for all reasonable out-of-pocket travel expenses incurred in connection with the Services.

3. CONFIDENTIALITY OBLIGATIONS
Each party ("Receiving Party") agrees to protect all confidential or proprietary technical, financial, and business information disclosed by the other party ("Disclosing Party") with the same degree of care used for its own confidential materials, but not less than reasonable care. Confidential Information shall not include information that is publicly known or independently developed without reliance on Disclosing Party's information.

4. TERM AND TERMINATION
This Agreement commences on the Effective Date and shall continue for an initial period of twelve (12) months. Either party may terminate this Agreement without cause upon providing sixty (60) days prior written notice to the other party. Either party may terminate immediately for cause if the other party breaches a material obligation and fails to cure such breach within fourteen (14) days of receiving written notice.

5. INDEMNIFICATION AND LIABILITY CAP
Provider shall defend, indemnify, and hold harmless Client against any third-party claims, suits, or demands arising out of gross negligence, willful misconduct, or direct infringement of third-party intellectual property rights. IN NO EVENT SHALL EITHER PARTY BE LIABLE FOR ANY INDIRECT, CONSEQUENTIAL, PUNATIVE, OR SPECIAL DAMAGES. PROVIDER'S AGGREGATE CUMULATIVE LIABILITY UNDER THIS AGREEMENT SHALL NOT EXCEED THE TOTAL FEES PAID BY CLIENT TO PROVIDER IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM.

6. GOVERNING LAW AND JURISDICTION
This Agreement shall be governed by, construed, and enforced in accordance with the laws of the State of Delaware, without regard to its conflict of law principles. Any dispute arising under or relating to this Agreement shall be resolved exclusively in the state or federal courts located in Wilmington, Delaware.`;

  const SAMPLE_NDA_TEXT = `MUTUAL NON-DISCLOSURE AGREEMENT (NDA)

This Mutual Non-Disclosure Agreement ("Agreement") is made and entered into as of March 1, 2026, by and between Meridian BioTech Inc. ("Company A") and Quantum AI Laboratories Inc. ("Company B").

1. PURPOSE
The parties wish to explore a potential strategic business opportunity regarding joint machine learning models for genomic analysis ("Purpose"). In connection with the Purpose, each party may disclose to the other certain proprietary and non-public technical, commercial, and financial information.

2. DEFINITION OF CONFIDENTIAL INFORMATION
"Confidential Information" refers to any proprietary information, technical data, trade secrets, know-how, research, product plans, customer lists, software algorithms, source code, and business operations disclosed orally or in writing.

3. NON-USE AND NON-DISCLOSURE
Receiving Party agrees to keep Confidential Information strictly confidential and shall not disclose, copy, publish, or distribute Confidential Information to any third party. Receiving Party shall restrict access solely to its employees and contractors who have a strict need-to-know for the Purpose and are bound by written non-disclosure obligations at least as restrictive as this Agreement.

4. EXCLUSIONS
Confidential Information does not include information that:
(a) is or becomes publicly available without breach of this Agreement;
(b) was already in Receiving Party's lawful possession prior to disclosure;
(c) is independently developed by Receiving Party without reference to Disclosing Party's Confidential Information; or
(d) is required to be disclosed pursuant to a valid court order or government subpoena, provided Receiving Party gives prompt written notice to Disclosing Party.

5. DURATION OF OBLIGATIONS
The obligations of confidentiality shall survive for a period of five (5) years from the date of disclosure. Upon written request, Receiving Party shall promptly return or destroy all tangible copies of Disclosing Party's Confidential Information.

6. GOVERNING LAW
This Agreement shall be governed by the laws of the State of California, United States.`;

  const handleLoadSampleDirectly = (fileName: string, sampleContent: string) => {
    const blob = new Blob([sampleContent], { type: 'text/plain' });
    const sampleFile = new File([blob], fileName, { type: 'text/plain' });
    handleFileSelect(sampleFile);
  };

  const steps = [
    '1. Uploading file to secure server',
    '2. Extracting raw document text',
    '3. Segmenting contract clauses',
    '4. Classifying clauses with Legal-BERT',
    '5. Extracting key obligations & metadata',
    '6. Generating executive risk evaluation',
    '7. Ingestion & Analysis Complete'
  ];

  const handleFileSelect = (selectedFile: File) => {
    setErrorMsg(null);
    const validExts = ['.pdf', '.docx', '.txt'];
    const fileName = selectedFile.name.toLowerCase();
    const isValidExt = validExts.some(ext => fileName.endsWith(ext));

    if (!isValidExt) {
      setErrorMsg('Invalid file format. Please upload PDF, DOCX, or TXT documents.');
      return;
    }

    if (selectedFile.size > 15 * 1024 * 1024) {
      setErrorMsg('File size exceeds the 15MB limit.');
      return;
    }

    setFile(selectedFile);
    setTextPreview(null);
    setUploadedDocId(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleUploadAndAnalyze = async () => {
    if (!file) return;
    setErrorMsg(null);
    setStatusStep(1);

    try {
      // Step 1 & 2: Upload & Extract
      const uploadRes = await uploadDocumentApi(file);
      setUploadedDocId(uploadRes.documentId);
      setTextPreview(uploadRes.textPreview);
      setStatusStep(2);

      // Step 3..6: Segment, Classify, Entities, Summary
      setStatusStep(3);
      await new Promise(r => setTimeout(r, 400));
      setStatusStep(4);
      await new Promise(r => setTimeout(r, 400));
      setStatusStep(5);
      await new Promise(r => setTimeout(r, 400));
      setStatusStep(6);

      // Run Backend Deep Learning Analysis
      const analyzeRes = await analyzeDocumentApi(uploadRes.documentId);
      setStatusStep(7);

      setTimeout(() => {
        onDocumentAnalyzed(uploadRes.documentId);
      }, 600);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred during document analysis pipeline.');
      setStatusStep(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-700 text-[10px] font-mono font-bold uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>LEGAL DOCUMENT INGESTION PIPELINE</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">Upload Legal Document for Legal-BERT Classification</h1>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Upload PDF, DOCX, or TXT agreements. Automatic OCR handles scanned contracts for neural parsing.
          </p>
        </div>

        {/* Drag and Drop Box */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
            isDragOver
              ? 'border-blue-600 bg-blue-50/50'
              : file
              ? 'border-emerald-500 bg-emerald-50/20'
              : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
          }`}
        >
          <input
            type="file"
            id="file-upload"
            accept=".pdf,.docx,.txt"
            className="hidden"
            onChange={(e) => e.target.files && e.target.files[0] && handleFileSelect(e.target.files[0])}
          />

          <label htmlFor="file-upload" className="cursor-pointer space-y-3 block">
            <div className="w-12 h-12 mx-auto rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <UploadCloud className="w-6 h-6" />
            </div>

            {file ? (
              <div>
                <p className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1.5 font-mono">
                  <CheckCircle className="w-4 h-4" />
                  <span>{file.name}</span>
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono">{(file.size / 1024).toFixed(1)} KB • Click or drop another to replace</p>
              </div>
            ) : (
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Drag and drop contract file here, or <span className="text-blue-600 underline">browse computer</span>
                </p>
                <p className="text-[11px] text-slate-500 mt-1 font-mono">SUPPORTS PDF, DOCX, TXT UP TO 15MB</p>
              </div>
            )}
          </label>
        </div>

        {/* OCR & Validation Options */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
          <label className="flex items-center gap-2 cursor-pointer text-slate-800 font-medium">
            <input
              type="checkbox"
              checked={ocrEnabled}
              onChange={(e) => setOcrEnabled(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="font-mono text-xs">Enable Automatic OCR Engine for scanned PDF documents</span>
          </label>

          <span className="text-[10px] text-slate-500 font-mono font-bold uppercase">STRICT DATA SECURITY</span>
        </div>

        {/* Sample Files Section */}
        <div className="p-4 bg-blue-50/60 rounded-lg border border-blue-200 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-blue-900 text-[11px] uppercase flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-blue-700" />
              <span>Test Sample Contracts</span>
            </span>
            <span className="text-[10px] font-mono text-blue-700">1-CLICK LOAD OR DOWNLOAD</span>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleLoadSampleDirectly('Sample_Master_Services_Agreement.txt', SAMPLE_MSA_TEXT)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-mono font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
            >
              ⚡ Load Sample MSA into Upload
            </button>

            <button
              type="button"
              onClick={() => handleLoadSampleDirectly('Sample_Non_Disclosure_Agreement.txt', SAMPLE_NDA_TEXT)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-mono font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
            >
              ⚡ Load Sample NDA into Upload
            </button>

            <a
              href="/sample_master_services_agreement.txt"
              download="sample_master_services_agreement.txt"
              className="px-3 py-1.5 bg-white hover:bg-blue-100 text-blue-900 border border-blue-300 rounded font-mono font-bold text-[11px] flex items-center gap-1 transition-colors"
            >
              📄 Download MSA File
            </a>

            <a
              href="/sample_non_disclosure_agreement.txt"
              download="sample_non_disclosure_agreement.txt"
              className="px-3 py-1.5 bg-white hover:bg-blue-100 text-blue-900 border border-blue-300 rounded font-mono font-bold text-[11px] flex items-center gap-1 transition-colors"
            >
              🔒 Download NDA File
            </a>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Start Analysis Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleUploadAndAnalyze}
            disabled={!file || statusStep > 0}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-md text-xs font-bold shadow-2xs flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            {statusStep > 0 ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>RUNNING PIPELINE...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>ANALYZE CONTRACT WITH LEGAL-BERT</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Analysis Progress Steps */}
      {statusStep > 0 && (
        <div className="bg-slate-900 text-white p-6 rounded-xl shadow-md space-y-4 border border-slate-800">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-xs font-mono font-bold flex items-center gap-2 uppercase">
              <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
              <span>Deep Learning Processing Pipeline Status</span>
            </h2>
            <span className="text-xs text-blue-400 font-mono font-bold">STEP {statusStep} OF 7</span>
          </div>

          <div className="space-y-2">
            {steps.map((stepText, idx) => {
              const isDone = statusStep > idx + 1;
              const isCurrent = statusStep === idx + 1;
              return (
                <div key={idx} className={`flex items-center gap-3 p-2 rounded text-xs transition-colors font-mono ${
                  isCurrent ? 'bg-blue-600/30 text-white font-bold border border-blue-500/40' :
                  isDone ? 'text-emerald-400' : 'text-slate-500'
                }`}>
                  {isDone ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : isCurrent ? (
                    <Loader2 className="w-4 h-4 text-blue-400 animate-spin shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0"></div>
                  )}
                  <span>{stepText}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Extracted Text Preview */}
      {textPreview && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>Extracted Document Text Preview</span>
          </h3>
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs font-mono text-slate-700 max-h-40 overflow-y-auto whitespace-pre-wrap">
            {textPreview}
          </div>
        </div>
      )}
    </div>
  );
};

