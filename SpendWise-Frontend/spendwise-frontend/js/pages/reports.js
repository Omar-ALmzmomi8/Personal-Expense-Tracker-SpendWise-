/* reports.js — US7: monthly report with totals per category, budget vs actual and a chart. */
if (Auth.requireLogin()) {
  Auth.renderNav('reports.html');
  const monthInput = document.getElementById('month');
  monthInput.value = UI.currentMonth();
  monthInput.max = UI.currentMonth();

  async function load() {
    const month = monthInput.value;
    document.getElementById('report-title').textContent = UI.monthLabel(month);
    try {
      const report = await Api.getMonthlyReport(month);
      renderStats(report);
      Chart.budgetVsActual(document.getElementById('chart'), report.categories);
      renderTable(report);
    } catch (err) {
      document.getElementById('chart').innerHTML = `<p class="empty">${UI.escape(err.message)}</p>`;
    }
  }

  function renderStats(report) {
    document.getElementById('stat-spent').textContent = UI.money(report.totalSpent);
    document.getElementById('stat-budget').textContent = report.totalBudget ? UI.money(report.totalBudget) : 'Not set';
    const top = [...report.categories].sort((a, b) => b.spent - a.spent)[0];
    document.getElementById('stat-top').textContent = top && top.spent > 0 ? top.categoryName : '–';
  }

  function renderTable(report) {
    const body = document.getElementById('report-rows');
    if (!report.categories.length) {
      body.innerHTML = '<tr><td colspan="5" class="empty">No data for this month.</td></tr>';
      return;
    }
    body.innerHTML = report.categories.map(c => {
      const share = report.totalSpent ? Math.round((c.spent / report.totalSpent) * 100) : 0;
      const used = c.limit ? `<span class="badge badge-${UI.budgetLevel(c.percent)}">${c.percent}%</span>` : '<span class="muted">—</span>';
      return `<tr>
        <td><strong>${UI.escape(c.categoryName)}</strong></td>
        <td class="num">${UI.money(c.spent)}</td>
        <td class="num">${c.limit ? UI.money(c.limit) : '<span class="muted">—</span>'}</td>
        <td class="num">${used}</td>
        <td class="num">${share}%</td>
      </tr>`;
    }).join('') + `<tr><td><strong>Total</strong></td><td class="num"><strong>${UI.money(report.totalSpent)}</strong></td>
      <td class="num"><strong>${report.totalBudget ? UI.money(report.totalBudget) : '—'}</strong></td><td></td><td class="num">100%</td></tr>`;
  }

  monthInput.addEventListener('change', load);
  load();
}
