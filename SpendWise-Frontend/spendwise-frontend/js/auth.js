/*
 * auth.js — keeps the login token, protects pages by role, draws the navigation bar.
 * Privacy decision: the token is kept in sessionStorage, so it is removed when
 * the browser tab is closed (safer on shared computers than localStorage).
 */
const Auth = {
  TOKEN_KEY: 'spendwise_token',
  USER_KEY: 'spendwise_user',

  save(token, user) {
    sessionStorage.setItem(Auth.TOKEN_KEY, token);
    sessionStorage.setItem(Auth.USER_KEY, JSON.stringify(user));
  },
  getToken() { return sessionStorage.getItem(Auth.TOKEN_KEY); },
  getUser() {
    try { return JSON.parse(sessionStorage.getItem(Auth.USER_KEY)); } catch { return null; }
  },
  clear() {
    sessionStorage.removeItem(Auth.TOKEN_KEY);
    sessionStorage.removeItem(Auth.USER_KEY);
  },
  isAdmin() { return Auth.getUser()?.role === 'ADMIN'; },

  /** Call at the top of every protected page. role = 'ADMIN' for admin-only pages. */
  requireLogin(role) {
    const user = Auth.getUser();
    if (!Auth.getToken() || !user) {
      window.location.replace('login.html');
      return false;
    }
    if (role === 'ADMIN' && user.role !== 'ADMIN') {
      window.location.replace('dashboard.html?denied=1');
      return false;
    }
    return true;
  },

  /** On login/register pages: if already logged in, skip the form. */
  redirectIfLoggedIn() {
    if (Auth.getToken() && Auth.getUser()) window.location.replace(Auth.homePage());
  },
  homePage() { return Auth.isAdmin() ? 'admin.html' : 'dashboard.html'; },

  logout() {
    Auth.clear();
    window.location.href = 'login.html?loggedOut=1';
  },

  /** Draw the top navigation. active = file name of the current page. */
  renderNav(active) {
    const header = document.getElementById('app-nav');
    if (!header) return;
    const user = Auth.getUser();
    const links = Auth.isAdmin()
      ? [['admin.html', 'Admin']]
      : [['dashboard.html', 'Dashboard'], ['expenses.html', 'Expenses'], ['budgets.html', 'Budgets'], ['reports.html', 'Reports']];

    header.innerHTML = `
      <div class="nav-inner">
        <a class="brand" href="${Auth.homePage()}">Spend<span>Wise</span></a>
        <button class="nav-toggle" aria-label="Open menu" aria-expanded="false">☰</button>
        <nav class="nav-links">
          ${links.map(([href, label]) =>
            `<a href="${href}" class="${href === active ? 'active' : ''}">${label}</a>`).join('')}
          <span class="nav-user">${UI.escape(user?.name || '')}</span>
          <button class="btn btn-ghost btn-sm" id="lang-toggle" data-no-translation8 type="button">العربية</button>
          <button class="btn btn-ghost btn-sm" id="logout-btn">Log out</button>
        </nav>
      </div>
      ${CONFIG.USE_MOCK ? '<div class="mock-banner">Demo mode: using mock data (back end not connected)</div>' : ''}`;
if (window.Translation8) Translation8.bindToggle(header.querySelector('#lang-toggle'));
    header.querySelector('#logout-btn').addEventListener('click', Auth.logout);
    const toggle = header.querySelector('.nav-toggle');
    toggle.addEventListener('click', () => {
      const open = header.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
  }
};
