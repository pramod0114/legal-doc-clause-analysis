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

async function safeParseJson<T = any>(res: Response, fallbackErrMsg: string): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await res.text().catch(() => '');
    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('Backend API endpoint not reachable (404). If deployed on Vercel, ensure vercel.json API rewrites are active.');
      }
      throw new Error(`Server returned error (${res.status}): ${text.slice(0, 100) || fallbackErrMsg}`);
    }
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new Error(`Invalid response format from server: expected JSON but received ${contentType || 'HTML'}`);
    }
  }

  let data: any;
  try {
    data = await res.json();
  } catch (err: any) {
    throw new Error(`Could not parse JSON response from server: ${err.message}`);
  }

  if (!res.ok) {
    throw new Error(data?.error || fallbackErrMsg);
  }
  return data;
}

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
  return safeParseJson(res, 'Login failed.');
}

export async function registerApi(name: string, email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  return safeParseJson(res, 'Registration failed.');
}

export async function getCurrentUserApi() {
  const res = await fetch(`${API_BASE}/auth/me`, { headers: getHeaders() });
  const data = await safeParseJson(res, 'Failed to fetch profile.');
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
  return safeParseJson(res, 'Upload failed.');
}

export async function fetchDocumentsApi(): Promise<DocumentItem[]> {
  const res = await fetch(`${API_BASE}/documents`, { headers: getHeaders() });
  const data = await safeParseJson(res, 'Failed to fetch documents.');
  return data.documents;
}

export async function fetchDocumentDetailsApi(id: string): Promise<{
  document: DocumentItem;
  clauses: ClauseItem[];
  summary: DocumentSummary | null;
  extractedFields: ExtractedField[];
}> {
  const res = await fetch(`${API_BASE}/documents/${id}`, { headers: getHeaders() });
  return safeParseJson(res, 'Failed to load document details.');
}

export async function analyzeDocumentApi(id: string): Promise<{
  summary: DocumentSummary;
  clauses: ClauseItem[];
}> {
  const res = await fetch(`${API_BASE}/documents/${id}/analyze`, {
    method: 'POST',
    headers: getHeaders()
  });
  return safeParseJson(res, 'Analysis failed.');
}

export async function loadSampleContractsApi() {
  const res = await fetch(`${API_BASE}/documents/load-sample`, {
    method: 'POST',
    headers: getHeaders()
  });
  return safeParseJson(res, 'Failed to load samples.');
}

export async function searchDocumentClausesApi(id: string, query: string, category: string = 'ALL', reviewLevel: string = 'ALL') {
  const url = `${API_BASE}/documents/${id}/search?q=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}&reviewLevel=${encodeURIComponent(reviewLevel)}`;
  const res = await fetch(url, { headers: getHeaders() });
  const data = await safeParseJson(res, 'Search failed.');
  return data.results as ClauseItem[];
}

export async function deleteDocumentApi(id: string) {
  const res = await fetch(`${API_BASE}/documents/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  return safeParseJson(res, 'Delete failed.');
}

// COMPARISONS
export async function createComparisonApi(docAId: string, docBId: string): Promise<ContractComparison> {
  const res = await fetch(`${API_BASE}/comparisons`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ docAId, docBId })
  });
  return safeParseJson(res, 'Comparison failed.');
}

export async function getComparisonDetailsApi(id: string): Promise<{
  comparison: ContractComparison;
  filenameA: string;
  filenameB: string;
  results: any[];
}> {
  const res = await fetch(`${API_BASE}/comparisons/${id}`, { headers: getHeaders() });
  return safeParseJson(res, 'Failed to fetch comparison.');
}

// ADMIN & DASHBOARD
export async function fetchDashboardStatsApi(): Promise<DashboardStats> {
  const res = await fetch(`${API_BASE}/admin/dashboard-stats`, { headers: getHeaders() });
  return safeParseJson(res, 'Failed to fetch dashboard stats.');
}

export async function fetchAdminUsersApi(): Promise<User[]> {
  const res = await fetch(`${API_BASE}/admin/users`, { headers: getHeaders() });
  const data = await safeParseJson(res, 'Failed to fetch users.');
  return data.users;
}

export async function toggleUserStatusApi(userId: string) {
  const res = await fetch(`${API_BASE}/admin/users/${userId}/toggle-status`, {
    method: 'POST',
    headers: getHeaders()
  });
  return safeParseJson(res, 'Failed to toggle user status.');
}

export async function fetchCategoriesApi(): Promise<CategoryItem[]> {
  const res = await fetch(`${API_BASE}/admin/categories`, { headers: getHeaders() });
  const data = await safeParseJson(res, 'Failed to fetch categories.');
  return data.categories;
}

export async function createCategoryApi(name: string, description: string) {
  const res = await fetch(`${API_BASE}/admin/categories`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ name, description })
  });
  return safeParseJson(res, 'Failed to create category.');
}

export async function fetchModelPerformanceApi(): Promise<ModelPerformanceData> {
  const res = await fetch(`${API_BASE}/admin/model-performance`, { headers: getHeaders() });
  return safeParseJson(res, 'Failed to fetch model metrics.');
}
