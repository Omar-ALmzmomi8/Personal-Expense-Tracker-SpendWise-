/* register.js — US1: create a new account with a unique email and strong password. */
Auth.redirectIfLoggedIn();

const form = document.getElementById('register-form');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = {
    name: form.elements.name.value.trim(),
    email: form.elements.email.value.trim(),
    password: form.elements.password.value,
    confirmPassword: form.elements.confirmPassword.value
  };

  const errors = Validation.register(data);
  if (Object.keys(errors).length) return UI.showFieldErrors(form, errors);
  UI.clearFieldErrors(form);

  const button = form.querySelector('button[type=submit]');
  UI.setLoading(button, true, 'Creating account…');
  try {
    await Api.register(data.name, data.email, data.password);
    window.location.href = 'login.html?registered=1';
  } catch (err) {
    UI.handleFormError(form, err); // e.g. 409 email already registered
  } finally {
    UI.setLoading(button, false);
  }
});
