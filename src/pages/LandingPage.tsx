import React from 'react';
import { Cpu, ShieldCheck, GitCompare, Sparkles, ArrowRight, CheckCircle2, UploadCloud, Database } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LandingPageProps {
  setActiveTab: (tab: string) => void;
  onLoadSamples: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ setActiveTab, onLoadSamples }) => {
  return (
    <div className="space-y-8 py-2 max-w-6xl mx-auto">
      {/* Hero Header Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-white shadow-lg space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-blue-500/20 border border-blue-500/30 text-blue-300 text-xs font-mono font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span>DEEP LEARNING NLP ENGINE • LEGAL-BERT & SENTENCE-BERT</span>
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Legal Document Clause Analysis & Contract Comparison Platform
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
            Enterprise deep learning NLP pipeline for automated clause extraction, 20-class Legal-BERT categorization, entity recognition, risk flagging, and side-by-side contract delta comparison.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={() => {
              onLoadSamples();
              setActiveTab('dashboard');
            }}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-bold tracking-wide flex items-center gap-2 transition-all shadow-sm cursor-pointer"
          >
            <span>LOAD DEMO CONTRACT SUITE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-md text-xs font-bold tracking-wide flex items-center gap-2 transition-all cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>UPLOAD CUSTOM CONTRACT</span>
          </button>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-9 h-9 rounded bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center font-bold">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Deep Learning Clause Classifier</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Legal-BERT & InLegalBERT NLP pipeline fine-tuned on legal clause corpora to classify clauses across 20 distinct categories with calibrated confidence scores.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-9 h-9 rounded bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
            <GitCompare className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Semantic Contract Comparison</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Sentence-BERT semantic embedding matching compares Contract A vs Contract B side-by-side, detecting modified terms, added clauses, and omitted obligations.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-9 h-9 rounded bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">AI Review Flags & Risk Analysis</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Automated evaluation of high-risk conditions including tight notice windows, broad non-competes, heavy penalties, and missing standard protective clauses.
          </p>
        </div>
      </div>

      {/* 20 Categories Data Grid */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">SUPPORTED TAXONOMY</span>
            <h2 className="text-sm font-bold text-slate-900">20 Legal Clause Classification Categories</h2>
          </div>
          <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono font-bold text-slate-700">
            Legal-BERT Trained
          </span>
        </div>

        <div className="p-5 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 text-xs">
          {[
            'Payment', 'Termination', 'Confidentiality', 'Liability', 'Indemnification',
            'Intellectual Property', 'Governing Law', 'Dispute Resolution', 'Renewal', 'Contract Duration',
            'Non-Compete', 'Non-Solicitation', 'Warranty', 'Penalty', 'Delivery',
            'Data Protection', 'Insurance', 'Force Majeure', 'Assignment', 'Miscellaneous'
          ].map((cat, idx) => (
            <div key={idx} className="bg-slate-50 p-2.5 rounded border border-slate-200/80 flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="font-medium text-slate-800 text-[11px] truncate">{cat}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

