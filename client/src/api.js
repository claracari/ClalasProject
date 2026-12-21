const BASE_URL = '/api';

export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

export function encodeCredentials(username, password) {
// btoa() kann nur Latin-1, deshalb vorher als UTF-8 kodieren (z. B. für Umlaute oder €)
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  return btoa(String.fromCharCode(...bytes));
}

async function request(path, { method = 'GET', body, auth } = {}) {
  const headers = {};
  const credentials = auth || localStorage.getItem('auth');

  if (credentials) {
    headers.Authorization = `Basic ${credentials}`;
  }
  if (body) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(BASE_URL + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(data?.error || 'Unbekannter Fehler', res.status, data?.fields);
  }
  return data;
}

export const api = {
  register: (username, password) =>
    request('/auth/register', { method: 'POST', body: { username, password } }),
  me: (auth) => request('/auth/me', { auth }),

  getRecipes: ({ search, category } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    const query = params.toString();
    return request(`/recipes${query ? `?${query}` : ''}`);
  },
  getRecipe: (id) => request(`/recipes/${id}`),
    createRecipe: (recipe) => request('/recipes', { method: 'POST', body: recipe }),
    updateRecipe: (id, recipe) => request(`/recipes/${id}`, { method: 'PUT', body: recipe }),
  deleteRecipe: (id) => request(`/recipes/${id}`, { method: 'DELETE' }),
  getCategories: () => request('/categories'),
};