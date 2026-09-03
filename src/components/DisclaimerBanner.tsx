import React, { useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';

export const DisclaimerBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState<boolean>(true);

  if (dismissed) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200/80 px-6 py-1.5 text-xs text-amber-900 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span className="text-[11px] leading-tight">
          <strong className="font-bold text-amber-950 uppercase tracking-wide">Legal AI Notice:</strong> Deep learning clause analysis for decision support. Does <strong>not</strong> constitute legal counsel.
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-amber-700 hover:text-amber-950 cursor-pointer p-0.5"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  );
};

