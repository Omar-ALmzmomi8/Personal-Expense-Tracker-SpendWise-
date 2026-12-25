# SpendWise — Front end

Front-end part of the **SpendWise: Personal Expense Tracker** project (**CS3809**).
Owner: **Basil Al-Harbi** — Frontend Developer & UI/UX.

Plain HTML, CSS, and JavaScript — no build step and no external libraries. Includes full **Arabic (RTL)** and **English (LTR)** localization via `js/translation8.js`.

## Pages

| Page | What it does | User stories |
|---|---|---|
| `login.html` | Log in; wrong password and deactivated account (`401`) show clear messages | US1 |
| `register.html` | Create account; unique email, strict password rules (8–64 English ASCII characters with uppercase, lowercase, and a number; no spaces or Arabic letters), password confirmation | US1, US6 |
| `dashboard.html` | Month totals, budget progress bars, 80% / 100% warnings, recent expenses, quick add, evening reminder | US3, US5, US9 |
| `expenses.html` | List, filter by month and category, add, edit, delete | US3, US4, US6 |
| `budgets.html` | Set or edit a monthly budget per category (persisted to the backend database) | US2 |
| `reports.html` | Monthly report: totals, budget vs actual SVG chart, category shares table | US7 |
| `admin.html` | Admin only: add/rename default categories, activate/deactivate users | US8 |
| `index.html` | Front-end entry page | — |

## How to run

The pages must be served through a local web server (not opened via `file://`) on port **`5500`**:

```bash
# from SpendWise-Frontend/spendwise-frontend/
python -m http.server 5500
# or with PHP:
php -S localhost:5500
```

Then open:

```text
http://localhost:5500/login.html
```

Or use the **Live Server** extension in VS Code (right-click `login.html` → **Open with Live Server**).

### Connecting to the real Java API (default setup)

`js/config.js` is set up to talk to the live Spring Boot backend:

- `USE_MOCK: false`
- `API_BASE_URL`: `http://localhost:8080/api`

Steps:
1. Start the Spring Boot backend on `http://localhost:8080` (use `-Dspring-boot.run.profiles=mysql` to persist data in MySQL `spendwise_database`, or run the default profile for the in-memory H2 database).
2. CORS for `http://localhost:5500` (as well as `3000` and `5173`) is **already enabled** in the backend (`WebConfig.java`), so no additional CORS setup is needed when serving on port `5500`.
3. Default admin account on the live backend:
   - **Email:** `admin@spendwise.local`
   - **Password:** `Admin12345` *(change before final submission via `spendwise.admin.password`)*

For the live backend endpoint list and request formats, see `SpendWise-backend-/spendwise/api-examples.http` (and `API_CONTRACT.md` if present).

### Demo mode (optional offline mock back end)

If you want to preview the UI without running the Java API, you can temporarily set `USE_MOCK: true` in `js/config.js` (remember to switch it back to `false` for real backend and MySQL testing).

Mock-only demo accounts *(these do not exist in MySQL)*:
- User: `faisal@student.com` / `Faisal@123`
- Admin: `admin@spendwise.com` / `Admin@123`
- Deactivated test: log in as mock admin, deactivate `test@student.com`, then try to log in with `Test@1234`

To reset mock data, click **"Reset demo data"** on the login page.

## Code structure

```text
css/style.css          one stylesheet, mobile first
js/config.js           settings (mock on/off, API URL, warning levels)
js/api.js              the only file that calls the back end (fetch + error handling + field normalization)
js/mock-api.js         fake back end for offline demo mode
js/auth.js             session credentials storage, page protection by role, navigation bar
js/validation.js       client-side input checks (synced with backend password rules)
js/translation8.js     Arabic (RTL) / English (LTR) dynamic localization dictionary and switcher
js/ui.js               formatting, toasts, form error display
js/expense-form.js     add/edit expense pop-up shared by two pages
js/chart.js            budget vs actual SVG chart
js/pages/*.js          one script per page
```

## Security and privacy decisions (front-end side)

- Session/auth credentials are kept in `sessionStorage` (cleared when the tab closes).
- Every protected page checks the login state; `admin.html` also checks the `ADMIN` role. The back end remains responsible for enforcing roles (the front-end check is for UX only).
- All user text (notes, names) is escaped before being rendered, to prevent XSS.
- On `401`, the user is logged out and redirected to `login.html`.
- Inputs are validated in the browser (`js/validation.js`, including blocking Arabic characters, spaces, overly common passwords, and email prefixes, plus enforcing 8–64 characters for BCrypt compatibility) and validated again by the back end (`AuthDtos.java`).

## Troubleshooting

- **Backend connection or CORS errors:** Verify the backend is running on port `8080` and the frontend is served from `http://localhost:5500` (not `file://`).
- **Data is not persisted to MySQL:** Confirm `USE_MOCK` is set to `false` in `js/config.js` and the backend was started with the `mysql` profile.
- **Updates not appearing after `git pull`:** Press **`Ctrl + F5`** in the browser to clear cached scripts.