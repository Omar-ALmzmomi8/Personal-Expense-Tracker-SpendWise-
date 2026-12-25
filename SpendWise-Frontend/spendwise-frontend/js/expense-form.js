/*
 * expense-form.js — one add/edit expense pop-up used by the Dashboard and Expenses pages.
 * US3 add, US4 edit, US6 validation, US5 warning right after saving.
 *
 * Usage: ExpenseForm.open(null, categories, onSaved)        -> add
 *        ExpenseForm.open(expense, categories, onSaved)     -> edit
 */
const ExpenseForm = (() => {
  let backdrop, form, editingId = null, afterSave = null;

  function build() {
    backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="expense-title">
        <div class="modal-head">
          <h2 id="expense-title">Add expense</h2>
          <button type="button" data-close aria-label="Close">×</button>
        </div>
        <form id="expense-form" novalidate>
          <div class="form-alert" role="alert" hidden></div>
          <div class="field">
            <label for="ex-amount">Amount (${CONFIG.CURRENCY})</label>
            <input id="ex-amount" name="amount" type="number" inputmode="decimal" step="0.01" min="0.01" placeholder="0.00">
            <small class="field-error"></small>
          </div>
          <div class="form-row">
            <div class="field">
              <label for="ex-category">Category</label>
              <select id="ex-category" name="categoryId"></select>
              <small class="field-error"></small>
            </div>
            <div class="field">
              <label for="ex-date">Date</label>
              <input id="ex-date" name="expenseDate" type="date">
              <small class="field-error"></small>
            </div>
          </div>
          <div class="field">
            <label for="ex-note">Note <span class="muted">(optional)</span></label>
            <input id="ex-note" name="note" maxlength="255" placeholder="e.g. Lunch">
            <small class="field-error"></small>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn btn-ghost" data-close>Cancel</button>
            <button type="submit" class="btn btn-primary">Save</button>
          </div>
        </form>
      </div>`;
    document.body.appendChild(backdrop);
    form = backdrop.querySelector('form');

    backdrop.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));
    backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    form.addEventListener('submit', submit);
  }

  function open(expense, categories, onSaved) {
    if (!backdrop) build();
    editingId = expense ? expense.id : null;
    afterSave = onSaved;
    UI.clearFieldErrors(form);
    UI.fillCategorySelect(form.elements.categoryId, categories);

    backdrop.querySelector('#expense-title').textContent = expense ? 'Edit expense' : 'Add expense';
    form.elements.amount.value = expense ? expense.amount : '';
    form.elements.categoryId.value = expense ? expense.categoryId : '';
    form.elements.expenseDate.value = expense ? expense.expenseDate : UI.today();
    form.elements.expenseDate.max = UI.today();
    form.elements.note.value = expense ? expense.note : '';

    backdrop.classList.add('open');
    setTimeout(() => form.elements.amount.focus(), 50);
  }

  function close() { if (backdrop) backdrop.classList.remove('open'); }

  async function submit(event) {
    event.preventDefault();
    const data = {
      amount: form.elements.amount.value.trim(),
      categoryId: form.elements.categoryId.value,
      expenseDate: form.elements.expenseDate.value,
      note: form.elements.note.value.trim()
    };
    const errors = Validation.expense(data);
    if (Object.keys(errors).length) return UI.showFieldErrors(form, errors); // US6: form is kept

    const payload = { ...data, amount: Number(data.amount), categoryId: Number(data.categoryId) };
    const button = form.querySelector('button[type=submit]');
    UI.setLoading(button, true);
    try {
      const saved = editingId
        ? await Api.updateExpense(editingId, payload)
        : await Api.createExpense(payload);
      close();
      UI.toast(editingId ? 'Expense updated.' : 'Expense added.');
      await warnIfNearBudget(saved);
      if (afterSave) afterSave(saved);
    } catch (err) {
      UI.handleFormError(form, err);
    } finally {
      UI.setLoading(button, false);
    }
  }

  /** US5: after saving, check the category budget for that month and warn at 80% / 100%. */
  async function warnIfNearBudget(expense) {
    try {
      const report = await Api.getMonthlyReport(expense.expenseDate.slice(0, 7));
      const row = report.categories.find(c => c.categoryId === expense.categoryId);
      if (!row || !row.limit) return;
      const level = UI.budgetLevel(row.percent);
      if (level === 'over') UI.toast(`Over budget! ${row.categoryName} is at ${row.percent}% of its limit.`, 'error');
      else if (level === 'warn') UI.toast(`Careful: ${row.categoryName} has reached ${row.percent}% of its budget.`, 'warn');
    } catch { /* the warning is extra; ignore errors here */ }
  }

  return { open, close };
})();
