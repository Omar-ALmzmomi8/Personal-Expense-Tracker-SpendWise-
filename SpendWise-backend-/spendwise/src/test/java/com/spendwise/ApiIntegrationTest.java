package com.spendwise;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration tests through the real HTTP layer, security and H2 database.
 * They follow the proposal scenario: register, budget, add expenses, warning, invalid input, report, admin.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:test-${random.uuid};DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=create-drop"})
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_EACH_TEST_METHOD)
class ApiIntegrationTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private final LocalDate today = LocalDate.now(ZoneId.of("Asia/Riyadh"));
    private final String month = YearMonth.from(today).toString();
    private final RequestPostProcessor faisal = httpBasic("faisal@uni.edu", "Faisal2026");
    private final RequestPostProcessor admin = httpBasic("admin@spendwise.local", "Admin12345");
    private long foodId;

    @BeforeEach
    void setUp() throws Exception {
        register("Faisal", "faisal@uni.edu", "Faisal2026");
        foodId = categoryId(faisal, "Food");
    }

    @Test
    void registerRejectsDuplicateEmailAndWeakPassword() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"X\",\"email\":\"FAISAL@uni.edu\",\"password\":\"Abcdef123\"}"))
           .andExpect(status().isConflict());
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"X\",\"email\":\"new@uni.edu\",\"password\":\"short\"}"))
           .andExpect(status().isBadRequest())
           .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    @Test
    void wrongPasswordGives401() throws Exception {
        mvc.perform(get("/api/expenses").with(httpBasic("faisal@uni.edu", "wrong")))
           .andExpect(status().isUnauthorized())
           .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void budgetWarningAt80AndExceededAbove100() throws Exception {
        createBudget(foodId, "600");

        addExpense(foodId, "500").andExpect(status().isCreated())
           .andExpect(jsonPath("$.budgetStatus.level").value("WARNING"))
           .andExpect(jsonPath("$.budgetStatus.percentUsed").value(83));

        addExpense(foodId, "120").andExpect(status().isCreated())
           .andExpect(jsonPath("$.budgetStatus.level").value("EXCEEDED"))
           .andExpect(jsonPath("$.budgetStatus.remaining").value(-20.0));
    }

    @Test
    void invalidExpenseIsRejectedWithClearMessages() throws Exception {
        String body = "{\"amount\":-5,\"categoryId\":null,\"expenseDate\":\"" + today.plusDays(1) + "\"}";
        mvc.perform(post("/api/expenses").with(faisal).contentType(MediaType.APPLICATION_JSON).content(body))
           .andExpect(status().isBadRequest())
           .andExpect(jsonPath("$.fieldErrors.amount").value("Amount must be greater than zero"))
           .andExpect(jsonPath("$.fieldErrors.categoryId").value("Category is required"))
           .andExpect(jsonPath("$.fieldErrors.expenseDate").value("Date cannot be in the future"));
    }

    @Test
    void userCannotTouchAnotherUsersExpense() throws Exception {
        long id = idOf(addExpense(foodId, "28").andReturn().getResponse().getContentAsString(), "/expense/id");
        register("Sara", "sara@uni.edu", "Sara20261");
        var sara = httpBasic("sara@uni.edu", "Sara20261");

        mvc.perform(delete("/api/expenses/" + id).with(sara)).andExpect(status().isForbidden());
        mvc.perform(get("/api/expenses").with(sara).param("month", month))
           .andExpect(jsonPath("$.length()").value(0));
        mvc.perform(delete("/api/expenses/999999").with(faisal)).andExpect(status().isNotFound());
    }

    @Test
    void editAndDeleteUpdateTheReport() throws Exception {
        createBudget(foodId, "600");
        long id = idOf(addExpense(foodId, "28").andReturn().getResponse().getContentAsString(), "/expense/id");
        addExpense(foodId, "28");   // duplicate entry

        String edit = "{\"amount\":30,\"categoryId\":" + foodId + ",\"expenseDate\":\"" + today + "\",\"note\":\"lunch\"}";
        mvc.perform(put("/api/expenses/" + id).with(faisal).contentType(MediaType.APPLICATION_JSON).content(edit))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$.expense.amount").value(30))
           .andExpect(jsonPath("$.budgetStatus.spent").value(58.0));

        mvc.perform(delete("/api/expenses/" + id).with(faisal)).andExpect(status().isNoContent());

        mvc.perform(get("/api/reports/monthly").with(faisal).param("month", month))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$.totalSpent").value(28.0))
           .andExpect(jsonPath("$.totalBudget").value(600.0))
           .andExpect(jsonPath("$.categories[0].categoryName").value("Food"));
    }

    @Test
    void badMonthParameterGives400() throws Exception {
        mvc.perform(get("/api/expenses").with(faisal).param("month", "2026-13"))
           .andExpect(status().isBadRequest())
           .andExpect(jsonPath("$.fieldErrors.month").exists());
    }

    @Test
    void duplicateBudgetGives409() throws Exception {
        createBudget(foodId, "600");
        mvc.perform(post("/api/budgets").with(faisal).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"categoryId\":" + foodId + ",\"month\":\"" + month + "\",\"limitAmount\":700}"))
           .andExpect(status().isConflict());
    }

    @Test
    void adminManagesCategoriesAndAccounts_userGets403() throws Exception {
        mvc.perform(post("/api/admin/categories").with(faisal).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Education\"}"))
           .andExpect(status().isForbidden());

        mvc.perform(post("/api/admin/categories").with(admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Education\"}"))
           .andExpect(status().isCreated())
           .andExpect(jsonPath("$.isDefault").value(true));

        long faisalId = idOf(mvc.perform(get("/api/auth/me").with(faisal)).andReturn()
                .getResponse().getContentAsString(), "/id");
        mvc.perform(patch("/api/admin/users/" + faisalId + "/deactivate").with(admin))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$.active").value(false));

        mvc.perform(get("/api/expenses").with(faisal))
           .andExpect(status().isUnauthorized())
           .andExpect(jsonPath("$.message").value("This account has been deactivated. Contact the administrator."));
    }

    @Test
    void eveningReminderIsCreatedOncePerDay() throws Exception {
        mvc.perform(post("/api/admin/reminders/run").with(admin)).andExpect(status().isOk());
        mvc.perform(post("/api/admin/reminders/run").with(admin))
           .andExpect(jsonPath("$.remindersCreated").value(0));
        mvc.perform(get("/api/reminders").with(faisal))
           .andExpect(jsonPath("$.length()").value(1));
    }

    // ---------- helpers ----------

    private void register(String name, String email, String password) throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"" + name + "\",\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
           .andExpect(status().isCreated());
    }

    private long categoryId(RequestPostProcessor user, String name) throws Exception {
        JsonNode list = json.readTree(mvc.perform(get("/api/categories").with(user))
                .andReturn().getResponse().getContentAsString());
        for (JsonNode c : list) if (c.get("name").asText().equals(name)) return c.get("id").asLong();
        throw new IllegalStateException("No category " + name);
    }

    private void createBudget(long categoryId, String limit) throws Exception {
        mvc.perform(post("/api/budgets").with(faisal).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"categoryId\":" + categoryId + ",\"month\":\"" + month + "\",\"limitAmount\":" + limit + "}"))
           .andExpect(status().isCreated());
    }

    private org.springframework.test.web.servlet.ResultActions addExpense(long categoryId, String amount) throws Exception {
        return mvc.perform(post("/api/expenses").with(faisal).contentType(MediaType.APPLICATION_JSON)
                .content("{\"amount\":" + amount + ",\"categoryId\":" + categoryId + ",\"expenseDate\":\"" + today + "\"}"));
    }

    private long idOf(String body, String pointer) throws Exception {
        return json.readTree(body).at(pointer).asLong();
    }
}
