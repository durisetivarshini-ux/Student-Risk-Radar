const API_BASE = '/api';
const TOKEN_KEY = 'srr_auth_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token, remember = false) {
  try {
    if (remember) {
      localStorage.setItem(TOKEN_KEY, token);
      sessionStorage.removeItem(TOKEN_KEY);
    } else {
      sessionStorage.setItem(TOKEN_KEY, token);
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearStoredToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

function authHeaders(extra = {}) {
  const token = getStoredToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: authHeaders(options.headers),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      data.details ? data.details.join(' ') : data.error || `Request failed (${res.status})`
    );
    err.status = res.status;
    throw err;
  }
  return data;
}

// Auth
export function loginUser(payload) {
  return request('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
}
export function loginDemoAccount(demoKey) {
  return request(`/auth/demo/${encodeURIComponent(demoKey)}`, { method: 'POST' });
}
export function registerAccount(payload) {
  return request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
}
export function forgotPasswordRequest(email) {
  return request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
}
export function logoutUser() {
  return request('/auth/logout', { method: 'POST' });
}
export function fetchCurrentUser() {
  return request('/auth/me');
}
export function updateAccountProfile(payload) {
  return request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) });
}
export function changeAccountPassword(payload) {
  return request('/auth/change-password', { method: 'POST', body: JSON.stringify(payload) });
}

// Analytics
export function fetchHealth() {
  return request('/health');
}
export function fetchDatasetSummary() {
  return request('/dataset/summary');
}
export function fetchNotifications() {
  return request('/notifications');
}
export function fetchDashboard(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
  });
  return request(`/dashboard?${params.toString()}`);
}
export function fetchStudents(paramsObj = {}) {
  const params = new URLSearchParams();
  Object.entries(paramsObj).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
  });
  return request(`/students?${params.toString()}`);
}
export function fetchStudentProfile(id) {
  return request(`/students/${id}`);
}
export async function exportFilteredCsv(paramsObj = {}) {
  const params = new URLSearchParams();
  Object.entries(paramsObj).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
  });
  const token = getStoredToken();
  const res = await fetch(`${API_BASE}/students/export?${params.toString()}`, {
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error('Export failed. Please sign in again.');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'student_risk_radar_filtered.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
export function fetchEda() {
  return request('/eda');
}
export function fetchModels() {
  return request('/models');
}
export function fetchInsights() {
  return request('/insights');
}
export function predictRisk(payload) {
  return request('/predict', { method: 'POST', body: JSON.stringify(payload) });
}
