const BASE_URL = '/api';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

function handleUnauth() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
}

async function request(method, url, data) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${url}`, {
    method,
    headers,
    body: data !== undefined ? JSON.stringify(data) : undefined,
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    // Only redirect on 401 for authenticated routes, not for auth endpoints themselves
    if (res.status === 401 && !url.startsWith('/auth/')) handleUnauth();
    const err = new Error(json.message || 'Request failed');
    err.response = { status: res.status, data: json };
    throw err;
  }

  return { data: json, status: res.status };
}

const api = {
  get:    (url)       => request('GET',    url),
  post:   (url, data) => request('POST',   url, data),
  put:    (url, data) => request('PUT',    url, data),
  delete: (url)       => request('DELETE', url),
};

export default api;
