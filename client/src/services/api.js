function getBaseUrl() {
  let url = (import.meta.env.VITE_API_URL || '/api').trim();
  url = url.replace(/\/+$/, '');
  // If the user configured the base domain without /api, ensure /api is appended
  if (url.startsWith('http') && !url.endsWith('/api')) {
    url = `${url}/api`;
  }
  return url;
}

const BASE_URL = getBaseUrl();

function getToken() {
  return localStorage.getItem('papermind_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('papermind_token', token);
  } else {
    localStorage.removeItem('papermind_token');
  }
}

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const token = getToken();

  const headers = {
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If not FormData, default to application/json
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (netErr) {
    console.error(`[API Network Error] Could not reach ${url}:`, netErr);
    throw new Error(
      `Unable to reach backend server. If you are on Render's free tier, the server may be waking up (takes ~30-50s) — please try again in a few moments.`
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.success) {
    const errorMsg = data?.error?.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMsg);
    error.code = data?.error?.code || 'REQUEST_FAILED';
    error.status = response.status;
    error.details = data?.error?.details || null;
    throw error;
  }

  return data.data;
}

export const api = {
  auth: {
    login: (email, password) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (name, email, password) =>
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      }),
    me: () => request('/auth/me'),
    logout: () =>
      request('/auth/logout', {
        method: 'POST',
      }),
  },
  documents: {
    list: (params = {}) => {
      const searchParams = new URLSearchParams(params);
      return request(`/documents?${searchParams.toString()}`);
    },
    getById: (id) => request(`/documents/${id}`),
    upload: (formData) =>
      request('/documents/upload', {
        method: 'POST',
        body: formData,
      }),
    retry: (id) =>
      request(`/documents/${id}/retry`, {
        method: 'POST',
      }),
    delete: (id) =>
      request(`/documents/${id}`, {
        method: 'DELETE',
      }),
    getSummary: (id, refresh = false) =>
      request(`/documents/${id}/summary${refresh ? '?refresh=true' : ''}`, {
        method: 'POST',
      }),
  },
  chat: {
    ask: ({ documentId, conversationId, question }) =>
      request('/chat/ask', {
        method: 'POST',
        body: JSON.stringify({ documentId, conversationId, question }),
      }),
    list: (params = {}) => {
      const searchParams = new URLSearchParams(params);
      return request(`/chats?${searchParams.toString()}`);
    },
    getById: (id) => request(`/chats/${id}`),
    delete: (id) =>
      request(`/chats/${id}`, {
        method: 'DELETE',
      }),
  },
};
