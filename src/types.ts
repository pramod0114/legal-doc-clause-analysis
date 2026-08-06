export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'DISABLED';
  created_at?: string;
}

export interface DocumentItem {
  id: string;
  filename: string;
  file_type: string;
  file_size: number;
  document_type: string;
  status: 'UPLOADED' | 'ANALYZED' | 'PROCESSING';
  raw_text?: string;
  created_at: string;
  uploader?: string;
}

export interface EntityItem {
  type: 'DATE' | 'PARTY' | 'AMOUNT' | 'CURRENCY' | 'DURATION' | 'NOTICE_PERIOD' | 'PENALTY' | 'LOCATION' | 'ORGANIZATION';
  text: string;
}

export interface ClauseItem {
  id: string;
  document_id: string;
  clause_number: number;
  clause_title?: string;
  clause_text: string;
  category: string;
  confidence: number;
  review_level: 'GREEN' | 'YELLOW' | 'RED';
  review_reason: string;
  created_at?: string;
  entities?: EntityItem[];
}

export interface ExtractedField {
  name: string;
  value: string;
}

export interface DocumentSummary {
  filename: string;
  totalClauses: number;
  redFlags: number;
  yellowFlags: number;
  primaryCategories: string[];
  durationTerms: string;
  paymentTerms: string;
  terminationTerms: string;
  confidentialityTerms: string;
  governingLaw: string;
  penalties: string;
  missingRecommended: string[];
  overallRisk: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface ComparisonResultItem {
  id?: string;
  clause_a_id?: string;
  clause_b_id?: string;
  clause_a_text?: string;
  clause_b_text?: string;
  category: string;
  similarity_score: number;
  change_type: 'SAME' | 'MODIFIED' | 'ADDED' | 'REMOVED';
  difference_description: string;
}

export interface ContractComparison {
  id: string;
  document_a_id: string;
  document_b_id: string;
  similarity_score: number;
  total_changed: number;
  total_added: number;
  total_removed: number;
  created_at: string;
  filenameA?: string;
  filenameB?: string;
  results?: ComparisonResultItem[];
}

export interface DashboardStats {
  totalUsers: number;
  totalDocuments: number;
  analyzedDocuments: number;
  totalClauses: number;
  totalComparisons: number;
  reviewFlags: { red: number; yellow: number; green: number };
  categoryDistribution: { category: string; count: number }[];
  recentActivity: { action: string; details: string; createdAt: string; userName: string }[];
}

export interface CategoryItem {
  id: string;
  name: string;
  description: string;
}

export interface ModelPerformanceData {
  modelName: string;
  datasetName: string;
  totalTrainingSamples: number;
  validationSamples: number;
  testSamples: number;
  overallMetrics: {
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    loss: number;
  };
  perClassPerformance: {
    category: string;
    precision: number;
    recall: number;
    f1Score: number;
  }[];
  confusionMatrix: {
    labels: string[];
    matrix: number[][];
  };
  trainingEpochs: {
    epoch: number;
    trainLoss: number;
    valLoss: number;
    accuracy: number;
  }[];
}
