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
      <div className="bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-10 shadow-2xs space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ede9fe] text-[#6355d8] text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-[#6355d8]" />
          <span>Deep Learning NLP Engine • Legal-BERT & Sentence-BERT</span>
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Legal Document Clause Analysis & Contract Comparison Platform
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-3xl leading-relaxed">
            Enterprise deep learning NLP pipeline for automated clause extraction, 20-class Legal-BERT categorization, entity recognition, risk flagging, and side-by-side contract delta comparison.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={() => {
              onLoadSamples();
              setActiveTab('dashboard');
            }}
            className="px-5 py-2.5 bg-[#6355d8] hover:bg-[#5244ca] text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors shadow-2xs cursor-pointer"
          >
            <span>Load Demo Contract Suite</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200/80 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <UploadCloud className="w-4 h-4 text-slate-600" />
            <span>Upload Custom Contract</span>
          </button>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid md:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#ede9fe] border border-purple-100 text-[#6355d8] flex items-center justify-center font-bold shadow-2xs">
            <Cpu className="w-5 h-5 stroke-[2.2]" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Deep Learning Clause Classifier</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Legal-BERT & InLegalBERT NLP pipeline fine-tuned on legal clause corpora to classify clauses across 20 distinct categories with calibrated confidence scores.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center font-bold shadow-2xs">
            <GitCompare className="w-5 h-5 stroke-[2.2]" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">Semantic Contract Comparison</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Sentence-BERT semantic embedding matching compares Contract A vs Contract B side-by-side, detecting modified terms, added clauses, and omitted obligations.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center font-bold shadow-2xs">
            <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
          </div>
          <h3 className="font-bold text-slate-900 text-sm">AI Review Flags & Risk Analysis</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Automated evaluation of high-risk conditions including tight notice windows, broad non-competes, heavy penalties, and missing standard protective clauses.
          </p>
        </div>
      </div>

      {/* 20 Categories Data Grid */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs">
        <div className="bg-slate-50/70 px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-[#6355d8]" />
              <span className="text-xs font-semibold text-slate-500">Supported Taxonomy</span>
            </div>
            <h2 className="text-sm font-bold text-slate-900">20 Legal Clause Classification Categories</h2>
          </div>
          <span className="px-3 py-1 bg-[#ede9fe] border border-purple-200/80 rounded-full text-xs font-semibold text-[#6355d8]">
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
            <div key={idx} className="bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/70 flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#6355d8] shrink-0" />
              <span className="font-medium text-slate-700 text-xs truncate">{cat}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

