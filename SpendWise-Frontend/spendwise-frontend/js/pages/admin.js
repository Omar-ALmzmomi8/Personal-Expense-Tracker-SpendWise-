/* admin.js — US8: admin manages default categories and activates/deactivates accounts.
   Only users with role ADMIN can open this page; the API also returns 403 for others. */
if (Auth.requireLogin('ADMIN')) {
  Auth.renderNav('admin.html');
  const me = Auth.getUser();
  const userRows = document.getElementById('user-rows');
  const categoryRows = document.getElementById('category-rows');
  const form = document.getElementById('category-form');
  const cancelBtn = document.getElementById('cancel-edit');
  let editingCategoryId = null;
  let categories = [];

  // ---------- Users ----------
  async function loadUsers() {
    try {
      const users = await Api.getUsers();
      userRows.innerHTML = users.map(u => `
        <tr>
          <td>${UI.escape(u.name)}</td>
          <td>${UI.escape(u.email)}</td>
          <td><span class="badge ${u.role === 'ADMIN' ? 'badge-admin' : ''}">${u.role}</span></td>
          <td><span class="badge ${u.active ? 'badge-ok' : 'badge-over'}">${u.active ? 'Active' : 'Deactivated'}</span></td>
          <td>${u.id === me.id ? '<span class="muted small">You</span>' : `
            <button class="btn btn-sm ${u.active ? 'btn-danger' : 'btn-ghost'}" data-user="${u.id}" data-active="${!u.active}">
              ${u.active ? 'Deactivate' : 'Activate'}</button>`}</td>
        </tr>`).join('');
    } catch (err) {
      userRows.innerHTML = `<tr><td colspan="5" class="empty">${UI.escape(err.message)}</td></tr>`;
    }
  }

  userRows.addEventListener('click', async (event) => {
    const id = event.target.dataset.user;
    if (!id) return;
    const activate = event.target.dataset.active === 'true';
    if (!activate && !confirm('Deactivate this account? The user will not be able to log in.')) return;
    try {
      await Api.setUserActive(Number(id), activate);
      UI.toast(activate ? 'Account activated.' : 'Account deactivated.');
      loadUsers();
    } catch (err) { UI.toast(err.message, 'error'); }
  });

  // ---------- Categories ----------
  async function loadCategories() {
    try {
      categories = await Api.getCategories();
      categoryRows.innerHTML = categories.map(c => `
        <tr>
          <td>${UI.escape(c.name)} ${c.isDefault ? '<span class="badge">default</span>' : ''}</td>
          <td class="num"><button class="btn btn-ghost btn-sm" data-edit="${c.id}">Rename</button></td>
        </tr>`).join('');
    } catch (err) {
      categoryRows.innerHTML = `<tr><td colspan="2" class="empty">${UI.escape(err.message)}</td></tr>`;
    }
  }

  categoryRows.addEventListener('click', (event) => {
    const id = event.target.dataset.edit;
    if (!id) return;
    const c = categories.find(c => String(c.id) === id);
    editingCategoryId = c.id;
    form.elements.name.value = c.name;
    document.getElementById('category-form-title').textContent = 'Rename category';
    form.querySelector('button[type=submit]').textContent = 'Save';
    cancelBtn.hidden = false;
    form.elements.name.focus();
  });

  function resetForm() {
    editingCategoryId = null;
    form.reset();
    UI.clearFieldErrors(form);
    document.getElementById('category-form-title').textContent = 'Add default category';
    form.querySelector('button[type=submit]').textContent = 'Add';
    cancelBtn.hidden = true;
  }
  cancelBtn.addEventListener('click', resetForm);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const errors = Validation.category({ name });
    if (Object.keys(errors).length) return UI.showFieldErrors(form, errors);
    UI.clearFieldErrors(form);
    const button = form.querySelector('button[type=submit]');
    UI.setLoading(button, true);
    try {
      if (editingCategoryId) await Api.updateCategory(editingCategoryId, name);
      else await Api.createCategory(name);
      UI.toast(editingCategoryId ? 'Category renamed.' : 'Category added.');
      UI.setLoading(button, false);
      resetForm();
      loadCategories();
    } catch (err) {
      UI.setLoading(button, false);
      UI.handleFormError(form, err);
    }
  });

  loadUsers();
  loadCategories();
}
