const API = import.meta.env.VITE_API_URL || '/api';

function queryString(params) {
  const q = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') q.set(key, value);
  });
  return q.toString();
}

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

export const api = {
  getHealth: () => request('/health'),
  getRegions: () => request('/regions'),
  createUser: (body) => request('/users', { method: 'POST', body: JSON.stringify(body) }),
  searchTransport: (params) => request(`/transport/search?${queryString(params)}`),
  searchStays: (params) => request(`/stays/search?${queryString(params)}`),
  getAttractions: (destination) => request(`/attractions?destination=${encodeURIComponent(destination)}`),
  getRecommendations: (body) => request('/recommendations', { method: 'POST', body: JSON.stringify(body) }),
  searchMatches: (destination) => request(`/matching/search?destination=${encodeURIComponent(destination)}`),
  getMatchAdvice: (params) => request(`/matching/advice?${queryString(params)}`),
  createMatch: (body) => request('/matching', { method: 'POST', body: JSON.stringify(body) }),
  getWeather: (destination) => request(`/weather?destination=${encodeURIComponent(destination)}`),
  getDining: (destination, type) => {
    const q = new URLSearchParams({ destination });
    if (type) q.set('type', type);
    return request(`/dining?${q}`);
  },
  getSchedules: (city) => request(`/schedules?city=${encodeURIComponent(city)}`),
  getNotifications: (userId) => request(`/notifications/${userId}`),
  createNotification: (body) => request('/notifications', { method: 'POST', body: JSON.stringify(body) }),
  getJournal: (userId) => request(`/journal/${userId}`),
  createJournal: (formData) => fetch(`${API}/journal`, { method: 'POST', body: formData }).then((r) => r.json()),
  enhanceJournal: (body) => request('/journal/enhance', { method: 'POST', body: JSON.stringify(body) }),
  getBudgets: (userId) => request(`/budget/${userId}`),
  createBudget: (body) => request('/budget', { method: 'POST', body: JSON.stringify(body) }),
  addExpense: (budgetId, body) => request(`/budget/${budgetId}/expense`, { method: 'POST', body: JSON.stringify(body) }),
  getBudgetAdvice: (body) => request('/budget/advice', { method: 'POST', body: JSON.stringify(body) }),
  getGuides: (destination) => request(`/guides?destination=${encodeURIComponent(destination)}`),
  createPlan: (body) => request('/plan', { method: 'POST', body: JSON.stringify(body) }),
  askTravelAgent: (body) => request('/travel-agent/ask', { method: 'POST', body: JSON.stringify(body) }),
};
