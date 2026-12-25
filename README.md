# SpendWise — Personal Expense Tracker & Budget Management System

A full-stack web application (**CS3809**) for tracking monthly expenses, setting category-based budgets, and viewing financial reports, complete with an admin panel and full **Arabic (RTL)** and **English (LTR)** localization.

---

## Project Structure

```text
Personal-Expense-Tracker-SpendWise-/
├── SpendWise-backend-/spendwise/           # Backend (Java / Spring Boot + MySQL / H2)
│   ├── src/                                # Source code and automated tests
│   ├── api-examples.http                   # Ready-to-use API test requests
│   ├── pom.xml                             # Maven configuration and dependencies
│   └── README.md                           # Detailed backend documentation
├── SpendWise-Frontend/spendwise-frontend/  # Frontend (HTML / CSS / JavaScript)
│   ├── js/                                 # API client, validation, and localization (translation8.js)
│   ├── css/                                # Stylesheets
│   ├── *.html                              # App pages (index, login, register, dashboard, expenses, budgets, reports, admin)
│   └── README.md                           # Detailed frontend documentation
└── README.md                               # Full project setup guide (this file)
```

---

## Prerequisites

Make sure the following tools are installed before running the project:

* **Java JDK 17** or newer.
* **Apache Maven 3.9** (or the built-in Maven integration in VS Code / IntelliJ / Eclipse).
* **MySQL** (recommended via **XAMPP** with phpMyAdmin) — optional if you only run the temporary in-memory `H2` profile.
* **VS Code** with the **Live Server** extension (or **PHP** / **Python** to serve the frontend on port `5500`).

---

## How to Run the Full Project

### 1. Clone the Repository

```bash
git clone [https://github.com/Omar-ALmzmomi8/Personal-Expense-Tracker-SpendWise-.git](https://github.com/Omar-ALmzmomi8/Personal-Expense-Tracker-SpendWise-.git)
cd Personal-Expense-Tracker-SpendWise-
```

---

### 2. Set Up the Database (MySQL)

1. Start both **Apache** and **MySQL** from the **XAMPP** Control Panel.
2. Open **phpMyAdmin** at `http://localhost/phpmyadmin` and create a new database:
   ```sql
   CREATE DATABASE spendwise_database CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Open the following file and verify that the username and password match your local MySQL setup:
   ```text
   SpendWise-backend-/spendwise/src/main/resources/application-mysql.properties
   ```
   *(In a default XAMPP installation, the username is `root` and the password is empty.)*

---

### 3. Run the Backend (Spring Boot)

Navigate to the backend directory and start the server using the **`mysql`** profile (runs on port **`8080`** and creates tables automatically in MySQL):

```bash
cd SpendWise-backend-/spendwise
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```

> **Quick test without MySQL (in-memory H2):** Running `mvn spring-boot:run` without a profile starts the server with a temporary in-memory `H2` database (data resets when the server stops).
>
> **IDE Alternative (VS Code / Eclipse):** Open the backend project and run `SpendWiseApplication` with the VM argument `-Dspring.profiles.active=mysql`.

* **Verify startup:** Confirm that `Started SpendWiseApplication` appears in the terminal without errors.
* **Run automated tests (16 tests, 0 failures):**
  ```bash
  mvn test
  ```

---

### 4. Run the Frontend

1. Check **`SpendWise-Frontend/spendwise-frontend/js/config.js`** to ensure it points to the live backend:
   * `USE_MOCK: false`
   * `API_BASE_URL` set to `http://localhost:8080/api`
2. Serve **`SpendWise-Frontend/spendwise-frontend`** on port **`5500`** using either method:
   * **VS Code Live Server (easiest):** Right-click `login.html` and select **Open with Live Server**.
   * **Terminal (PHP or Python):**
     ```bash
     cd SpendWise-Frontend/spendwise-frontend
     php -S localhost:5500
     # Or using Python:
     # python -m http.server 5500
     ```
3. Open your browser and go to:
   ```text
   http://localhost:5500/login.html
   ```

---

## Full System Testing Checklist

Once both servers are running, team members can test every feature in order:

| Module | Test Steps | Expected Result |
| :--- | :--- | :--- |
| **Language & Direction** | Click the **العربية / English** toggle button in the top bar | Instant switch between Arabic (RTL) and English (LTR) across all pages |
| **Registration & Validation** | Open `register.html` and test Arabic characters, spaces, or fewer than 8 characters, then register with a valid password | Invalid inputs are rejected with clear messages; account is created when rules are met (8–64 English ASCII characters with uppercase, lowercase, and a number) |
| **Expenses** | Open **Expenses** → add a new expense → edit it → filter by month/category → delete it | List and total update immediately and persist in MySQL |
| **Budgets** | Open **Budgets** → enter a monthly limit for a category and click **Save** → refresh the page (`F5`) | Saved limit persists with accurate usage status (warning at 80%, exceeded above 100%) |
| **Dashboard & Reports** | Open **Dashboard** and **Reports** | Total spending, total budget, bar chart, and category shares display accurately |
| **Admin Panel** | Log in as Admin (`admin@spendwise.local`) and open `admin.html` | Add a default category, rename a category, and deactivate/activate a user account |
| **Deactivated Account Block** | Attempt to log in with a deactivated user account | Login is blocked (`401`) with a message stating the account has been deactivated |

> **Default Admin Account:**
> * **Email:** `admin@spendwise.local`
> * **Password:** `Admin12345` *(change before final submission via `spendwise.admin.password`)*

---

## Troubleshooting

* **Backend connection or CORS errors:** Make sure the backend is running on port `8080` and the frontend is served from `http://localhost:5500` (do not open HTML files directly via `file://`). CORS for ports `3000`, `5173`, and `5500` is enabled in `WebConfig`.
* **Changes are not saved to MySQL:** Confirm that `USE_MOCK` is set to `false` in `js/config.js` and that the backend was started with the `mysql` profile (running without a profile starts the temporary in-memory `H2` database).
* **MySQL `#1451` error when manually deleting a user in phpMyAdmin:** Due to foreign key constraints, delete the user's linked rows in `expenses`, `budgets`, and `reminders` first, then delete the user from `users`.
* **Frontend updates not showing after `git pull`:** Press **`Ctrl + F5`** in the browser to perform a hard refresh and clear cached scripts.

---

## Notes

* Parts of the backend code were developed with the assistance of AI tools (Claude), as documented in `SpendWise-backend-/spendwise/README.md`, and should be acknowledged in the final course report per **CS3809** requirements.