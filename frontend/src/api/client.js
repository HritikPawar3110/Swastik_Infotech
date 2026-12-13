const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('swastik_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (response.status === 401) {
    localStorage.removeItem('swastik_token');
    localStorage.removeItem('swastik_user');
    window.dispatchEvent(new Event('swastik:unauthorized'));
  }
  if (!response.ok) {
    throw new Error(body?.message || body?.error || `API request failed: ${response.status}`);
  }
  return body;
}

export { API_BASE_URL };
