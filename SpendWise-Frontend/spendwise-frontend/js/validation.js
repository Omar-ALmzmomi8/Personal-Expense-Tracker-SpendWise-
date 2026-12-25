/*
 * validation.js — client-side input validation (US1, US2, US6).
 * Each function returns an object { fieldName: 'message' }. Empty object = valid.
 * NOTE: the back end must validate again; the browser checks are for a fast,
 * friendly user experience, not for security.
 */
const Validation = {
  isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  },

  /** Strong password: 8+ characters with upper case, lower case and a digit. */
  passwordProblem(password, context = {}) {
    if (!password) return 'Password is required.';
    if (/\s/.test(password)) return 'Password must not contain spaces.';
    if (/[^\x21-\x7E]/.test(password)) {
      return 'Password must contain English letters, numbers, and symbols only.';
    }
    if (password.length < 8) return 'Password must be at least 8 characters.';
    if (password.length > 64) return 'Password must be 64 characters or fewer.';
    if (!/[A-Z]/.test(password)) return 'Add at least one capital letter.';
    if (!/[a-z]/.test(password)) return 'Add at least one small letter.';
    if (!/[0-9]/.test(password)) return 'Add at least one number.';

    const lower = password.toLowerCase();
    const weakList = ['password1', 'password123', 'qwerty123', 'admin123', 'spendwise1'];
    if (weakList.includes(lower)) {
      return 'This password is too common. Choose a stronger one.';
    }

    const emailPrefix = (context.email || '').split('@')[0].trim().toLowerCase();
    if (emailPrefix.length >= 3 && lower.includes(emailPrefix)) {
      return 'Password should not contain your email.';
    }
    return '';
  },

  login({ email, password }) {
    const e = {};
    if (!email) e.email = 'Email is required.';
    else if (!Validation.isEmail(email)) e.email = 'Enter a valid email address.';
    if (!password) e.password = 'Password is required.';
    return e;
  },

  register({ name, email, password, confirmPassword }) {
    const e = {};
    if (!name || name.trim().length < 2) e.name = 'Enter your name (at least 2 letters).';
    else if (name.length > 60) e.name = 'Name is too long.';
    if (!email) e.email = 'Email is required.';
    else if (!Validation.isEmail(email)) e.email = 'Enter a valid email address.';
    const p = Validation.passwordProblem(password, { email })
    if (p) e.password = p;
    if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match.';
    return e;
  },

  /** US6: negative amount, empty category and future date are rejected. */
  expense({ amount, categoryId, expenseDate, note }) {
    const e = {};
    if (amount === '' || amount === null || amount === undefined) e.amount = 'Amount is required.';
    else if (isNaN(Number(amount))) e.amount = 'Amount must be a number.';
    else if (Number(amount) <= 0) e.amount = 'Amount must be greater than zero.';
    else if (Number(amount) > 1000000) e.amount = 'Amount is too large.';
    else if (!/^\d+(\.\d{1,2})?$/.test(String(amount))) e.amount = 'Use at most 2 decimal places.';

    if (!categoryId) e.categoryId = 'Choose a category.';

    if (!expenseDate) e.expenseDate = 'Date is required.';
    else if (expenseDate > UI.today()) e.expenseDate = 'Date cannot be in the future.';

    if (note && note.length > 255) e.note = 'Note must be 255 characters or less.';
    return e;
  },

  /** US2: budget must be greater than zero. */
  budget({ limitAmount }) {
    const e = {};
    if (limitAmount === '' || limitAmount === null) e.limitAmount = 'Enter an amount.';
    else if (isNaN(Number(limitAmount)) || Number(limitAmount) <= 0) e.limitAmount = 'Budget must be greater than zero.';
    return e;
  },

  category({ name }) {
    const e = {};
    if (!name || name.trim().length < 2) e.name = 'Category name must be at least 2 characters.';
    else if (name.trim().length > 40) e.name = 'Category name is too long.';
    return e;
  }
};
