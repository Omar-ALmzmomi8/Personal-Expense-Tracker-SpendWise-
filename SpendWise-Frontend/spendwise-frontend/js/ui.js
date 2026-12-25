/*
 * ui.js — small helpers shared by every page (formatting, toasts, form errors).
 */
const UI = {
  money(value) {
    const n = Number(value) || 0;
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + CONFIG.CURRENCY;
  },

  /** Today's date in local time as YYYY-MM-DD. */
  today() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },

  /** Current month as YYYY-MM. */
  currentMonth() {
    return UI.today().slice(0, 7);
  },

  monthLabel(month) {
    const [y, m] = month.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
  },

  /** Escape text before putting it into innerHTML (prevents XSS from user notes). */
  escape(text) {
    return String(text ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  },

  /** Budget level used for colours and warnings (US5). */
  budgetLevel(percent) {
    if (percent >= CONFIG.DANGER_PERCENT) return 'over';
    if (percent >= CONFIG.WARNING_PERCENT) return 'warn';
    return 'ok';
  },

  toast(message, type = 'success') {
    let box = document.getElementById('toast-box');
    if (!box) {
      box = document.createElement('div');
      box.id = 'toast-box';
      box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    const t = document.createElement('div');
    t.className = 'toast toast-' + type;
    t.textContent = message;
    box.appendChild(t);
    setTimeout(() => t.remove(), 4000);
  },

  /** Show validation messages under the matching inputs. errors = { fieldName: 'message' } */
  showFieldErrors(form, errors) {
    UI.clearFieldErrors(form);
    Object.entries(errors || {}).forEach(([name, message]) => {
      const input = form.elements[name];
      if (!input) return;
      input.classList.add('invalid');
      const slot = input.closest('.field')?.querySelector('.field-error');
      if (slot) slot.textContent = message;
    });
    const first = Object.keys(errors || {})[0];
    if (first && form.elements[first]) form.elements[first].focus();
  },

  clearFieldErrors(form) {
    form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
    form.querySelectorAll('.field-error').forEach(el => (el.textContent = ''));
    const alert = form.querySelector('.form-alert');
    if (alert) { alert.textContent = ''; alert.hidden = true; }
  },

  /** General message at the top of a form (e.g. "Invalid email or password"). */
  formAlert(form, message) {
    const alert = form.querySelector('.form-alert');
    if (alert) { alert.textContent = message; alert.hidden = false; }
    else UI.toast(message, 'error');
  },

  setLoading(button, loading, text = 'Saving…') {
    if (loading) {
      button.dataset.label = button.textContent;
      button.textContent = text;
      button.disabled = true;
    } else {
      button.textContent = button.dataset.label || button.textContent;
      button.disabled = false;
    }
  },

  /** Handle an error coming from Api: field errors go under inputs, others go to the alert. */
  handleFormError(form, err) {
    if (err.fieldErrors && Object.keys(err.fieldErrors).length) UI.showFieldErrors(form, err.fieldErrors);
    UI.formAlert(form, err.message || 'Something went wrong.');
  },

  /** Fill a <select> with categories. */
  fillCategorySelect(select, categories, placeholder = 'Choose a category') {
    select.innerHTML = `<option value="">${UI.escape(placeholder)}</option>` +
      categories.map(c => `<option value="${c.id}">${UI.escape(c.name)}</option>`).join('');
  }
};
