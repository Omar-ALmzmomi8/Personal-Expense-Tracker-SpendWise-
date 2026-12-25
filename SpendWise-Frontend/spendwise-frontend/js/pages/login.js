/* login.js — US1: log in and go to the right home page for the role. */
Auth.redirectIfLoggedIn();

const form = document.getElementById('login-form');
const info = document.getElementById('page-info');
const params = new URLSearchParams(location.search);

if (CONFIG.USE_MOCK) {
  document.getElementById('demo-hint').hidden = false;
  document.getElementById('reset-demo').addEventListener('click', (event) => {
    event.preventDefault();
    MockApi.reset();
    showInfo('Demo data has been reset.');
  });
}
if (params.has('registered')) showInfo('Account created. You can log in now.');
if (params.has('loggedOut')) showInfo('You have logged out.');
if (params.has('expired')) showInfo('Your session ended. Please log in again.');

function showInfo(text) { info.textContent = text; info.hidden = false; }

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = {
    email: form.elements.email.value.trim(),
    password: form.elements.password.value
  };

  const errors = Validation.login(data);
  if (Object.keys(errors).length) return UI.showFieldErrors(form, errors);
  UI.clearFieldErrors(form);

  const button = form.querySelector('button[type=submit]');
  UI.setLoading(button, true, 'Logging in…');
  try {
    const result = await Api.login(data.email, data.password);
    Auth.save(result.token, result.user);
    window.location.href = Auth.homePage();
  } catch (err) {
    form.elements.password.value = '';
    UI.handleFormError(form, err); // 401 wrong credentials, 403 deactivated account
  } finally {
    UI.setLoading(button, false);
  }
});
