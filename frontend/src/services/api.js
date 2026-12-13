const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const TOKEN_STORAGE_KEY = 'pustakahub_jwt_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

function authHeaders(extra = {}) {
  const token = getStoredToken();
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse(response) {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || `HTTP Error ${response.status}`;
    const err = new Error(message);
    err.statusCode = response.status;
    err.code = data?.code || data?.error || `HTTP_${response.status}`;
    throw err;
  }
  return data;
}

// === Auth Endpoints ===
export async function loginUser(credentials) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  return handleResponse(response);
}

export async function registerUser(payload) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function getCurrentUser() {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: authHeaders(),
  });
  return handleResponse(response);
}

// === Books Endpoints ===
export async function getBooks(filters = {}) {
  const params = new URLSearchParams();
  if (filters.kategori && filters.kategori !== 'Semua') {
    params.set('kategori', filters.kategori);
  }
  if (filters.tersedia === 'true' || filters.tersedia === 'false') {
    params.set('tersedia', filters.tersedia);
  }
  if (filters.search?.trim()) {
    params.set('search', filters.search.trim());
  }

  const query = params.toString();
  const url = `${API_BASE_URL}/books${query ? `?${query}` : ''}`;
  const response = await fetch(url);
  return handleResponse(response);
}

export async function getBookStats() {
  const response = await fetch(`${API_BASE_URL}/books/stats`);
  return handleResponse(response);
}

export async function createBook(payload) {
  const response = await fetch(`${API_BASE_URL}/books`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function updateBook(id, payload) {
  const response = await fetch(`${API_BASE_URL}/books/${id}`, {
    method: 'PATCH',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function deleteBook(id) {
  const response = await fetch(`${API_BASE_URL}/books/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  return handleResponse(response);
}

// === AI Integration Endpoints (API key hanya ada di backend/.env) ===
export async function getAiStatus() {
  const response = await fetch(`${API_BASE_URL}/ai/status`);
  return handleResponse(response);
}

export async function extractBookDraftWithAi(rawText) {
  const response = await fetch(`${API_BASE_URL}/ai/extract-book`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ rawText }),
  });
  return handleResponse(response);
}
