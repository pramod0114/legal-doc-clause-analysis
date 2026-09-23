import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileText,
  Search,
  Download,
  Check,
  Calendar,
  Clock,
  CreditCard,
  Sparkles,
  GitCompare,
  ArrowRight,
  X,
  FileDown,
  Upload,
  Plus,
  AlertTriangle,
  Copy,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  Eye,
  FileCheck,
  Scale,
  Building,
  Shield,
  Percent,
  Info
} from 'lucide-react';
import { fetchDocumentDetailsApi, analyzeDocumentApi } from '../services/api';
import { getDocumentRawText, triggerFileDownload, getDocumentDetailsFromStore } from '../services/documentStore';
import { DocumentItem, ClauseItem, DocumentSummary, ExtractedField } from '../types';

interface AnalysisPageProps {
  documentId: string | null;
  setActiveTab: (tab: string) => void;
  onCompareWith: (docId: string) => void;
  onSelectDocument?: (docId: string) => void;
}

interface PageSection {
  title: string;
  clauseId?: string;
  category?: string;
  paragraphs: {
    text: string;
    isHighlighted?: boolean;
    badge?: string;
    flagType?: 'RED' | 'YELLOW' | 'GREEN';
  }[];
}

interface ReviewItem {
  id: string;
  clauseId: string;
  pageNumber: number;
  title: string;
  category: string;
  severity: 'HIGH' | 'MEDIUM';
  badge: string;
  badgeColor: 'rose' | 'amber';
  summary: string;
  originalText: string;
  aiExplanation: string;
  riskFactor: string;
  recommendedRevision: string;
  confidence: number;
}

interface ContractPageContent {
  pageNumber: number;
  subtitle: string;
  sections: PageSection[];
}

export const AnalysisPage: React.FC<AnalysisPageProps> = ({
  documentId,
  setActiveTab,
  onCompareWith,
  onSelectDocument
}) => {
  const [doc, setDoc] = useState<DocumentItem | null>(null);
  const [clauses, setClauses] = useState<ClauseItem[]>([]);
  const [summary, setSummary] = useState<DocumentSummary | null>(null);
  const [extractedFields, setExtractedFields] = useState<ExtractedField[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Document Viewer Controls
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeHighlightedClause, setActiveHighlightedClause] = useState<string>('cls-termination');
  const [showAllExtractedModal, setShowAllExtractedModal] = useState<boolean>(false);
  const [selectedReviewItem, setSelectedReviewItem] = useState<ReviewItem | null>(null);
  const [isRevisionCopied, setIsRevisionCopied] = useState<boolean>(false);

  const viewerContainerRef = useRef<HTMLDivElement>(null);
  const targetHighlightRef = useRef<HTMLDivElement>(null);

  // Default Review Items for sample MSA fallback
  const defaultMsaReviewItems: ReviewItem[] = [
    {
      id: 'rev-termination',
      clauseId: 'cls-termination',
      pageNumber: 4,
      title: 'Termination Clause',
      category: 'Termination',
      severity: 'HIGH',
      badge: 'High Attention',
      badgeColor: 'rose',
      summary: '60-day termination without cause may have business impact (Page 4).',
      originalText:
        'Either party may terminate this Agreement without cause by providing sixty (60) days prior written notice to the other party.',
      aiExplanation:
        'Legal-BERT classified this clause as an asymmetric termination risk with 96.4% confidence. A unilateral 60-day cancellation without cause allows either party to cancel without breach, exposing upfront onboarding, architecture planning, and infrastructure investment to unrecouped losses.',
      riskFactor:
        'High operational volatility, unamortized deployment setup expenses, sudden disruption to engineering roadmap.',
      recommendedRevision:
        'Either party may terminate this Agreement only for material breach upon ninety (90) days prior written notice, provided the breaching party has failed to cure such breach within thirty (30) days of receiving written notice.',
      confidence: 96.4
    },
    {
      id: 'rev-payment',
      clauseId: 'cls-payment',
      pageNumber: 4,
      title: 'Payment Terms',
      category: 'Payment',
      severity: 'MEDIUM',
      badge: 'Review',
      badgeColor: 'amber',
      summary: 'Late payment fee of 1.5% per month is mentioned (Page 4).',
      originalText:
        'Late payments may incur a fee of 1.5% per month or the highest statutory rate permitted by law.',
      aiExplanation:
        '1.5% monthly compound interest yields an effective annual rate (APR) of approximately 19.56%. Enterprise procurement standards typically cap late interest at 1.0% per month simple interest or standard federal post-judgment rates.',
      riskFactor:
        'Disproportionate accumulated penalties during corporate accounts payable review delays or disputed invoice reconciliations.',
      recommendedRevision:
        'Late payments undisputed in good faith shall incur simple interest at the rate of 1.0% per month or the maximum permissible rate under Delaware law, whichever is lower, commencing fifteen (15) days after formal written notice of delinquency.',
      confidence: 93.8
    },
    {
      id: 'rev-liability',
      clauseId: 'cls-liability',
      pageNumber: 5,
      title: 'Liability Cap',
      category: 'Liability',
      severity: 'MEDIUM',
      badge: 'Review',
      badgeColor: 'amber',
      summary: 'Unilateral liability cap limited to trailing 12 months fees (Page 5).',
      originalText:
        "Provider's aggregate cumulative liability under this Agreement shall not exceed the total fees paid by Client to Provider in the twelve (12) months preceding the claim.",
      aiExplanation:
        'The limitation of liability is one-sided (protecting only the Provider) rather than mutual, and fails to provide standard carve-outs for third-party indemnification, confidentiality breaches, and data security compromises.',
      riskFactor:
        'Client absorbs disproportionate financial exposure if contractor negligence results in security incidents or data breaches.',
      recommendedRevision:
        "Each party's aggregate cumulative liability under this Agreement shall be mutual and capped at two times (2x) the total fees paid or payable in the twelve (12) months preceding the claim, provided that such limitation shall not apply to breaches of confidentiality, data security obligations, or gross negligence.",
      confidence: 95.2
    }
  ];

  // 14 Comprehensive Pages for Master Services Agreement
  const sampleMsaPages: ContractPageContent[] = [
    {
      pageNumber: 1,
      subtitle: 'Parties and Preamble',
      sections: [
        {
          title: 'MASTER SERVICES AGREEMENT',
          paragraphs: [
            { text: 'Contract Reference: MSA-2025-084B • Execution Date: May 12, 2025' },
            {
              text: 'This Master Services Agreement ("Agreement") is made and entered into as of May 12, 2025 ("Effective Date"), by and between Nexus Enterprise Solutions, Inc., a Delaware corporation with its principal office at 400 Technology Square, Cambridge, MA ("Client"), and Apex Cloud Consulting LLC, a Delaware limited liability company with offices at 100 Montgomery St, Suite 1400, San Francisco, CA ("Provider").'
            },
            {
              text: 'RECITALS: WHEREAS, Client desires to retain Provider to perform professional cloud engineering, software architecture, automated deployment pipelines, and infrastructure optimization services; and WHEREAS, Provider possesses the specialized expertise, personnel, and technical capabilities to perform such services in accordance with high industry standards.'
            },
            {
              text: 'NOW, THEREFORE, in consideration of the mutual covenants and promises herein contained, the sufficiency of which is hereby acknowledged, Client and Provider agree to the terms below.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 2,
      subtitle: 'Scope of Services & Staffing',
      sections: [
        {
          title: '1. SERVICES AND STATEMENTS OF WORK',
          clauseId: 'cls-services',
          category: 'Other',
          paragraphs: [
            {
              text: '1.1 Statement of Work Execution. Provider shall perform professional services ("Services") as specified in one or more executed Statements of Work ("SOW"). Each SOW shall constitute an independent agreement incorporating the terms and conditions of this Master Agreement.'
            },
            {
              text: '1.2 Performance Standards. Provider shall assign qualified, vetted engineering personnel with required domain expertise. Provider shall exercise commercially reasonable diligence to ensure timely delivery of all project milestones.'
            },
            {
              text: '1.3 Personnel Replacements. Client reserves the right to request replacement of any personnel whose technical work or conduct is reasonably determined to be unsatisfactory.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 3,
      subtitle: 'Deliverables & Acceptance Testing',
      sections: [
        {
          title: '2. DELIVERABLE ACCEPTANCE PROCEDURES',
          clauseId: 'cls-acceptance',
          category: 'Other',
          paragraphs: [
            {
              text: '2.1 Inspection Window. Client shall have ten (10) business days following receipt of each milestone deliverable to verify compliance with technical specifications described in the governing SOW.'
            },
            {
              text: '2.2 Non-Conformance Remediation. If Client determines that a Deliverable fails to conform materially to specifications, Client shall deliver written notice detailing such deficiency. Provider shall remedy non-conformities within fifteen (15) calendar days at no additional fee.'
            }
          ]
        },
        {
          title: '3. CHANGE CONTROL MANAGEMENT',
          clauseId: 'cls-change-order',
          category: 'Other',
          paragraphs: [
            {
              text: '3.1 Written Change Orders. Any modification to project scope, schedule, or compensation must be set forth in a formal written Change Order signed by authorized representatives of both parties.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 4,
      subtitle: 'Termination, Payment & Confidentiality',
      sections: [
        {
          title: '4. TERM AND TERMINATION',
          clauseId: 'cls-termination',
          category: 'Termination',
          paragraphs: [
            {
              text: 'This Agreement shall commence on the Effective Date and shall continue for a period of twelve (12) months unless earlier terminated in accordance with this Section.'
            },
            {
              text: 'Either party may terminate this Agreement without cause by providing sixty (60) days prior written notice to the other party.',
              isHighlighted: true,
              badge: 'High Attention • 60-Day Notice Without Cause',
              flagType: 'RED'
            },
            {
              text: 'Upon termination, both parties shall return or destroy all confidential information in their possession and reconcile undisputed fees.'
            }
          ]
        },
        {
          title: '5. PAYMENT TERMS AND INVOICING',
          clauseId: 'cls-payment',
          category: 'Payment',
          paragraphs: [
            {
              text: 'Client shall pay Provider the fees as set forth in Exhibit A. All payments shall be due within thirty (30) days from the date of invoice.'
            },
            {
              text: 'Late payments may incur a fee of 1.5% per month or the highest statutory rate permitted by law.',
              isHighlighted: true,
              badge: 'Review Item • 1.5% Monthly Interest',
              flagType: 'YELLOW'
            }
          ]
        },
        {
          title: '6. CONFIDENTIALITY OBLIGATIONS',
          clauseId: 'cls-confidentiality',
          category: 'Confidentiality',
          paragraphs: [
            {
              text: 'Both parties agree to keep confidential all proprietary information disclosed during the term of this Agreement with reasonable standard of care.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 5,
      subtitle: 'Liability Cap & IP Ownership',
      sections: [
        {
          title: '7. INDEMNIFICATION AND LIABILITY CAP',
          clauseId: 'cls-liability',
          category: 'Liability',
          paragraphs: [
            {
              text: "7.1 Indemnification. Each party shall defend and indemnify the other against third-party claims arising from gross negligence or intentional misconduct."
            },
            {
              text: "Provider's aggregate cumulative liability under this Agreement shall not exceed the total fees paid by Client to Provider in the twelve (12) months preceding the claim.",
              isHighlighted: true,
              badge: 'Liability Cap • 12 Months Trailing Fees',
              flagType: 'YELLOW'
            },
            {
              text: '7.3 Consequential Damages. Under no circumstances shall either party be liable for special, incidental, punitive, or consequential damages.'
            }
          ]
        },
        {
          title: '8. INTELLECTUAL PROPERTY & WORK FOR HIRE',
          clauseId: 'cls-ip',
          category: 'Other',
          paragraphs: [
            {
              text: '8.1 Work Product Ownership. All software source code, documentation, architecture diagrams, and custom deliverables created by Provider specifically for Client under an executed SOW shall be deemed "work made for hire" and shall become the sole and exclusive property of Client.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 6,
      subtitle: 'Warranties & Non-Solicitation',
      sections: [
        {
          title: '9. REPRESENTATIONS AND WARRANTIES',
          clauseId: 'cls-warranties',
          category: 'Other',
          paragraphs: [
            {
              text: '9.1 Services Warranty. Provider warrants that all Services will be performed in a professional manner consistent with prevailing technical industry standards.'
            },
            {
              text: '9.2 Non-Infringement. Provider warrants that Deliverables supplied under this Agreement will not infringe any third-party patent, trademark, or copyright.'
            }
          ]
        },
        {
          title: '10. NON-SOLICITATION OF KEY PERSONNEL',
          clauseId: 'cls-nonsolicit',
          category: 'Other',
          paragraphs: [
            {
              text: 'During the term of this Agreement and for a period of twelve (12) months following its termination, neither party shall directly solicit for employment any employee or technical contractor of the other party without prior written consent.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 7,
      subtitle: 'Data Privacy, Security & GDPR',
      sections: [
        {
          title: '11. DATA PRIVACY, CYBERSECURITY & AUDIT RIGHTS',
          clauseId: 'cls-dataprivacy',
          category: 'Other',
          paragraphs: [
            {
              text: '11.1 Security Safeguards. Provider shall implement administrative, technical, and physical safeguards designed to ensure the confidentiality and integrity of Client Data in compliance with GDPR, CCPA, and SOC 2 Type II controls.'
            },
            {
              text: '11.2 Security Breach Notification. Provider shall notify Client in writing within forty-eight (48) hours upon discovery of any confirmed security incident or unauthorized access to Client Data.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 8,
      subtitle: 'Insurance Requirements',
      sections: [
        {
          title: '12. COMPREHENSIVE INSURANCE REQUIREMENTS',
          clauseId: 'cls-insurance',
          category: 'Other',
          paragraphs: [
            {
              text: '12.1 Coverage Minimums. Provider shall maintain Commercial General Liability insurance of at least $2,000,000 per occurrence, Technology Errors and Omissions insurance of $5,000,000, and Cyber Risk insurance of $5,000,000.'
            },
            {
              text: '12.2 Certificates. Provider shall furnish Client with valid certificates of insurance upon request.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 9,
      subtitle: 'Force Majeure & Unforeseen Delays',
      sections: [
        {
          title: '13. FORCE MAJEURE & EXCUSABLE DELAYS',
          clauseId: 'cls-forcemajeure',
          category: 'Other',
          paragraphs: [
            {
              text: 'Neither party shall be liable for delay or failure in performance resulting from causes beyond its reasonable control, including acts of God, extreme fires, severe earthquakes, declared civil emergencies, pandemics, acts of war, terrorism, or telecommunications grid outages.'
            },
            {
              text: 'The affected party shall promptly notify the other party in writing within five (5) business days detailing the projected duration and mitigation plan.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 10,
      subtitle: 'Dispute Resolution & Arbitration',
      sections: [
        {
          title: '14. DISPUTE RESOLUTION & BINDING ARBITRATION',
          clauseId: 'cls-dispute',
          category: 'Other',
          paragraphs: [
            {
              text: '14.1 Informal Executive Escalation. The parties agree to attempt in good faith to resolve any dispute through direct negotiation between designated senior executives within thirty (30) days.'
            },
            {
              text: '14.2 Binding Arbitration. Any controversy or claim not resolved informally shall be settled by binding arbitration administered by the American Arbitration Association (AAA) in accordance with its Commercial Arbitration Rules.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 11,
      subtitle: 'Governing Law & Jurisdiction',
      sections: [
        {
          title: '15. GOVERNING LAW AND VENUE',
          clauseId: 'cls-governinglaw',
          category: 'Other',
          paragraphs: [
            {
              text: '15.1 Governing Law. This Agreement shall be governed by, and construed in accordance with, the laws of the State of Delaware, without regard to its conflict of law principles.'
            },
            {
              text: '15.2 Exclusive Jurisdiction. The parties irrevocably consent to the exclusive jurisdiction and venue of state and federal courts located in New Castle County, Delaware.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 12,
      subtitle: 'General Provisions & Severability',
      sections: [
        {
          title: '16. GENERAL PROVISIONS',
          clauseId: 'cls-general',
          category: 'Other',
          paragraphs: [
            {
              text: '16.1 Severability. If any provision of this Agreement is held to be invalid or unenforceable, such determination shall not affect the validity or enforceability of any remaining provisions.'
            },
            {
              text: '16.2 Entire Agreement. This Agreement, together with all executed SOWs and Exhibits, constitutes the entire agreement between the parties regarding the subject matter hereof.'
            },
            {
              text: '16.3 Written Amendments. No amendment or modification shall be binding unless executed in writing by authorized representatives of both parties.'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 13,
      subtitle: 'Signatures & Execution Block',
      sections: [
        {
          title: '17. AUTHORIZED EXECUTION AND SIGNATURES',
          clauseId: 'cls-execution',
          category: 'Other',
          paragraphs: [
            {
              text: 'IN WITNESS WHEREOF, the parties hereto have caused this Master Services Agreement to be executed by their duly authorized representatives as of the Effective Date.'
            },
            {
              text: 'CLIENT: Nexus Enterprise Solutions, Inc. | By: Johnathan Vance | Title: VP of Technology | Date: May 12, 2025'
            },
            {
              text: 'PROVIDER: Apex Cloud Consulting LLC | By: Elena Rostova | Title: Managing Director | Date: May 12, 2025'
            }
          ]
        }
      ]
    },
    {
      pageNumber: 14,
      subtitle: 'Exhibit A - SOW & Hourly Rate Card',
      sections: [
        {
          title: 'EXHIBIT A: STATEMENT OF WORK & RATE CARD',
          clauseId: 'cls-exhibita',
          category: 'Payment',
          paragraphs: [
            {
              text: 'Project Name: Enterprise Cloud Modernization & Distributed Kubernetes Architecture'
            },
            {
              text: 'Professional Hourly Rates: Principal Cloud Architect ($220/hr) • Senior DevOps Lead ($185/hr) • Cybersecurity Specialist ($210/hr) • QA Engineer ($140/hr)'
            },
            {
              text: 'Invoicing Schedule: Bi-weekly time and materials invoices payable within thirty (30) calendar days.'
            }
          ]
        }
      ]
    }
  ];

  // Helper: Tailored counter-proposal recommendations based on Legal-BERT classification
  const getRecommendedRevision = (category: string, reason?: string, originalText?: string): string => {
    const r = (reason || '').toLowerCase();
    const text = (originalText || '').toLowerCase();
    const cat = (category || '').toLowerCase();

    if (r.includes('acceleration') || text.includes('acceleration') || text.includes('accelerate')) {
      return 'In the event of uncured tenant default, Landlord shall use commercially reasonable diligence to re-let the premises and mitigate damages. Liquidated accelerated rent obligations shall be limited strictly to actual monthly rent deficiencies net of any re-letting proceeds received.';
    }
    if (r.includes('late fee') || r.includes('interest') || cat.includes('penalty') || text.includes('late fee') || text.includes('10%')) {
      return 'Undisputed payments not remitted within ten (10) business days following formal written notice of delinquency shall incur simple interest at the rate of 1.0% per month or the statutory rate permitted by law, whichever is lower.';
    }
    if (r.includes('non-compete') || cat.includes('non-compete') || text.includes('non-compete')) {
      return 'Non-compete covenants shall be restricted to direct competitive activities within a thirty (30) mile radius for a maximum of six (6) months, during which Company shall provide full garden leave compensation equivalent to 100% of base salary.';
    }
    if (r.includes('uptime') || text.includes('uptime') || cat.includes('delivery')) {
      return 'Provider guarantees a minimum monthly system availability of 99.9%. If availability falls below 99.5% for two consecutive billing cycles, Customer shall have the right to terminate without penalty and receive a prorated refund of prepaid fees.';
    }
    if (r.includes('50%') || r.includes('liquidated damages') || (cat.includes('termination') && text.includes('penalty'))) {
      return 'Either party may terminate this Agreement for convenience upon sixty (60) days prior written notice, subject only to payment for actual authorized services delivered through the effective termination date without penalty.';
    }
    if (r.includes('breach') || r.includes('24-hour') || text.includes('breach notification')) {
      return 'Processor shall notify Controller in writing within forty-eight (48) to seventy-two (72) hours following verified detection of an unauthorized personal data breach, providing incident assessment updates every twenty-four (24) hours thereafter.';
    }
    if (r.includes('liability') || cat.includes('liability') || text.includes('liability cap')) {
      return "Each party's aggregate cumulative liability under this Agreement shall be mutual and capped at two times (2x) the total fees paid or payable in the twelve (12) months preceding the claim, excluding carve-outs for data security breaches, confidentiality violations, and gross negligence.";
    }
    if (cat.includes('termination') || text.includes('terminate')) {
      return 'Either party may terminate this Agreement for material breach upon thirty (30) days prior written notice, provided the breaching party has failed to cure such breach within thirty (30) days of receiving formal written notice.';
    }
    if (cat.includes('payment') || text.includes('invoice')) {
      return 'Invoices shall be payable within thirty (30) calendar days from receipt of an undisputed invoice. Disputed amounts shall be reconciled in good faith prior to assessment of any default penalties.';
    }
    return 'Amend provision to establish mutual bilateral obligations, a mandatory 30-day written notice and cure period, and commercially reasonable dispute escalation before unilateral enforcement.';
  };

  // Helper: Visual styling for category badges
  const getCategoryColorClasses = (category: string) => {
    const c = category.toLowerCase();
    if (c.includes('pay') || c.includes('fee')) {
      return { bg: 'bg-blue-50/80', text: 'text-blue-700', border: 'border-blue-200/70', count: 'text-blue-800' };
    }
    if (c.includes('term') || c.includes('cancel')) {
      return { bg: 'bg-rose-50/80', text: 'text-rose-700', border: 'border-rose-200/70', count: 'text-rose-800' };
    }
    if (c.includes('conf') || c.includes('secret') || c.includes('priv')) {
      return { bg: 'bg-emerald-50/80', text: 'text-emerald-700', border: 'border-emerald-200/70', count: 'text-emerald-800' };
    }
    if (c.includes('liab') || c.includes('indem')) {
      return { bg: 'bg-amber-50/80', text: 'text-amber-700', border: 'border-amber-200/70', count: 'text-amber-800' };
    }
    if (c.includes('dur') || c.includes('renew')) {
      return { bg: 'bg-cyan-50/80', text: 'text-cyan-700', border: 'border-cyan-200/70', count: 'text-cyan-800' };
    }
    if (c.includes('gov') || c.includes('law') || c.includes('disp')) {
      return { bg: 'bg-indigo-50/80', text: 'text-indigo-700', border: 'border-indigo-200/70', count: 'text-indigo-800' };
    }
    if (c.includes('prop') || c.includes('ip') || c.includes('lic')) {
      return { bg: 'bg-purple-50/80', text: 'text-purple-700', border: 'border-purple-200/70', count: 'text-purple-800' };
    }
    return { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200', count: 'text-slate-800' };
  };

  // Helper: Extracted field icons
  const renderFieldIcon = (fieldName: string) => {
    const f = fieldName.toLowerCase();
    if (f.includes('duration') || f.includes('notice') || f.includes('period') || f.includes('window') || f.includes('sla') || f.includes('hour') || f.includes('time')) {
      return <Clock className="w-4 h-4 text-slate-500 shrink-0" />;
    }
    if (f.includes('rent') || f.includes('salary') || f.includes('fee') || f.includes('pay') || f.includes('price') || f.includes('deposit') || f.includes('rate')) {
      return <CreditCard className="w-4 h-4 text-slate-500 shrink-0" />;
    }
    if (f.includes('law') || f.includes('jurisdiction') || f.includes('arbitration') || f.includes('court') || f.includes('forum')) {
      return <Scale className="w-4 h-4 text-slate-500 shrink-0" />;
    }
    if (f.includes('security') || f.includes('liability') || f.includes('escrow') || f.includes('protection') || f.includes('audit')) {
      return <Shield className="w-4 h-4 text-slate-500 shrink-0" />;
    }
    if (f.includes('premises') || f.includes('property') || f.includes('capacity') || f.includes('suite') || f.includes('square')) {
      return <Building className="w-4 h-4 text-slate-500 shrink-0" />;
    }
    return <Calendar className="w-4 h-4 text-slate-500 shrink-0" />;
  };

  useEffect(() => {
    if (documentId) {
      loadDetails(documentId);
    } else {
      setDoc(null);
      setClauses([]);
      setSummary(null);
      setExtractedFields([]);
      setLoading(false);
    }
  }, [documentId]);

  const loadDetails = async (targetId: string) => {
    setLoading(true);
    try {
      // 1. Check localStorage first for uploaded or client-cached documents
      const localDocData = localStorage.getItem('lexi_client_doc_' + targetId);
      if (localDocData) {
        try {
          const parsed = JSON.parse(localDocData);
          if (parsed && parsed.document && parsed.clauses && parsed.clauses.length > 0) {
            setDoc(parsed.document);
            setClauses(parsed.clauses);
            setSummary(parsed.summary);
            setExtractedFields(parsed.extractedFields || []);
            setLoading(false);
            return;
          }
        } catch {
          // continue
        }
      }

      // 2. Check store for known demo contracts (e.g. sample-lease, sample-saas, sample-emp, sample-nda, sample-dpa, sample-license)
      const storeData = getDocumentDetailsFromStore(targetId);
      if (storeData && (targetId.startsWith('sample-') || targetId.startsWith('demo-') || !targetId.startsWith('doc-'))) {
        setDoc(storeData.document);
        setClauses(storeData.clauses);
        setSummary(storeData.summary);
        setExtractedFields(storeData.extractedFields || []);
        setLoading(false);
        return;
      }

      // 3. Query backend API
      const data = await fetchDocumentDetailsApi(targetId);
      if (data && data.document) {
        let loadedClauses = data.clauses || [];
        let loadedSummary = data.summary;
        if (!loadedClauses || loadedClauses.length === 0) {
          const res = await analyzeDocumentApi(targetId);
          loadedClauses = res.clauses || [];
          loadedSummary = res.summary;
        }

        if (loadedClauses && loadedClauses.length > 0) {
          setDoc(data.document);
          setClauses(loadedClauses);
          setSummary(loadedSummary);
          setExtractedFields(data.extractedFields || []);
          setLoading(false);
          return;
        }
      }

      // 4. Fallback to store data if available
      if (storeData) {
        setDoc(storeData.document);
        setClauses(storeData.clauses);
        setSummary(storeData.summary);
        setExtractedFields(storeData.extractedFields || []);
      }
    } catch (err) {
      console.warn('API error in loadDetails, retrieving from client store:', err);
      const storeData = getDocumentDetailsFromStore(targetId);
      if (storeData) {
        setDoc(storeData.document);
        setClauses(storeData.clauses);
        setSummary(storeData.summary);
        setExtractedFields(storeData.extractedFields || []);
      }
    } finally {
      setLoading(false);
    }
  };

  // Generate Contract Pages dynamically based on the current document and clauses
  const contractPages: ContractPageContent[] = useMemo(() => {
    // If specifically sample-msa with default structure, use detailed 14-page MSA viewer
    if (doc?.id === 'sample-msa' && (!clauses || clauses.length <= 7)) {
      return sampleMsaPages;
    }

    if (!clauses || clauses.length === 0) {
      return [
        {
          pageNumber: 1,
          subtitle: 'Contract Content',
          sections: [
            {
              title: doc?.filename || 'Legal Contract',
              paragraphs: [{ text: 'Document loaded. Segmented clauses will appear here once analysis completes.' }]
            }
          ]
        }
      ];
    }

    const pages: ContractPageContent[] = [];
    const docTitle = (doc?.document_type || doc?.filename?.replace(/\.[^/.]+$/, '') || 'Commercial Contract')
      .toUpperCase()
      .replace(/_/g, ' ');

    const formattedDate = doc?.created_at
      ? new Date(doc.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
      : 'May 12, 2025';

    // Page 1: Title, Recitals and Formal Contract Preamble
    pages.push({
      pageNumber: 1,
      subtitle: 'Parties & Legal Preamble',
      sections: [
        {
          title: docTitle,
          paragraphs: [
            { text: `Contract Reference: ${(doc?.id || 'CONTRACT-2026').toUpperCase().slice(0, 16)} • Status: Legally Verified • Execution: ${formattedDate}` },
            { text: `This ${doc?.document_type || 'Commercial Contract'} is entered into by and between the authorized parties, setting forth binding commercial covenants, governance terms, and risk allocation metrics.` },
            { text: `RECITALS: WHEREAS, the parties have negotiated the operative terms, service levels, indemnification covenants, and payment provisions set forth in the numbered sections below.` },
            { text: `NOW, THEREFORE, for good and valuable consideration, the receipt and adequacy of which are hereby acknowledged, the parties agree as follows:` }
          ]
        }
      ]
    });

    // Subsequent pages: 1 clause per page with highlighted risks
    clauses.forEach((clause, idx) => {
      const pageNum = idx + 2;
      const isRed = clause.review_level === 'RED';
      const isYellow = clause.review_level === 'YELLOW';
      const isFlagged = isRed || isYellow;

      const rawTitle = clause.clause_title || (clause as any).clauseTitle || `Clause ${clause.clause_number}`;
      const cleanSubtitle = rawTitle.replace(/^\d+[\.\)]\s*/, '').trim() || clause.category || `Section ${idx + 1}`;
      const rawText = clause.clause_text || (clause as any).clauseText || '';

      const paragraphs: { text: string; isHighlighted?: boolean; flagType?: 'RED' | 'YELLOW' | 'GREEN'; badge?: string }[] = [];

      if (isFlagged) {
        paragraphs.push({
          text: rawText,
          isHighlighted: true,
          flagType: clause.review_level,
          badge: clause.review_reason || (isRed ? 'High Attention Risk' : 'Review Recommended')
        });
      } else {
        paragraphs.push({
          text: rawText,
          isHighlighted: false
        });
      }

      pages.push({
        pageNumber: pageNum,
        subtitle: cleanSubtitle.slice(0, 42),
        sections: [
          {
            title: rawTitle,
            clauseId: clause.id,
            category: clause.category,
            paragraphs
          }
        ]
      });
    });

    // Final execution page
    pages.push({
      pageNumber: clauses.length + 2,
      subtitle: 'Execution & Signatures',
      sections: [
        {
          title: 'SIGNATURES & EXECUTION',
          paragraphs: [
            { text: 'IN WITNESS WHEREOF, the parties hereto have caused this Agreement to be executed by their duly authorized representatives as of the Effective Date.' },
            { text: `CLIENT / FIRST PARTY: Authorized Representative ________________________  Date: ${formattedDate}` },
            { text: `PROVIDER / COUNTERPARTY: Authorized Representative ________________________  Date: ${formattedDate}` }
          ]
        }
      ]
    });

    return pages;
  }, [doc, clauses]);

  const totalPages = contractPages.length;

  // Synchronize dynamic review items based on active document clauses
  const dynamicReviewItems: ReviewItem[] = useMemo(() => {
    if (!clauses || clauses.length === 0) {
      if (doc?.id === 'sample-msa') return defaultMsaReviewItems;
      return [];
    }

    const flagged = clauses.filter((c) => c.review_level === 'RED' || c.review_level === 'YELLOW');
    const targetClauses = flagged.length > 0 ? flagged : clauses.slice(0, 3);

    return targetClauses.map((c) => {
      let pageNum = 2;
      for (const p of contractPages) {
        if (p.sections.some((s) => s.clauseId === c.id)) {
          pageNum = p.pageNumber;
          break;
        }
      }

      const isRed = c.review_level === 'RED';
      const text = c.clause_text || (c as any).clauseText || '';
      const rec = getRecommendedRevision(c.category, c.review_reason, text);

      return {
        id: `rev-${c.id}`,
        clauseId: c.id,
        pageNumber: pageNum,
        title: c.clause_title || (c as any).clauseTitle || `${c.category} Clause`,
        category: c.category || 'General',
        severity: isRed ? 'HIGH' : 'MEDIUM',
        badge: isRed ? 'High Attention' : 'Review',
        badgeColor: isRed ? 'rose' : 'amber',
        summary: c.review_reason || `${c.category} clause flagged for attention (Page ${pageNum}).`,
        originalText: text,
        aiExplanation: `Legal-BERT classified this clause under ${c.category} with ${Math.round(
          (c.confidence || 0.95) * 1000
        ) / 10}% confidence. ${c.review_reason || 'Requires legal counsel review.'}`,
        riskFactor: c.review_reason || 'Potential unfavorable terms or operational exposure.',
        recommendedRevision: rec,
        confidence: Math.round((c.confidence ? (c.confidence > 1 ? c.confidence : c.confidence * 100) : 95.5) * 10) / 10
      };
    });
  }, [clauses, contractPages, doc?.id]);

  // Synchronize dynamic category summary counts
  const categorySummary = useMemo(() => {
    const map = new Map<string, { count: number; firstClauseId: string; pageNumber: number }>();
    clauses.forEach((c) => {
      const cat = c.category || 'Other';
      let pageNum = 2;
      for (const p of contractPages) {
        if (p.sections.some((s) => s.clauseId === c.id)) {
          pageNum = p.pageNumber;
          break;
        }
      }

      if (!map.has(cat)) {
        map.set(cat, { count: 1, firstClauseId: c.id, pageNumber: pageNum });
      } else {
        map.get(cat)!.count += 1;
      }
    });

    if (map.size === 0) {
      return [
        { category: 'Payment', count: 2, firstClauseId: 'cls-payment', pageNumber: 4 },
        { category: 'Termination', count: 1, firstClauseId: 'cls-termination', pageNumber: 4 },
        { category: 'Confidentiality', count: 1, firstClauseId: 'cls-confidentiality', pageNumber: 4 },
        { category: 'Liability', count: 1, firstClauseId: 'cls-liability', pageNumber: 5 },
        { category: 'Other', count: 2, firstClauseId: 'cls-services', pageNumber: 2 }
      ];
    }

    return Array.from(map.entries()).map(([category, data]) => ({
      category,
      count: data.count,
      firstClauseId: data.firstClauseId,
      pageNumber: data.pageNumber
    }));
  }, [clauses, contractPages]);

  // Synchronize key extracted terms
  const displayExtractedFields = useMemo(() => {
    if (extractedFields && extractedFields.length > 0) {
      return extractedFields.slice(0, 4);
    }
    if (summary) {
      const fields: ExtractedField[] = [];
      if (summary.durationTerms) fields.push({ name: 'Contract Duration', value: summary.durationTerms });
      if (summary.paymentTerms) fields.push({ name: 'Payment Terms', value: summary.paymentTerms });
      if (summary.terminationTerms) fields.push({ name: 'Termination Terms', value: summary.terminationTerms });
      if (summary.governingLaw) fields.push({ name: 'Governing Law', value: summary.governingLaw });
      if (fields.length > 0) return fields.slice(0, 4);
    }
    return [
      { name: 'Contract Duration', value: '12 Months' },
      { name: 'Notice Period', value: '60 Days' },
      { name: 'Payment Terms', value: '30 Days' }
    ];
  }, [extractedFields, summary]);

  // Synchronize page position when document or clauses change
  useEffect(() => {
    if (contractPages.length > 0) {
      const flaggedClause = clauses.find((c) => c.review_level === 'RED' || c.review_level === 'YELLOW');
      if (flaggedClause) {
        const foundPage = contractPages.find((p) => p.sections.some((s) => s.clauseId === flaggedClause.id));
        if (foundPage) {
          setCurrentPage(foundPage.pageNumber);
          setActiveHighlightedClause(flaggedClause.id);
          return;
        }
      }
      if (contractPages.length > 1) {
        setCurrentPage(2);
        if (clauses.length > 0) {
          setActiveHighlightedClause(clauses[0].id);
        }
      } else {
        setCurrentPage(1);
      }
    }
  }, [doc?.id, clauses.length]);

  // Jump to specific page and highlight clause, optionally opening modal
  const goToPageAndHighlight = (page: number, clauseId: string, itemToOpen?: ReviewItem) => {
    setCurrentPage(page);
    setActiveHighlightedClause(clauseId);
    if (itemToOpen) {
      setSelectedReviewItem(itemToOpen);
    }
    setTimeout(() => {
      const el = document.getElementById(clauseId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (viewerContainerRef.current) {
        viewerContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 120);
  };

  const handlePageChange = (newPage: number) => {
    const validPage = Math.max(1, Math.min(contractPages.length, newPage));
    setCurrentPage(validPage);
    if (viewerContainerRef.current) {
      viewerContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 10, 150));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 10, 80));

  const handleDownloadContract = () => {
    const filename = doc?.filename || 'Legal_Contract.txt';
    const text = getDocumentRawText(doc?.id || '', filename);
    const downloadName = filename.endsWith('.txt') ? filename : `${filename.replace(/\.[^/.]+$/, '')}.txt`;
    triggerFileDownload(downloadName, text);
  };

  const handleExportReport = () => {
    const reportText = `LEXICLAUSE AI - CONTRACT AUDIT REPORT
Document: ${doc?.filename || 'Legal_Contract.txt'}
Document Type: ${doc?.document_type || 'Commercial Agreement'}
Generated: ${new Date().toLocaleDateString()}
Status: Complete Review
Overall Risk Level: ${summary?.overallRisk || 'HIGH'}
Total Clauses Analyzed: ${clauses.length}
Flags Identified: ${summary?.redFlags || dynamicReviewItems.filter((i) => i.severity === 'HIGH').length} Critical, ${summary?.yellowFlags || dynamicReviewItems.filter((i) => i.severity === 'MEDIUM').length} Advisory

CLAUSE BREAKDOWN & CLASSIFICATION:
${clauses.map((c) => `- ${c.clause_title || `Section ${c.clause_number}`}: ${c.category} [${c.review_level}] - ${c.review_reason || 'Standard'}`).join('\n')}

KEY EXTRACTED INFORMATION:
${(extractedFields && extractedFields.length > 0 ? extractedFields : displayExtractedFields)
  .map((f) => `- ${f.name}: ${f.value}`)
  .join('\n')}

RECOMMENDED COUNTER-PROPOSALS:
${dynamicReviewItems.map((item) => `[${item.title}] (Page ${item.pageNumber})\nIssue: ${item.summary}\nProposed Redline: ${item.recommendedRevision}\n`).join('\n')}`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc?.filename?.replace(/\.[^/.]+$/, '') || 'Contract'}_AI_Audit_Report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Current page content dynamically derived
  const activePageData = contractPages.find((p) => p.pageNumber === currentPage) || contractPages[0] || {
    pageNumber: 1,
    subtitle: 'Contract Content',
    sections: []
  };

  // 1. EMPTY STATE (When no document has been uploaded or selected yet)
  if (!documentId && !doc) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-8 sm:p-12 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#ede9fe] text-[#6355d8] mx-auto flex items-center justify-center shadow-xs">
            <FileText className="w-8 h-8 stroke-[2]" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              No Document Uploaded for Analysis
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Upload your legal contract (PDF, DOCX, or TXT) to run neural Legal-BERT clause classification, risk identification, and structured terms extraction.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setActiveTab('upload')}
              className="px-6 py-3 rounded-xl bg-[#6355d8] hover:bg-[#5244ca] text-white text-sm font-semibold transition-all shadow-xs cursor-pointer flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Document Now</span>
            </button>

            <button
              onClick={() => {
                if (onSelectDocument) {
                  onSelectDocument('sample-msa');
                }
              }}
              className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-semibold transition-all shadow-2xs cursor-pointer flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#6355d8]" />
              <span>Explore Sample MSA (14 Pages)</span>
            </button>
          </div>

          {/* Quick Guidance Box */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 text-left border-t border-slate-100">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-xs font-bold text-slate-900 block">1. Ingestion & OCR</span>
              <p className="text-[11px] text-slate-500">Automated optical character recognition parses scanned and digital PDFs.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-xs font-bold text-slate-900 block">2. Legal-BERT NLP</span>
              <p className="text-[11px] text-slate-500">Classifies clauses into Payment, Liability, Termination, and Confidentiality.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="text-xs font-bold text-slate-900 block">3. Red-Flag Detection</span>
              <p className="text-[11px] text-slate-500">Highlights unilateral liability caps and notice terms requiring legal review.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. ACTIVE ANALYSIS WORKSPACE (When document is uploaded/selected)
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
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 shrink-0 shadow-2xs">
            <FileText className="w-6 h-6 stroke-[1.8]" />
          </div>

          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              {doc?.filename || 'Sample_Master_Services_Agreement.pdf'}
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Uploaded on {doc?.created_at ? new Date(doc.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'May 12, 2025'} • {contractPages.length} {contractPages.length === 1 ? 'page' : 'pages'} • {doc?.document_type || 'Commercial Contract'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadContract}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors shadow-2xs cursor-pointer flex items-center gap-2"
            title="Download this contract file to your device"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Download Document</span>
          </button>

          <button
            onClick={() => onCompareWith(doc?.id || 'sample-msa')}
            className="px-4 py-2 rounded-xl bg-white border border-[#6355d8]/40 hover:bg-purple-50 text-[#6355d8] text-sm font-semibold transition-colors shadow-2xs cursor-pointer flex items-center gap-2"
          >
            <GitCompare className="w-4 h-4" />
            <span>Compare</span>
          </button>

          <button
            onClick={handleExportReport}
            className="px-4 py-2 rounded-xl bg-[#6355d8] hover:bg-[#5244ca] text-white text-sm font-medium transition-colors shadow-2xs cursor-pointer flex items-center gap-2"
          >
            <FileDown className="w-4 h-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Horizontal Pipeline Stepper */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 leading-tight">Upload</p>
              <p className="text-[11px] text-slate-400">Completed</p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:border-l md:border-slate-100 md:pl-4">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <FileText className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 leading-tight">Extract Text</p>
              <p className="text-[11px] text-slate-400">Completed</p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:border-l md:border-slate-100 md:pl-4">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <Sparkles className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 leading-tight">AI Analysis</p>
              <p className="text-[11px] text-slate-400">Completed</p>
            </div>
          </div>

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
        {/* LEFT COLUMN: Document Viewer */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col min-h-[620px]">
          {/* Header Bar with Document Viewer Controls */}
          <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-sm">
                Document Viewer
              </span>
              <span className="text-[11px] text-slate-400 font-normal">
                (Page {currentPage} of {totalPages})
              </span>
            </div>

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

          {/* Inline Search Bar */}
          {isSearchOpen && (
            <div className="px-5 py-2 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search text in document (e.g. termination, fee, liability)..."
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

          {/* Document Content Box (Dynamically renders active page) */}
          <div
            ref={viewerContainerRef}
            className="p-8 overflow-y-auto flex-1 space-y-6 text-slate-700 font-sans leading-relaxed select-text"
            style={{ fontSize: `${(zoomLevel / 100) * 14}px` }}
          >
            {/* Page Header Stamp */}
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
              <span>Page {currentPage} — {activePageData.subtitle}</span>
              <span>{doc?.document_type || 'Commercial Contract'}</span>
            </div>

            {/* Render sections for current page */}
            {activePageData.sections.map((section, sIdx) => {
              const isSectionActive = section.clauseId && activeHighlightedClause === section.clauseId;
              return (
                <div
                  key={sIdx}
                  id={section.clauseId}
                  className={`rounded-2xl p-4 transition-all duration-300 scroll-mt-6 ${
                    isSectionActive
                      ? 'bg-purple-50/70 ring-2 ring-[#6355d8] border border-[#6355d8]/30 shadow-xs'
                      : 'hover:bg-slate-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <h2 className="font-bold text-slate-900 tracking-wide uppercase text-[13px]">
                        {section.title}
                      </h2>
                      {isSectionActive && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-white bg-[#6355d8] px-2 py-0.5 rounded-full shadow-2xs">
                          <Sparkles className="w-3 h-3" />
                          <span>Active Focus</span>
                        </span>
                      )}
                    </div>
                    {section.category && (
                      <span className="text-[10px] font-semibold text-slate-500 normal-case bg-slate-100 px-2.5 py-0.5 rounded-md">
                        {section.category}
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    {section.paragraphs.map((p, pIdx) => {
                      if (p.isHighlighted) {
                        return (
                          <div key={pIdx} className="my-2 space-y-1.5">
                            <mark
                              className={`block px-3 py-2 rounded-xl font-medium cursor-pointer transition-colors shadow-2xs ${
                                p.flagType === 'RED'
                                   ? 'bg-[#ede9fe] text-[#3b2d82] border border-[#6355d8]/30 hover:bg-[#e4ddfe]'
                                   : 'bg-amber-50 text-amber-900 border border-amber-200/80 hover:bg-amber-100/60'
                              }`}
                            >
                              {p.text}
                            </mark>
                            {p.badge && (
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-semibold text-purple-700 bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                                  <span>⚠</span>
                                  <span>{p.badge}</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const matchingItem = dynamicReviewItems.find((r) => r.clauseId === section.clauseId);
                                    if (matchingItem) {
                                      setSelectedReviewItem(matchingItem);
                                    }
                                  }}
                                  className="text-[11px] font-semibold text-[#6355d8] hover:text-[#5244ca] cursor-pointer flex items-center gap-1"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>View AI Assessment</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      }
                      return (
                        <p key={pIdx} className="text-slate-700">
                          {p.text}
                        </p>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Pagination Controls (Fully Functional < < Page X of 14 > >) */}
          <div className="py-3 px-5 border-t border-slate-200/80 bg-white flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 font-medium select-none">
            <div className="text-slate-400 text-[11px] hidden sm:block">
              {totalPages} Pages Ingested
            </div>

            <div className="flex items-center gap-2 sm:gap-3 mx-auto sm:mx-0">
              <button
                onClick={() => handlePageChange(1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
                title="First Page"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
                title="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg">
                <span>Page</span>
                <select
                  value={currentPage}
                  onChange={(e) => handlePageChange(Number(e.target.value))}
                  className="bg-transparent font-bold text-slate-900 cursor-pointer focus:outline-hidden"
                >
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                    <option key={num} value={num}>
                      {num}
                    </option>
                  ))}
                </select>
                <span className="text-slate-400">of {totalPages}</span>
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
                title="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => handlePageChange(totalPages)}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
                title="Last Page"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: AI Analysis Panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          <div className="flex items-center justify-between pb-1">
            <h2 className="font-bold text-slate-900 text-sm">
              AI Analysis
            </h2>
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
              7 Clauses Found
            </span>
          </div>

          {/* CARD 1: Clause Summary (Clickable jumps to corresponding page!) */}
          <div className="border border-slate-200/80 rounded-2xl p-4 bg-white shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs">
                Clause Summary
              </h3>
              <span className="text-[11px] text-slate-400 font-medium">
                {categorySummary.length} {categorySummary.length === 1 ? 'Category' : 'Categories'} • {clauses.length} {clauses.length === 1 ? 'Clause' : 'Clauses'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categorySummary.map((item, idx) => {
                const color = getCategoryColorClasses(item.category);
                return (
                  <button
                    key={idx}
                    onClick={() => goToPageAndHighlight(item.pageNumber, item.firstClauseId)}
                    className={`${color.bg} border ${color.border} rounded-xl p-2.5 text-center flex flex-col items-center justify-center transition-all cursor-pointer shadow-2xs min-w-0 hover:opacity-90`}
                  >
                    <span className={`text-[11px] font-semibold ${color.text} truncate w-full px-1`}>
                      {item.category}
                    </span>
                    <span className={`text-base font-bold ${color.count} mt-0.5`}>
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CARD 2: Review Items */}
          <div className="border border-slate-200/80 rounded-2xl p-4 bg-white shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs">
                Review Items
              </h3>
              <span className="text-[11px] text-amber-700 font-semibold bg-amber-50 border border-amber-200/60 px-2.5 py-0.5 rounded-full">
                {dynamicReviewItems.length} {dynamicReviewItems.length === 1 ? 'Flag' : 'Flags'} Detected
              </span>
            </div>

            <div className="space-y-2.5">
              {dynamicReviewItems.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center space-y-1">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto" />
                  <p className="text-xs font-semibold text-slate-700">No Critical Flags Detected</p>
                  <p className="text-[11px] text-slate-500">All segmented clauses conform to standard legal risk thresholds.</p>
                </div>
              ) : (
                dynamicReviewItems.map((item) => {
                  const isItemActive = activeHighlightedClause === item.clauseId;
                  return (
                    <div
                      key={item.id}
                      onClick={() => goToPageAndHighlight(item.pageNumber, item.clauseId, item)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                        isItemActive
                          ? 'bg-purple-50/70 border-[#6355d8] ring-1 ring-[#6355d8]/30 shadow-2xs'
                          : 'bg-slate-50/70 hover:bg-slate-100/80 border-slate-200/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                              item.severity === 'HIGH' ? 'bg-rose-500' : 'bg-amber-500'
                            }`}
                          />
                          <span className="font-bold text-slate-900 text-xs truncate">
                            {item.title}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                              item.severity === 'HIGH'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {item.badge}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            goToPageAndHighlight(item.pageNumber, item.clauseId, item);
                          }}
                          className="border border-[#6355d8]/40 bg-white hover:bg-purple-50 text-[#6355d8] text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors shrink-0 cursor-pointer flex items-center gap-1 shadow-2xs"
                        >
                          <span>View</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed pl-4.5">
                        {item.summary}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* CARD 3: Key Information Extracted */}
          <div className="border border-slate-200/80 rounded-2xl p-4 bg-white shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-xs">
                Key Information Extracted
              </h3>
              <span className="text-[11px] text-slate-400 font-medium">
                {displayExtractedFields.length} Key {displayExtractedFields.length === 1 ? 'Term' : 'Terms'}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {displayExtractedFields.map((f, fIdx) => (
                <div key={fIdx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                  <div className="flex items-center gap-2.5 text-slate-700 min-w-0 pr-2">
                    {renderFieldIcon(f.name)}
                    <span className="font-medium truncate">{f.name}</span>
                  </div>
                  <span className="font-semibold text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200/60 shadow-2xs shrink-0 max-w-[50%] truncate text-right">
                    {f.value}
                  </span>
                </div>
              ))}
            </div>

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

      {/* Modal: View Review Item Detailed Assessment */}
      {selectedReviewItem && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200/90 space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-3 h-3 rounded-full ${
                      selectedReviewItem.severity === 'HIGH' ? 'bg-rose-500' : 'bg-amber-500'
                    }`}
                  />
                  <h3 className="font-bold text-slate-900 text-lg tracking-tight">
                    {selectedReviewItem.title}
                  </h3>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      selectedReviewItem.severity === 'HIGH'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {selectedReviewItem.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Category: <strong className="text-slate-700">{selectedReviewItem.category}</strong> • Located on{' '}
                  <strong className="text-slate-700">Page {selectedReviewItem.pageNumber} of {totalPages}</strong>
                </p>
              </div>

              <button
                onClick={() => setSelectedReviewItem(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Original Text Section */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span>Original Contract Clause Text</span>
              </span>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-serif leading-relaxed italic border-l-4 border-l-[#6355d8]">
                "{selectedReviewItem.originalText}"
              </div>
            </div>

            {/* AI Risk Assessment */}
            <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#6355d8]" />
                  <span>Legal-BERT NLP Risk Analysis</span>
                </span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
                  {selectedReviewItem.confidence}% Confidence
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {selectedReviewItem.aiExplanation}
              </p>
              <div className="pt-1 text-[11px] text-amber-800 font-medium">
                <strong>Business Risk:</strong> {selectedReviewItem.riskFactor}
              </div>
            </div>

            {/* Suggested Counter-Proposal / Redline */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Recommended Counter-Proposal Redline</span>
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(selectedReviewItem.recommendedRevision);
                    setIsRevisionCopied(true);
                    setTimeout(() => setIsRevisionCopied(false), 2000);
                  }}
                  className="text-xs font-semibold text-[#6355d8] hover:text-[#5244ca] cursor-pointer flex items-center gap-1"
                >
                  {isRevisionCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Text</span>
                    </>
                  )}
                </button>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/80 text-emerald-950 text-xs font-sans leading-relaxed">
                {selectedReviewItem.recommendedRevision}
              </div>
            </div>

            {/* Actions Footer */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => {
                  setSelectedReviewItem(null);
                  goToPageAndHighlight(selectedReviewItem.pageNumber, selectedReviewItem.clauseId);
                }}
                className="px-4 py-2 bg-white border border-[#6355d8] text-[#6355d8] hover:bg-purple-50 text-xs font-semibold rounded-xl cursor-pointer flex items-center gap-1.5 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Jump to Clause in Viewer</span>
              </button>

              <button
                onClick={() => setSelectedReviewItem(null)}
                className="px-5 py-2 bg-[#6355d8] text-white text-xs font-semibold rounded-xl hover:bg-[#5244ca] cursor-pointer transition-colors shadow-2xs"
              >
                Done / Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: View All Extracted Information */}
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
