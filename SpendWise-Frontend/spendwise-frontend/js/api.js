/*
 * api.js — the ONLY file that talks to the back end.
 * Every page calls Api.xxx(); it never calls fetch() directly.
 * The endpoints follow API_CONTRACT.md agreed with the back-end developer.
 */
class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message);
    this.status = status;          // HTTP status (0 = server not reachable)
    this.fieldErrors = fieldErrors; // { amount: 'Amount must be greater than zero.' }
  }
}

async function apiRequest(method, path, body, tokenOverride) {
  // While the Java API is not ready, the mock back end answers instead.
  if (CONFIG.USE_MOCK) return MockApi.handle(method, path, body, Auth.getToken());

  const headers = { 'Content-Type': 'application/json' };
  const token = tokenOverride !== undefined ? tokenOverride : Auth.getToken();
  if (token) headers.Authorization = 'Basic ' + token;

  let response;
  try {
    response = await fetch(CONFIG.API_BASE_URL + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch (networkError) {
    throw new ApiError(0, 'Cannot reach the server. Check that the back end is running.');
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Session expired or token missing -> back to login (except on the login call itself)
    if (response.status === 401 && !path.startsWith('/auth/')) {
      Auth.clear();
      window.location.href = 'login.html?expired=1';
    }
    const fallback = {
      400: 'Please check the highlighted fields.',
      401: 'Invalid email or password.',
      403: 'You do not have permission to do this.',
      404: 'The item was not found.',
      409: 'This item already exists.'
    }[response.status] || 'Server error. Please try again.';
    throw new ApiError(response.status, data?.message || fallback, data?.errors || {});
  }
  return data;
}

const Api = {
  // ---- Authentication (US1) ----
  login: async (email, password) => {
    if (CONFIG.USE_MOCK) return MockApi.handle('POST', '/auth/login', { email, password }, null);
    const token = btoa(unescape(encodeURIComponent(`${email.trim()}:${password}`)));
    const user = await apiRequest('GET', '/auth/me', undefined, token);
    return { token, user };
  },
  register: (name, email, password) => apiRequest('POST', '/auth/register', { name, email, password }),

  // ---- Categories (US3, US8) ----
  getCategories: () => apiRequest('GET', '/categories'),
  createCategory: (name) => apiRequest('POST', '/admin/categories', { name }),
  updateCategory: (id, name) => apiRequest('PUT', `/admin/categories/${id}`, { name }),

  // ---- Expenses (US3, US4, feature 9 filter) ----
  getExpenses: (month, categoryId) => {
    const q = new URLSearchParams();
    if (month) q.set('month', month);
    if (categoryId) q.set('categoryId', categoryId);
    return apiRequest('GET', '/expenses' + (q.toString() ? '?' + q : ''));
  },
  createExpense: (expense) => apiRequest('POST', '/expenses', expense),
  updateExpense: (id, expense) => apiRequest('PUT', `/expenses/${id}`, expense),
  deleteExpense: (id) => apiRequest('DELETE', `/expenses/${id}`),

  // ---- Budgets (US2) ----
  getBudgets: (month) => apiRequest('GET', `/budgets?month=${month}`),
  saveBudget: async (categoryId, month, limitAmount) => {
    if (CONFIG.USE_MOCK) {
      return MockApi.handle('PUT', '/budgets', { categoryId, month, limitAmount }, Auth.getToken());
    }
    const existingList = await apiRequest('GET', `/budgets?month=${month}`);
    const existing = Array.isArray(existingList)
      ? existingList.find((b) => String(b.categoryId ?? b.category?.id) === String(categoryId))
      : null;
    const existingId = existing?.id ?? existing?.budgetId;

    if (existingId) {
      return apiRequest('PUT', `/budgets/${existingId}`, { limitAmount });
    }
    return apiRequest('POST', '/budgets', { categoryId, month, limitAmount });
  },


 // ---- Monthly report (US5, US7) ----
  getMonthlyReport: async (month) => {
    const report = await apiRequest('GET', `/reports/monthly?month=${month}`);
    if (!report || !Array.isArray(report.categories)) return report;
    const totalSpent = Number(report.totalSpent || 0);
    return {
      ...report,
      categories: report.categories.map((c) => ({
        ...c,
        limit: c.limit ?? c.budget ?? null,
        percent: c.percent ?? c.percentUsed ?? null,
        share: c.share ?? (totalSpent > 0 ? Math.round((Number(c.spent || 0) / totalSpent) * 100) : 0)
      }))
    };
  },

  // ---- Admin (US8) ----
  getUsers: () => apiRequest('GET', '/admin/users'),
 setUserActive: (id, active) =>
    apiRequest('PATCH', `/admin/users/${id}/${active ? 'activate' : 'deactivate'}`)
};
