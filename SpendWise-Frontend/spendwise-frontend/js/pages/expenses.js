/* expenses.js — list, filter (feature 9), add (US3), edit and delete (US4) expenses. */
if (Auth.requireLogin()) {
  Auth.renderNav('expenses.html');
  let categories = [];
  let expenses = [];

  const monthInput = document.getElementById('filter-month');
  const categorySelect = document.getElementById('filter-category');
  const rows = document.getElementById('expense-rows');
  monthInput.value = UI.currentMonth();
  monthInput.max = UI.currentMonth();

  async function init() {
    try {
      categories = await Api.getCategories();
      UI.fillCategorySelect(categorySelect, categories, 'All categories');
      await loadExpenses();
    } catch (err) {
      rows.innerHTML = `<tr><td colspan="5" class="empty">${UI.escape(err.message)}</td></tr>`;
    }
  }

  async function loadExpenses() {
    rows.innerHTML = '<tr><td colspan="5" class="loading">Loading…</td></tr>';
    try {
      expenses = await Api.getExpenses(monthInput.value, categorySelect.value);
      render();
    } catch (err) {
      rows.innerHTML = `<tr><td colspan="5" class="empty">${UI.escape(err.message)}</td></tr>`;
    }
  }

  function render() {
    const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
    document.getElementById('list-summary').textContent =
      `${expenses.length} expense(s) · Total ${UI.money(total)}`;
    if (!expenses.length) {
      rows.innerHTML = '<tr><td colspan="5" class="empty">No expenses found for this filter.</td></tr>';
      return;
    }
    rows.innerHTML = expenses.map(e => `
      <tr>
        <td>${UI.escape(e.expenseDate)}</td>
        <td><span class="badge">${UI.escape(e.categoryName)}</span></td>
        <td class="note">${UI.escape(e.note) || '<span class="muted">—</span>'}</td>
        <td class="num"><strong>${UI.money(e.amount)}</strong></td>
        <td><div class="actions">
          <button class="btn btn-ghost btn-sm" data-edit="${e.id}">Edit</button>
          <button class="btn btn-danger btn-sm" data-delete="${e.id}">Delete</button>
        </div></td>
      </tr>`).join('');
  }

  // One listener for all Edit/Delete buttons in the table (event delegation)
  rows.addEventListener('click', async (event) => {
    const editId = event.target.dataset.edit;
    const deleteId = event.target.dataset.delete;
    if (editId) {
      const expense = expenses.find(e => String(e.id) === editId);
      ExpenseForm.open(expense, categories, loadExpenses);
    }
    if (deleteId) {
      const expense = expenses.find(e => String(e.id) === deleteId);
      if (!confirm(`Delete ${UI.money(expense.amount)} (${expense.categoryName}) on ${expense.expenseDate}?`)) return;
      try {
        await Api.deleteExpense(deleteId);
        UI.toast('Expense deleted.');
        loadExpenses();
      } catch (err) {
        UI.toast(err.message, 'error');
      }
    }
  });

  document.getElementById('add-expense-btn').addEventListener('click', () =>
    ExpenseForm.open(null, categories, loadExpenses));
  monthInput.addEventListener('change', loadExpenses);
  categorySelect.addEventListener('change', loadExpenses);
  document.getElementById('clear-filter').addEventListener('click', () => {
    monthInput.value = UI.currentMonth();
    categorySelect.value = '';
    loadExpenses();
  });

  init();
}
