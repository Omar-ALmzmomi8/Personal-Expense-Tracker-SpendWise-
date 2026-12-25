/* dashboard.js — month overview: totals, budget bars and warnings (US5),
   recent expenses, quick add (US3) and the evening reminder (US9). */
if (Auth.requireLogin()) {
  Auth.renderNav('dashboard.html');
  const month = UI.currentMonth();
  let categories = [];

  document.getElementById('greeting').textContent = 'Hello, ' + (Auth.getUser().name.split(' ')[0] || '');
  document.getElementById('month-label').textContent = UI.monthLabel(month);
  if (new URLSearchParams(location.search).has('denied')) UI.toast('Access denied: that page is for administrators.', 'error');

  document.getElementById('add-expense-btn').addEventListener('click', () =>
    ExpenseForm.open(null, categories, loadDashboard));

  async function loadDashboard() {
    try {
      const [report, expenses, cats] = await Promise.all([
        Api.getMonthlyReport(month),
        Api.getExpenses(month),
        Api.getCategories()
      ]);
      categories = cats;
      renderStats(report);
      renderBudgets(report);
      renderRecent(expenses);
      renderAlerts(report, expenses);
    } catch (err) {
      document.getElementById('budget-list').innerHTML = `<p class="empty">${UI.escape(err.message)}</p>`;
      document.getElementById('recent-list').innerHTML = '';
    }
  }

  function renderStats(report) {
    const remaining = report.totalBudget - report.totalSpent;
    document.getElementById('stat-spent').textContent = UI.money(report.totalSpent);
    document.getElementById('stat-budget').textContent = report.totalBudget ? UI.money(report.totalBudget) : 'Not set';
    const rem = document.getElementById('stat-remaining');
    rem.textContent = report.totalBudget ? UI.money(remaining) : '–';
    rem.classList.toggle('over', report.totalBudget > 0 && remaining < 0);
  }

  function renderBudgets(report) {
    const box = document.getElementById('budget-list');
    box.classList.remove('loading');
    const withBudget = report.categories.filter(c => c.limit);
    if (!withBudget.length) {
      box.innerHTML = `<p class="empty">No budgets for this month yet.<br><a href="budgets.html">Set your budgets</a></p>`;
      return;
    }
    box.innerHTML = withBudget.map(c => {
      const level = UI.budgetLevel(c.percent);
      return `
        <div class="budget-item">
          <div class="top">
            <strong>${UI.escape(c.categoryName)}</strong>
            <span>${UI.money(c.spent)} / ${UI.money(c.limit)}
              <span class="badge badge-${level}">${c.percent}%</span></span>
          </div>
          <div class="bar ${level}"><div style="width:${Math.min(c.percent, 100)}%"></div></div>
        </div>`;
    }).join('');
  }

  function renderRecent(expenses) {
    const box = document.getElementById('recent-list');
    box.classList.remove('loading');
    if (!expenses.length) {
      box.innerHTML = '<p class="empty">No expenses this month. Tap “Add expense” to record one.</p>';
      return;
    }
    box.innerHTML = `<div class="table-wrap"><table><tbody>${expenses.slice(0, 6).map(e => `
      <tr>
        <td>${UI.escape(e.expenseDate.slice(5))}</td>
        <td><span class="badge">${UI.escape(e.categoryName)}</span></td>
        <td class="note">${UI.escape(e.note)}</td>
        <td class="num"><strong>${UI.money(e.amount)}</strong></td>
      </tr>`).join('')}</tbody></table></div>`;
  }

  function renderAlerts(report, expenses) {
    const html = [];
    // US5: one alert per category at 80% or more
    report.categories.filter(c => c.limit).forEach(c => {
      const level = UI.budgetLevel(c.percent);
      if (level === 'over')
        html.push(`<div class="alert alert-over"><strong>Over budget:</strong> ${UI.escape(c.categoryName)} is at ${c.percent}% (${UI.money(c.spent - c.limit)} over).</div>`);
      else if (level === 'warn')
        html.push(`<div class="alert alert-warn"><strong>Careful:</strong> ${UI.escape(c.categoryName)} has used ${c.percent}% of its budget. ${UI.money(c.limit - c.spent)} left.</div>`);
    });
    // US9: evening reminder if nothing was recorded today
    const recordedToday = expenses.some(e => e.expenseDate === UI.today());
    if (new Date().getHours() >= CONFIG.REMINDER_HOUR && !recordedToday) {
      html.push(`<div class="alert alert-info">🔔 You haven't recorded any expenses today. Did you buy anything?
        <button class="btn btn-primary btn-sm" id="reminder-add">Add now</button></div>`);
    }
    const box = document.getElementById('alerts');
    box.innerHTML = html.join('');
    const btn = document.getElementById('reminder-add');
    if (btn) btn.addEventListener('click', () => ExpenseForm.open(null, categories, loadDashboard));
  }

  loadDashboard();
}
