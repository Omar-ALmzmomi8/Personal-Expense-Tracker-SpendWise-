/* budgets.js — US2: set and edit a monthly budget per category. */
if (Auth.requireLogin()) {
  Auth.renderNav('budgets.html');
  const monthInput = document.getElementById('month');
  const rows = document.getElementById('budget-rows');
  monthInput.value = UI.currentMonth();

  async function load() {
    rows.innerHTML = '<tr><td colspan="5" class="loading">Loading…</td></tr>';
    try {
      const month = monthInput.value;
      const [categories, report] = await Promise.all([Api.getCategories(), Api.getMonthlyReport(month)]);
      rows.innerHTML = categories.map(c => {
        const r = report.categories.find(x => x.categoryId === c.id) || { spent: 0, limit: null, percent: null };
        const status = r.limit
          ? `<span class="badge badge-${UI.budgetLevel(r.percent)}">${r.percent}% used</span>`
          : '<span class="badge">No budget</span>';
        return `
          <tr data-category="${c.id}">
            <td><strong>${UI.escape(c.name)}</strong></td>
            <td class="num">${UI.money(r.spent)}</td>
            <td><div class="field" style="margin:0;min-width:120px">
              <input name="limitAmount" type="number" min="1" step="1" inputmode="decimal"
                     value="${r.limit ?? ''}" placeholder="e.g. 500" aria-label="Budget for ${UI.escape(c.name)}">
              <small class="field-error"></small></div></td>
            <td>${status}</td>
            <td><button class="btn btn-primary btn-sm" data-save="${c.id}">Save</button></td>
          </tr>`;
      }).join('');
    } catch (err) {
      rows.innerHTML = `<tr><td colspan="5" class="empty">${UI.escape(err.message)}</td></tr>`;
    }
  }

  rows.addEventListener('click', async (event) => {
    const categoryId = event.target.dataset.save;
    if (!categoryId) return;
    const row = event.target.closest('tr');
    const input = row.querySelector('input');
    const errorSlot = row.querySelector('.field-error');
    input.classList.remove('invalid'); errorSlot.textContent = '';

    const errors = Validation.budget({ limitAmount: input.value });
    if (errors.limitAmount) {
      input.classList.add('invalid'); errorSlot.textContent = errors.limitAmount; input.focus();
      return;
    }
    UI.setLoading(event.target, true, '…');
    try {
      await Api.saveBudget(Number(categoryId), monthInput.value, Number(input.value));
      UI.toast('Budget saved.');
      await load();
    } catch (err) {
      input.classList.add('invalid');
      errorSlot.textContent = err.fieldErrors?.limitAmount || err.message;
      UI.setLoading(event.target, false);
    }
  });

  // Press Enter inside a budget box = Save
  rows.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.name === 'limitAmount') {
      event.target.closest('tr').querySelector('[data-save]').click();
    }
  });

  monthInput.addEventListener('change', load);
  load();
}
