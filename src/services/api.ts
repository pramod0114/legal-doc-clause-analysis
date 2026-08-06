import {
  User,
  DocumentItem,
  ClauseItem,
  DocumentSummary,
  ExtractedField,
  ContractComparison,
  DashboardStats,
  CategoryItem,
  ModelPerformanceData
} from '../types';

const API_BASE = '/api';

function getHeaders() {
  const token = localStorage.getItem('lexi_clause_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

// AUTH
export async function loginApi(email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed.');
  return data;
}

export async function registerApi(name: string, email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Registration failed.');
  return data;
}

export async function getCurrentUserApi() {
  const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch profile.');
  return data.user as User;
}

// DOCUMENTS
export async function uploadDocumentApi(file: File) {
  const token = localStorage.getItem('lexi_clause_token');
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/documents/upload`, {
    method: 'POST',
    headers: {
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    },
    body: formData
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Upload failed.');
  return data;
}

export async function fetchDocumentsApi(): Promise<DocumentItem[]> {
  const res = await fetch(`${API_BASE}/documents`, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch documents.');
  return data.documents;
}

export async function fetchDocumentDetailsApi(id: string): Promise<{
  document: DocumentItem;
  clauses: ClauseItem[];
  summary: DocumentSummary | null;
  extractedFields: ExtractedField[];
}> {
  const res = await fetch(`${API_BASE}/documents/${id}`, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load document details.');
  return data;
}

export async function analyzeDocumentApi(id: string): Promise<{
  summary: DocumentSummary;
  clauses: ClauseItem[];
}> {
  const res = await fetch(`${API_BASE}/documents/${id}/analyze`, {
    method: 'POST',
    headers: getHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Analysis failed.');
  return data;
}

export async function loadSampleContractsApi() {
  const res = await fetch(`${API_BASE}/documents/load-sample`, {
    method: 'POST',
    headers: getHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to load samples.');
  return data;
}

export async function searchDocumentClausesApi(id: string, query: string, category: string = 'ALL', reviewLevel: string = 'ALL') {
  const url = `${API_BASE}/documents/${id}/search?q=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}&reviewLevel=${encodeURIComponent(reviewLevel)}`;
  const res = await fetch(url, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Search failed.');
  return data.results as ClauseItem[];
}

export async function deleteDocumentApi(id: string) {
  const res = await fetch(`${API_BASE}/documents/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Delete failed.');
  return data;
}

// COMPARISONS
export async function createComparisonApi(docAId: string, docBId: string): Promise<ContractComparison> {
  const res = await fetch(`${API_BASE}/comparisons`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ docAId, docBId })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Comparison failed.');
  return data;
}

export async function getComparisonDetailsApi(id: string): Promise<{
  comparison: ContractComparison;
  filenameA: string;
  filenameB: string;
  results: any[];
}> {
  const res = await fetch(`${API_BASE}/comparisons/${id}`, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch comparison.');
  return data;
}

// ADMIN & DASHBOARD
export async function fetchDashboardStatsApi(): Promise<DashboardStats> {
  const res = await fetch(`${API_BASE}/admin/dashboard-stats`, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch dashboard stats.');
  return data;
}

export async function fetchAdminUsersApi(): Promise<User[]> {
  const res = await fetch(`${API_BASE}/admin/users`, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch users.');
  return data.users;
}

export async function toggleUserStatusApi(userId: string) {
  const res = await fetch(`${API_BASE}/admin/users/${userId}/toggle-status`, {
    method: 'POST',
    headers: getHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to toggle user status.');
  return data;
}

export async function fetchCategoriesApi(): Promise<CategoryItem[]> {
  const res = await fetch(`${API_BASE}/admin/categories`, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch categories.');
  return data.categories;
}

export async function createCategoryApi(name: string, description: string) {
  const res = await fetch(`${API_BASE}/admin/categories`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ name, description })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create category.');
  return data;
}

export async function fetchModelPerformanceApi(): Promise<ModelPerformanceData> {
  const res = await fetch(`${API_BASE}/admin/model-performance`, { headers: getHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch model metrics.');
  return data;
}
