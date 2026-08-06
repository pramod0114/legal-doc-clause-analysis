import React from 'react';
import { ShieldAlert } from 'lucide-react';

export const DisclaimerBanner: React.FC = () => {
  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-2 text-xs text-amber-900 flex items-center justify-between shadow-2xs">
      <div className="flex items-center gap-2 max-w-7xl">
        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
        <span className="text-[11px] leading-tight">
          <strong className="font-bold text-amber-950 uppercase tracking-wide">Legal AI Notice:</strong> This platform performs deep learning document clause analysis for decision support. It does <strong>NOT</strong> constitute legal advice or formal attorney review.
        </span>
      </div>
    </div>
  );
};

