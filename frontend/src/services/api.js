const API_BASE_URL = '/api';

async function customFetch(endpoint, options = {}) {
  const token = localStorage.getItem('lib_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type');
  const isJson = contentType && contentType.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const errorPayload = data && data.title ? data : {
      status: response.status,
      title: response.statusText || 'Request Failed',
      type: 'https://example.com/probs/http-error',
      detail: data?.message || 'Terjadi kesalahan saat menghubungkan ke server.',
    };
    const error = new Error(errorPayload.detail);
    error.problem = errorPayload;
    throw error;
  }

  return data;
}

export const authApi = {
  login: (credentials) => customFetch('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (payload) => customFetch('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
};

export const bukuApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      if (params[key] !== '' && params[key] !== null && params[key] !== undefined) {
        query.append(key, params[key]);
      }
    });
    return customFetch(`/buku?${query.toString()}`);
  },
  getById: (id) => customFetch(`/buku/${id}`),
  create: (bukuData) => customFetch('/buku', { method: 'POST', body: JSON.stringify(bukuData) }),
  update: (id, bukuData) => customFetch(`/buku/${id}`, { method: 'PUT', body: JSON.stringify(bukuData) }),
  delete: (id) => customFetch(`/buku/${id}`, { method: 'DELETE' }),
};

export const peminjamanApi = {
  create: (items, durasiHari = 7) => customFetch('/peminjaman', { method: 'POST', body: JSON.stringify({ items, durasiHari }) }),
  getMyLoans: () => customFetch('/peminjaman'),
  kembalikan: (id) => customFetch(`/peminjaman/${id}/kembalikan`, { method: 'PATCH' }),
};