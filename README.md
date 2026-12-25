# Personal-Expense-Tracker-SpendWise-
A personal expense tracking system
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

* **Backend connection or CORS errors:** Make sure the backend is running on port `8080` and the frontend is served from `http://localhost:5500` (do not open HTML files directly via `file://`). CORS for ports `3000`, `5173`, and `5500` is enabled in `WebConfig`.
* **Changes are not saved to MySQL:** Confirm that `USE_MOCK` is set to `false` in `js/config.js` and that the backend was started with the `mysql` profile (running without a profile starts the temporary in-memory `H2` database).
* **MySQL `#1451` error when manually deleting a user in phpMyAdmin:** Due to foreign key constraints, delete the user's linked rows in `expenses`, `budgets`, and `reminders` first, then delete the user from `users`.

---

## Notes

* Parts of the backend code were developed with the assistance of AI tools (Claude), as documented in `SpendWise-backend-/spendwise/README.md`, and should be acknowledged in the final course report per **CS3809** requirements.