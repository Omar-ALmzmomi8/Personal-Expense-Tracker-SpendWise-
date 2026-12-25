/*
 * mock-api.js — a FAKE back end for development only.
 * It answers the same endpoints, with the same JSON shapes and error codes,
 * as API_CONTRACT.md, and keeps its data in the browser's localStorage.
 * When the real Java API is ready, set CONFIG.USE_MOCK = false and this file
 * is no longer used.
 *
 * Demo accounts:  faisal@student.com / Faisal@123  (USER)
 *                 admin@spendwise.com / Admin@123  (ADMIN)
 */
const MockApi = (() => {
  const KEY = 'spendwise_mock_db';
  // Change this number whenever the demo data changes, so old saved data is replaced automatically.
  const SEED_VERSION = 2;

  function seed() {
    const month = UI.currentMonth();
    const todayDay = Number(UI.today().slice(8, 10));
    const day = d => `${month}-${String(Math.min(d, todayDay)).padStart(2, '0')}`;
    const expenses = [
      [1, 28, 1, 'Lunch'], [1, 95, 2, 'Groceries'], [1, 18, 4, 'Coffee'], [1, 140, 6, 'Dinner with friends'],
      [1, 60, 9, 'Groceries'], [1, 45, 11, 'Lunch'], [1, 42, 13, 'Coffee and snacks'], [1, 80, 15, 'Restaurant'],
      [2, 50, 3, 'Taxi'], [2, 70, 8, 'Fuel'],
      [3, 120, 5, 'Cinema'], [3, 110, 12, 'Game'],
      [4, 230, 2, 'Mobile bill']
    ].map(([categoryId, amount, d, note], i) => ({
      id: i + 1, userId: 2, categoryId, amount, expenseDate: day(d), note
    }));
    return {
      // Passwords are plain text ONLY in this mock. The real back end stores a hash (BCrypt).
      users: [
        { id: 1, name: 'Khalid (Admin)', email: 'admin@spendwise.com', password: 'Admin@123', role: 'ADMIN', active: true },
        { id: 2, name: 'Faisal Al-Harbi', email: 'faisal@student.com', password: 'Faisal@123', role: 'USER', active: true },
        { id: 3, name: 'Test User', email: 'test@student.com', password: 'Test@1234', role: 'USER', active: true }
      ],
      categories: ['Food', 'Transport', 'Entertainment', 'Bills', 'Shopping', 'Other']
        .map((name, i) => ({ id: i + 1, name, isDefault: true })),
      expenses,
      budgets: [
        { id: 1, userId: 2, categoryId: 1, month, limitAmount: 600 },
        { id: 2, userId: 2, categoryId: 2, month, limitAmount: 300 },
        { id: 3, userId: 2, categoryId: 3, month, limitAmount: 200 }
      ],
      nextId: 100,
      seedVersion: SEED_VERSION
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const db = JSON.parse(raw);
        if (db.seedVersion === SEED_VERSION) return db;
      }
    } catch (e) { /* ignore and reseed */ }
    const db = seed();
    save(db);
    return db;
  }
  function save(db) { localStorage.setItem(KEY, JSON.stringify(db)); }

  const fail = (status, message, errors = {}) => { throw new ApiError(status, message, errors); };
  const publicUser = u => ({ id: u.id, name: u.name, email: u.email, role: u.role, active: u.active });
  const wait = () => new Promise(r => setTimeout(r, 150)); // feel like a real network

  function currentUser(db, token) {
    const id = Number((token || '').replace('mock-token-', ''));
    const user = db.users.find(u => u.id === id);
    if (!user || !user.active) fail(401, 'Please log in again.');
    return user;
  }
  function requireAdmin(user) { if (user.role !== 'ADMIN') fail(403, 'Access denied: administrators only.'); }

  function checkExpense(db, body) {
    const errors = {};
    if (!(Number(body.amount) > 0)) errors.amount = 'Amount must be greater than zero.';
    if (!db.categories.some(c => c.id === Number(body.categoryId))) errors.categoryId = 'Choose a valid category.';
    if (!body.expenseDate) errors.expenseDate = 'Date is required.';
    else if (body.expenseDate > UI.today()) errors.expenseDate = 'Date cannot be in the future.';
    if (Object.keys(errors).length) fail(400, 'Validation failed.', errors);
  }

  function expenseDto(db, e) {
    const c = db.categories.find(c => c.id === e.categoryId);
    return { id: e.id, amount: e.amount, categoryId: e.categoryId, categoryName: c ? c.name : '?', expenseDate: e.expenseDate, note: e.note || '' };
  }

  function monthlyReport(db, user, month) {
    const mine = db.expenses.filter(e => e.userId === user.id && e.expenseDate.startsWith(month));
    const budgets = db.budgets.filter(b => b.userId === user.id && b.month === month);
    const categories = db.categories.map(c => {
      const spent = mine.filter(e => e.categoryId === c.id).reduce((s, e) => s + e.amount, 0);
      const b = budgets.find(b => b.categoryId === c.id);
      const limit = b ? b.limitAmount : null;
      return {
        categoryId: c.id, categoryName: c.name, spent,
        limit, percent: limit ? Math.round((spent / limit) * 100) : null
      };
    }).filter(r => r.spent > 0 || r.limit);
    return {
      month,
      totalSpent: categories.reduce((s, r) => s + r.spent, 0),
      totalBudget: categories.reduce((s, r) => s + (r.limit || 0), 0),
      categories
    };
  }

  async function handle(method, fullPath, body = {}, token) {
    await wait();
    const db = load();
    const url = new URL(fullPath, 'http://mock');
    const path = url.pathname;
    const q = url.searchParams;
    let m;

    // ---------- Auth ----------
    if (method === 'POST' && path === '/auth/login') {
      const u = db.users.find(u => u.email.toLowerCase() === String(body.email).toLowerCase() && u.password === body.password);
      if (!u) fail(401, 'Invalid email or password.');
      if (!u.active) fail(403, 'This account has been deactivated. Contact the administrator.');
      return { token: 'mock-token-' + u.id, user: publicUser(u) };
    }
    if (method === 'POST' && path === '/auth/register') {
      if (db.users.some(u => u.email.toLowerCase() === String(body.email).toLowerCase()))
        fail(409, 'This email is already registered.', { email: 'This email is already registered.' });
      const u = { id: db.nextId++, name: body.name, email: body.email, password: body.password, role: 'USER', active: true };
      db.users.push(u); save(db);
      return publicUser(u);
    }

    const user = currentUser(db, token);

    // ---------- Categories ----------
    if (method === 'GET' && path === '/categories') return db.categories;
    if (method === 'POST' && path === '/categories') {
      requireAdmin(user);
      const name = String(body.name || '').trim();
      if (name.length < 2) fail(400, 'Validation failed.', { name: 'Category name must be at least 2 characters.' });
      if (db.categories.some(c => c.name.toLowerCase() === name.toLowerCase()))
        fail(409, 'This category already exists.', { name: 'This category already exists.' });
      const c = { id: db.nextId++, name, isDefault: true };
      db.categories.push(c); save(db);
      return c;
    }
    if (method === 'PUT' && (m = path.match(/^\/categories\/(\d+)$/))) {
      requireAdmin(user);
      const c = db.categories.find(c => c.id === Number(m[1]));
      if (!c) fail(404, 'Category not found.');
      const name = String(body.name || '').trim();
      if (name.length < 2) fail(400, 'Validation failed.', { name: 'Category name must be at least 2 characters.' });
      c.name = name; save(db);
      return c;
    }

    // ---------- Expenses ----------
    if (method === 'GET' && path === '/expenses') {
      const month = q.get('month'); const cat = Number(q.get('categoryId'));
      return db.expenses
        .filter(e => e.userId === user.id)
        .filter(e => !month || e.expenseDate.startsWith(month))
        .filter(e => !cat || e.categoryId === cat)
        .sort((a, b) => b.expenseDate.localeCompare(a.expenseDate) || b.id - a.id)
        .map(e => expenseDto(db, e));
    }
    if (method === 'POST' && path === '/expenses') {
      checkExpense(db, body);
      const e = { id: db.nextId++, userId: user.id, categoryId: Number(body.categoryId), amount: Number(body.amount), expenseDate: body.expenseDate, note: body.note || '' };
      db.expenses.push(e); save(db);
      return expenseDto(db, e);
    }
    if ((m = path.match(/^\/expenses\/(\d+)$/))) {
      const e = db.expenses.find(e => e.id === Number(m[1]));
      if (!e) fail(404, 'Expense not found.');
      if (e.userId !== user.id) fail(403, 'You can only change your own expenses.'); // US4: owner only
      if (method === 'PUT') {
        checkExpense(db, body);
        Object.assign(e, { categoryId: Number(body.categoryId), amount: Number(body.amount), expenseDate: body.expenseDate, note: body.note || '' });
        save(db);
        return expenseDto(db, e);
      }
      if (method === 'DELETE') {
        db.expenses = db.expenses.filter(x => x.id !== e.id); save(db);
        return null;
      }
    }

    // ---------- Budgets ----------
    if (method === 'GET' && path === '/budgets') {
      const month = q.get('month');
      return db.budgets.filter(b => b.userId === user.id && b.month === month).map(b => ({
        ...b, categoryName: (db.categories.find(c => c.id === b.categoryId) || {}).name
      }));
    }
    if (method === 'PUT' && path === '/budgets') {
      if (!(Number(body.limitAmount) > 0)) fail(400, 'Validation failed.', { limitAmount: 'Budget must be greater than zero.' });
      let b = db.budgets.find(b => b.userId === user.id && b.categoryId === Number(body.categoryId) && b.month === body.month);
      if (!b) { b = { id: db.nextId++, userId: user.id, categoryId: Number(body.categoryId), month: body.month }; db.budgets.push(b); }
      b.limitAmount = Number(body.limitAmount); save(db);
      return b;
    }

    // ---------- Reports ----------
    if (method === 'GET' && path === '/reports/monthly') return monthlyReport(db, user, q.get('month') || UI.currentMonth());

    // ---------- Admin ----------
    if (method === 'GET' && path === '/admin/users') { requireAdmin(user); return db.users.map(publicUser); }
    if (method === 'PATCH' && (m = path.match(/^\/admin\/users\/(\d+)\/status$/))) {
      requireAdmin(user);
      const target = db.users.find(u => u.id === Number(m[1]));
      if (!target) fail(404, 'User not found.');
      if (target.id === user.id) fail(400, 'You cannot deactivate your own account.');
      target.active = !!body.active; save(db);
      return publicUser(target);
    }

    fail(404, `Mock API: no endpoint for ${method} ${path}`);
  }

  return { handle, reset: () => { localStorage.removeItem(KEY); } };
})();
