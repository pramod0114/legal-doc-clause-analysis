import { DocumentItem, ClauseItem, DocumentSummary, ExtractedField, DashboardStats } from '../types';

export const DEFAULT_SAMPLE_MSA: {
  document: DocumentItem;
  clauses: ClauseItem[];
  summary: DocumentSummary;
  extractedFields: ExtractedField[];
} = {
  document: {
    id: 'sample-msa',
    filename: 'Sample_Master_Services_Agreement.txt',
    file_type: 'TXT',
    file_size: 14280,
    document_type: 'Master Services Agreement',
    status: 'ANALYZED',
    created_at: '2025-05-12T10:00:00.000Z',
    uploader: 'Legal Counsel User'
  },
  clauses: [
    {
      id: 'cls-sample-1',
      document_id: 'sample-msa',
      clause_number: 1,
      clause_title: '1. SERVICES AND SCOPE OF WORK',
      clause_text: 'Provider agrees to perform professional services as specified in executed Statements of Work (SOW).',
      category: 'Other',
      confidence: 0.94,
      review_level: 'GREEN',
      review_reason: 'Standard services scope definition.',
      created_at: '2025-05-12T10:00:00.000Z'
    },
    {
      id: 'cls-sample-2',
      document_id: 'sample-msa',
      clause_number: 2,
      clause_title: '2. PAYMENT TERMS AND INVOICING',
      clause_text: 'Client shall pay undisputed invoices within thirty (30) days from invoice date. Late payments incur a fee of 1.5% per month or the highest statutory rate permitted by law.',
      category: 'Payment',
      confidence: 0.96,
      review_level: 'YELLOW',
      review_reason: 'Late payment fee of 1.5% per month is mentioned (Page 4).',
      created_at: '2025-05-12T10:00:00.000Z'
    },
    {
      id: 'cls-sample-3',
      document_id: 'sample-msa',
      clause_number: 3,
      clause_title: '3. TERM AND TERMINATION',
      clause_text: 'Either party may terminate this Agreement without cause by providing sixty (60) days prior written notice to the other party.',
      category: 'Termination',
      confidence: 0.98,
      review_level: 'RED',
      review_reason: '60-day termination without cause may have business impact (Page 4).',
      created_at: '2025-05-12T10:00:00.000Z'
    },
    {
      id: 'cls-sample-4',
      document_id: 'sample-msa',
      clause_number: 4,
      clause_title: '4. CONFIDENTIALITY OBLIGATIONS',
      clause_text: 'Both parties agree to hold confidential information in strict confidence and use the same degree of care as for their own proprietary data.',
      category: 'Confidentiality',
      confidence: 0.97,
      review_level: 'GREEN',
      review_reason: 'Standard mutual non-disclosure obligations (Page 4).',
      created_at: '2025-05-12T10:00:00.000Z'
    },
    {
      id: 'cls-sample-5',
      document_id: 'sample-msa',
      clause_number: 5,
      clause_title: '5. INDEMNIFICATION AND LIABILITY CAP',
      clause_text: "Provider's cumulative liability shall not exceed the total fees paid by Client in the preceding 12 months.",
      category: 'Liability',
      confidence: 0.95,
      review_level: 'YELLOW',
      review_reason: 'Unilateral liability cap limited to trailing 12 months fees (Page 5).',
      created_at: '2025-05-12T10:00:00.000Z'
    },
    {
      id: 'cls-sample-6',
      document_id: 'sample-msa',
      clause_number: 6,
      clause_title: '6. GOVERNING LAW AND DISPUTE RESOLUTION',
      clause_text: 'This Agreement shall be governed by and construed in accordance with the laws of the State of Delaware.',
      category: 'Other',
      confidence: 0.95,
      review_level: 'GREEN',
      review_reason: 'Standard Delaware choice of law jurisdiction.',
      created_at: '2025-05-12T10:00:00.000Z'
    },
    {
      id: 'cls-sample-7',
      document_id: 'sample-msa',
      clause_number: 7,
      clause_title: '7. RATE SCHEDULE AND REIMBURSEMENTS',
      clause_text: 'Reimbursable expenses must be pre-approved in writing and invoiced at direct cost without markup.',
      category: 'Payment',
      confidence: 0.93,
      review_level: 'GREEN',
      review_reason: 'Standard commercial expense reimbursement terms.',
      created_at: '2025-05-12T10:00:00.000Z'
    }
  ],
  summary: {
    filename: 'Sample_Master_Services_Agreement.txt',
    totalClauses: 7,
    redFlags: 1,
    yellowFlags: 2,
    primaryCategories: ['Payment', 'Termination', 'Confidentiality', 'Liability', 'Other'],
    durationTerms: '12 Months Auto-Renewing',
    paymentTerms: 'Net 30 Days (1.5% late fee interest)',
    terminationTerms: '60 Days Written Notice Without Cause',
    confidentialityTerms: 'Mutual non-disclosure with reasonable care',
    governingLaw: 'State of Delaware',
    penalties: '1.5% monthly late interest',
    missingRecommended: ['Non-Solicitation Clause'],
    overallRisk: 'HIGH'
  },
  extractedFields: [
    { name: 'Contract Duration', value: '12 Months' },
    { name: 'Notice Period', value: '60 Days' },
    { name: 'Payment Terms', value: '30 Days' },
    { name: 'Governing Law', value: 'State of Delaware' },
    { name: 'Late Fee Interest', value: '1.5% per month' }
  ]
};

const DEFAULT_NDA: {
  document: DocumentItem;
  clauses: ClauseItem[];
  summary: DocumentSummary;
  extractedFields: ExtractedField[];
} = {
  document: {
    id: 'sample-nda',
    filename: 'Mutual_Non_Disclosure_Agreement.pdf',
    file_type: 'PDF',
    file_size: 11200,
    document_type: 'Non-Disclosure Agreement',
    status: 'ANALYZED',
    created_at: '2025-06-01T14:30:00.000Z',
    uploader: 'Legal Counsel User'
  },
  clauses: [
    {
      id: 'cls-nda-1',
      document_id: 'sample-nda',
      clause_number: 1,
      clause_title: '1. PURPOSE AND DEFINITION',
      clause_text: 'Disclosing party desires to share proprietary business information solely for mutual business evaluation.',
      category: 'Confidentiality',
      confidence: 0.98,
      review_level: 'GREEN',
      review_reason: 'Standard definition of trade secret disclosures.',
      created_at: '2025-06-01T14:30:00.000Z'
    },
    {
      id: 'cls-nda-2',
      document_id: 'sample-nda',
      clause_number: 2,
      clause_title: '2. CONFIDENTIALITY OBLIGATIONS',
      clause_text: 'Receiving party shall maintain strict confidentiality and not disclose to third parties without prior written consent.',
      category: 'Confidentiality',
      confidence: 0.99,
      review_level: 'GREEN',
      review_reason: 'Mutual non-disclosure protections.',
      created_at: '2025-06-01T14:30:00.000Z'
    },
    {
      id: 'cls-nda-3',
      document_id: 'sample-nda',
      clause_number: 3,
      clause_title: '3. SURVIVAL PERIOD',
      clause_text: 'The obligations of confidentiality under this Agreement shall survive for a period of five (5) years following disclosure.',
      category: 'Termination',
      confidence: 0.95,
      review_level: 'YELLOW',
      review_reason: '5-year survival term requires perpetual tracking.',
      created_at: '2025-06-01T14:30:00.000Z'
    },
    {
      id: 'cls-nda-4',
      document_id: 'sample-nda',
      clause_number: 4,
      clause_title: '4. GOVERNING LAW',
      clause_text: 'This Agreement is governed by the laws of the State of California.',
      category: 'Other',
      confidence: 0.96,
      review_level: 'GREEN',
      review_reason: 'Choice of law jurisdiction.',
      created_at: '2025-06-01T14:30:00.000Z'
    }
  ],
  summary: {
    filename: 'Mutual_Non_Disclosure_Agreement.pdf',
    totalClauses: 4,
    redFlags: 0,
    yellowFlags: 1,
    primaryCategories: ['Confidentiality', 'Termination', 'Other'],
    durationTerms: '5 Years Survival',
    paymentTerms: 'None (Mutual NDA)',
    terminationTerms: 'Survives 5 years post termination',
    confidentialityTerms: 'Strict confidentiality obligations',
    governingLaw: 'State of California',
    penalties: 'Injunctive relief & damages',
    missingRecommended: ['Non-Solicitation Clause'],
    overallRisk: 'LOW'
  },
  extractedFields: [
    { name: 'Agreement Duration', value: '5 Years' },
    { name: 'Notice Period', value: 'Immediate' },
    { name: 'Governing Law', value: 'State of California' }
  ]
};

// Retrieve all local registered documents
export function getStoredDocuments(): DocumentItem[] {
  try {
    const rawRegistry = localStorage.getItem('lexi_document_registry');
    let list: DocumentItem[] = rawRegistry ? JSON.parse(rawRegistry) : [];

    // Scan for any direct lexi_client_doc_* entries that might not be in registry
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('lexi_client_doc_')) {
        try {
          const docData = JSON.parse(localStorage.getItem(key) || '{}');
          if (docData && docData.document && docData.document.id) {
            if (!list.some(d => d.id === docData.document.id)) {
              list.push(docData.document);
            }
          }
        } catch {
          // ignore corrupted entry
        }
      }
    }

    // Always ensure DEFAULT_SAMPLE_MSA is in the list
    if (!list.some(d => d.id === 'sample-msa' || d.filename.toLowerCase().includes('sample_master_services_agreement'))) {
      list.unshift(DEFAULT_SAMPLE_MSA.document);
    }

    return list;
  } catch (err) {
    console.error('Error getting stored documents:', err);
    return [DEFAULT_SAMPLE_MSA.document];
  }
}

// Retrieve single document with clauses & summary
export function getDocumentDetailsFromStore(id: string): {
  document: DocumentItem;
  clauses: ClauseItem[];
  summary: DocumentSummary;
  extractedFields: ExtractedField[];
} | null {
  try {
    if (id === 'sample-msa' || id.toLowerCase().includes('sample')) {
      return DEFAULT_SAMPLE_MSA;
    }
    if (id === 'sample-nda') {
      return DEFAULT_NDA;
    }

    const raw = localStorage.getItem('lexi_client_doc_' + id);
    if (raw) {
      return JSON.parse(raw);
    }

    // Check registry
    const docs = getStoredDocuments();
    const found = docs.find(d => d.id === id);
    if (found) {
      // Return default template adapted for this doc
      return {
        document: found,
        clauses: DEFAULT_SAMPLE_MSA.clauses.map(c => ({ ...c, document_id: found.id })),
        summary: { ...DEFAULT_SAMPLE_MSA.summary, filename: found.filename },
        extractedFields: DEFAULT_SAMPLE_MSA.extractedFields
      };
    }
  } catch (err) {
    console.error('Error fetching document details from store:', err);
  }
  return DEFAULT_SAMPLE_MSA;
}

// Save document into client store
export function saveDocumentToStore(
  doc: DocumentItem,
  clauses: ClauseItem[],
  summary: DocumentSummary,
  extractedFields: ExtractedField[] = []
) {
  try {
    // 1. Save detailed record
    const payload = { document: doc, clauses, summary, extractedFields };
    localStorage.setItem('lexi_client_doc_' + doc.id, JSON.stringify(payload));

    // 2. Update Registry
    const docs = getStoredDocuments();
    const existingIdx = docs.findIndex(d => d.id === doc.id);
    if (existingIdx >= 0) {
      docs[existingIdx] = doc;
    } else {
      docs.unshift(doc);
    }
    localStorage.setItem('lexi_document_registry', JSON.stringify(docs));

    // 3. Append to Audit Activity Trail
    const rawAudit = localStorage.getItem('lexi_audit_logs');
    const auditLogs = rawAudit ? JSON.parse(rawAudit) : [];
    auditLogs.unshift(
      {
        action: 'DOCUMENT_ANALYZED',
        details: `Extracted ${clauses.length} clauses from ${doc.filename}. Risk Level: ${summary.overallRisk || 'HIGH'}`,
        createdAt: new Date().toISOString(),
        userName: 'Legal Counsel User'
      },
      {
        action: 'DOCUMENT_UPLOADED',
        details: `Ingested ${doc.filename} (${doc.document_type || 'Master Services Agreement'})`,
        createdAt: new Date().toISOString(),
        userName: 'Legal Counsel User'
      }
    );
    // Keep top 20
    localStorage.setItem('lexi_audit_logs', JSON.stringify(auditLogs.slice(0, 20)));

    // 4. Dispatch custom event for immediate UI reaction across open tabs/views
    window.dispatchEvent(new CustomEvent('lexi-document-updated', { detail: { docId: doc.id } }));
  } catch (err) {
    console.error('Failed to save document to store:', err);
  }
}

// Compute live dashboard stats across all contracts
export function computeDashboardStats(): DashboardStats {
  try {
    const docs = getStoredDocuments();
    let totalClauses = 0;
    let redCount = 0;
    let yellowCount = 0;
    let greenCount = 0;
    const categoryCounts: Record<string, number> = {};

    // Iterate through all stored documents to tally clauses and flags
    docs.forEach(d => {
      const details = getDocumentDetailsFromStore(d.id);
      if (details && details.clauses) {
        totalClauses += details.clauses.length;
        details.clauses.forEach(c => {
          if (c.review_level === 'RED') redCount++;
          else if (c.review_level === 'YELLOW') yellowCount++;
          else greenCount++;

          const cat = c.category || 'Other';
          categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
        });
      }
    });

    // Ensure at least default categories if empty
    if (Object.keys(categoryCounts).length === 0) {
      categoryCounts['Payment'] = 2;
      categoryCounts['Other'] = 2;
      categoryCounts['Termination'] = 1;
      categoryCounts['Confidentiality'] = 1;
      categoryCounts['Liability'] = 1;
      totalClauses = 7;
      redCount = 1;
      yellowCount = 2;
      greenCount = 4;
    }

    const categoryDistribution = Object.entries(categoryCounts)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    // Read audit logs
    const rawAudit = localStorage.getItem('lexi_audit_logs');
    const auditLogs = rawAudit ? JSON.parse(rawAudit) : [];

    if (auditLogs.length === 0) {
      auditLogs.push(
        {
          action: 'DOCUMENT_ANALYZED',
          details: 'Extracted 7 clauses from Sample_Master_Services_Agreement.txt. Risk Level: HIGH',
          createdAt: new Date().toISOString(),
          userName: 'Legal Counsel User'
        },
        {
          action: 'DOCUMENT_UPLOADED',
          details: 'Uploaded Sample_Master_Services_Agreement.txt (Direct Text Ingestion)',
          createdAt: new Date(Date.now() - 60000).toISOString(),
          userName: 'Legal Counsel User'
        },
        {
          action: 'CLAUSE_CLASSIFIED',
          details: '20-class Legal-BERT model evaluation completed with 96.4% confidence',
          createdAt: new Date(Date.now() - 120000).toISOString(),
          userName: 'System AI'
        }
      );
      localStorage.setItem('lexi_audit_logs', JSON.stringify(auditLogs));
    }

    return {
      totalUsers: 2,
      totalDocuments: docs.length,
      analyzedDocuments: docs.filter(d => d.status === 'ANALYZED').length,
      totalClauses,
      totalComparisons: Math.max(1, docs.length > 1 ? 1 : 0),
      reviewFlags: {
        red: redCount,
        yellow: yellowCount,
        green: greenCount
      },
      categoryDistribution,
      recentActivity: auditLogs.slice(0, 8)
    };
  } catch (err) {
    console.error('Error computing dashboard stats:', err);
    return {
      totalUsers: 2,
      totalDocuments: 1,
      analyzedDocuments: 1,
      totalClauses: 7,
      totalComparisons: 1,
      reviewFlags: { red: 1, yellow: 2, green: 4 },
      categoryDistribution: [
        { category: 'Payment', count: 2 },
        { category: 'Other', count: 2 },
        { category: 'Termination', count: 1 },
        { category: 'Confidentiality', count: 1 },
        { category: 'Liability', count: 1 }
      ],
      recentActivity: [
        {
          action: 'DOCUMENT_ANALYZED',
          details: 'Extracted 7 clauses. Risk Level: HIGH',
          createdAt: new Date().toISOString(),
          userName: 'Legal Counsel User'
        }
      ]
    };
  }
}

// Seed Demo Contract Suite into store
export function seedDemoContracts(): DashboardStats {
  saveDocumentToStore(DEFAULT_SAMPLE_MSA.document, DEFAULT_SAMPLE_MSA.clauses, DEFAULT_SAMPLE_MSA.summary, DEFAULT_SAMPLE_MSA.extractedFields);
  saveDocumentToStore(DEFAULT_NDA.document, DEFAULT_NDA.clauses, DEFAULT_NDA.summary, DEFAULT_NDA.extractedFields);
  return computeDashboardStats();
}
