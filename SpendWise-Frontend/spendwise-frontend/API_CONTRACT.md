# SpendWise REST API Contract (v1)

Agreed between the Front-end developer and the Back-end developer.
The front end (`js/api.js`) calls exactly these endpoints. The mock back end
(`js/mock-api.js`) follows the same contract, so the pages work before the Java API is ready.

- Base URL: `http://localhost:8080/api`
- Format: JSON (`Content-Type: application/json`)
- Auth: after login, every request sends `Authorization: Bearer <token>` (JWT)
- Dates: `YYYY-MM-DD` · Months: `YYYY-MM` · Amounts: number with up to 2 decimals (SAR)

## Error format (all endpoints)

```json
{ "status": 400, "message": "Validation failed.", "errors": { "amount": "Amount must be greater than zero." } }
```

| Status | When |
|---|---|
| 400 | Invalid input (field messages go in `errors`, keyed by the request field name) |
| 401 | Missing/expired token, or wrong email/password on login |
| 403 | Logged in but not allowed (not owner, not ADMIN, or account deactivated on login) |
| 404 | Item not found |
| 409 | Duplicate (email already registered, category name exists) |

## Authentication (US1)

| Method | Path | Body | Success |
|---|---|---|---|
| POST | `/auth/register` | `{ "name", "email", "password" }` | `201` `{ "id", "name", "email", "role": "USER", "active": true }` |
| POST | `/auth/login` | `{ "email", "password" }` | `200` `{ "token": "...", "user": { "id", "name", "email", "role", "active" } }` |

Password rule: 8+ characters, at least one capital letter, one small letter and one number. Store as BCrypt hash.

## Categories (US3, US8)

| Method | Path | Role | Body | Success |
|---|---|---|---|---|
| GET | `/categories` | any | – | `200` `[ { "id", "name", "isDefault" } ]` |
| POST | `/categories` | ADMIN | `{ "name" }` | `201` category |
| PUT | `/categories/{id}` | ADMIN | `{ "name" }` | `200` category |

## Expenses (US3, US4, US6)

| Method | Path | Body | Success |
|---|---|---|---|
| GET | `/expenses?month=2026-12&categoryId=1` (both optional) | – | `200` list, newest first |
| POST | `/expenses` | `{ "amount", "categoryId", "expenseDate", "note" }` | `201` expense |
| PUT | `/expenses/{id}` | same as POST | `200` expense |
| DELETE | `/expenses/{id}` | – | `204` |

Expense object:
```json
{ "id": 12, "amount": 28.00, "categoryId": 1, "categoryName": "Food", "expenseDate": "2026-12-12", "note": "Lunch" }
```
Rules: amount > 0, category must exist, date required and not in the future, note ≤ 255 chars.
A user only sees and changes **their own** expenses (else `403`).

## Budgets (US2)

| Method | Path | Body | Success |
|---|---|---|---|
| GET | `/budgets?month=2026-12` | – | `200` `[ { "id", "categoryId", "categoryName", "month", "limitAmount" } ]` |
| PUT | `/budgets` | `{ "categoryId", "month", "limitAmount" }` | `200` budget (create or update — one per user, category and month) |

Rule: limitAmount > 0.

## Monthly report (US5, US7)

`GET /reports/monthly?month=2026-12` → `200`
```json
{
  "month": "2026-12",
  "totalSpent": 1088.00,
  "totalBudget": 1100.00,
  "categories": [
    { "categoryId": 1, "categoryName": "Food", "spent": 508.00, "limit": 600.00, "percent": 85 },
    { "categoryId": 4, "categoryName": "Bills", "spent": 230.00, "limit": null, "percent": null }
  ]
}
```
Include a category if it has spending **or** a budget that month. `percent` = round(spent / limit × 100), `null` when no budget.
The front end shows a warning at 80% and a stronger one at 100%+.

## Admin (US8)

| Method | Path | Body | Success |
|---|---|---|---|
| GET | `/admin/users` | – | `200` `[ { "id", "name", "email", "role", "active" } ]` |
| PATCH | `/admin/users/{id}/status` | `{ "active": false }` | `200` user |

Both need role ADMIN (else `403`). An admin cannot deactivate their own account (`400`).
A deactivated user gets `403` on login with message "This account has been deactivated…".

## Notes for the back end

- If the front end is served from a different port, enable CORS for it (e.g. `@CrossOrigin` or a `WebMvcConfigurer`).
  Simpler option: copy the front-end folder into `src/main/resources/static/` so Spring Boot serves it on the same port.
- Never return `password_hash` in any response.
