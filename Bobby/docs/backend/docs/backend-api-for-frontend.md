# FunBankApp Backend API Reference for Frontend Integration

## 1. Authentication & Security

- **JWT Authentication:**
  - Login returns a JWT token. All subsequent API requests (except login/register) require the `Authorization: Bearer <token>` header.
  - Logout is stateless: the frontend should simply discard the JWT token.
  - Endpoints `/api/users/login` and `/api/users/register` are public; all others require authentication.
  - CORS is enabled for `http://localhost:3000`, `http://localhost:5173`, etc.

---

## 2. User Endpoints (`/api/users`)

- **POST `/register`**  
  Register a new user.  
  **Body:** `{ username, email, password }`

- **POST `/login`**  
  Login and receive JWT token.  
  **Body:** `{ username, password }`  
  **Response:** JWT token (string)

- **GET `/profile`**  
  Get current user's profile.  
  **Response:** `{ id, username, email }`

- **PUT `/profile`**  
  Update user's email.  
  **Body:** `{ email }`

- **PUT `/password`**  
  Change password.  
  **Body:** `{ currentPassword, newPassword }`

- **POST `/logout`**  
  (No-op for backend; frontend should discard token.)

---

## 3. Account Endpoints (`/api/accounts`)

- **POST `/`**  
  Create a new account.  
  **Body:** `Account` object (see Data Models)

- **GET `/`**  
  Get all accounts for the logged-in user.  
  **Response:** `Account[]`

- **POST `/deposit`**  
  Deposit funds.  
  **Body:** `{ accountId, amount, description? }`

- **POST `/withdraw`**  
  Withdraw funds.  
  **Body:** `{ accountId, amount, description? }`

- **POST `/transfer`**  
  Transfer funds between accounts.  
  **Body:** `{ fromAccountId, toAccountId, amount, description? }`

---

## 4. Transaction Endpoints (`/api/transactions`)

- **GET `/`**  
  Get all transactions for the user.  
  **Response:** `Transaction[]`

- **POST `/`**  
  Create a new transaction.  
  **Body:** `Transaction` object

- **GET `/{id}`**  
  Get transaction by ID.

- **PUT `/{id}`**  
  Update transaction.

- **DELETE `/{id}`**  
  Delete transaction.

- **POST `/import`**  
  Import multiple transactions.  
  **Body:** `Transaction[]`

- **GET `/categories?days=30`**  
  Get spending by category for the last N days.  
  **Response:** `{ [category: string]: amount }`

---

## 5. Budget Endpoints (`/api/budgets`)

- **POST `/`**  
  Create a new budget.  
  **Body:** `Budget` object

- **GET `/`**  
  Get all budgets for the user.  
  **Response:** `Budget[]`

- **GET `/{id}`**  
  Get budget by ID.

- **PUT `/{id}`**  
  Update budget.

- **DELETE `/{id}`**  
  Delete budget.

- **GET `/summary`**  
  Get summary of all budgets.  
  **Response:** `{ totalBudgeted, budgets: Budget[] }`

---

## 6. Goal Endpoints (`/api/goals`)

- **POST `/`**  
  Create a new goal.  
  **Body:** `Goal` object

- **GET `/`**  
  Get all goals for the user.  
  **Response:** `Goal[]`

- **GET `/{id}`**  
  Get goal by ID.

- **PUT `/{id}`**  
  Update goal.

- **DELETE `/{id}`**  
  Delete goal.

- **GET `/progress`**  
  Get progress summary for all goals.  
  **Response:** `{ goals: Goal[], totalTarget, totalCurrent, overallProgress }`

---

## 7. Dashboard Endpoints (`/api/dashboard`)

- **GET `/`**  
  Get comprehensive dashboard data (accounts, transactions, budgets, spending by category, etc.).
  **Response:**
  ```json
  {
    "totalBalance": number,
    "accounts": Account[],
    "recentTransactions": Transaction[],
    "budgets": Budget[],
    "totalBudgeted": number,
    "spendingByCategory": { "category": number }
  }
  ```

- **GET `/accounts`**  
  Get account summary (accounts and total balance).

- **GET `/transactions?limit=10`**  
  Get recent transactions (limit optional).

- **GET `/spending?days=30`**  
  Get spending analysis by category for the last N days.

---

## 8. Analytics Endpoints (`/api/analytics`)

- **GET `/spending?days=30`**  
  Get spending analytics (total spent, by category, average daily, etc.).

- **GET `/income?days=30`**  
  Get income analytics (currently returns zeroes; placeholder).

- **GET `/net-worth`**  
  Get net worth analytics (total assets, liabilities, net worth, account count).

- **GET `/cash-flow?days=30`**  
  Get cash flow analytics (currently returns zeroes; placeholder).

- **GET `/investment-performance`**  
  Get investment performance analytics (currently returns zeroes; placeholder).

---

## 9. AI Chat Endpoints (`/api/ai`)

- **POST `/chat`**  
  Send a message to the AI for financial advice.  
  **Body:** `{ message: string }`  
  **Response:** `{ response: string, timestamp: number }`

- **GET `/recommendations`**  
  Get personalized financial recommendations from AI.  
  **Response:** `{ [topic: string]: string }`

- **GET `/spending-patterns`**  
  Get AI analysis of spending patterns.  
  **Response:** `{ total_spent, top_categories, trend, savings_potential }`

- **GET `/anomaly-detection`**  
  Get AI analysis for unusual spending patterns.  
  **Response:** `{ detected: boolean, message: string, last_check: number }`

---

## 10. Data Models

### User
```json
{
  "id": int,
  "username": string,
  "email": string,
  "password": string // (never sent to frontend)
}
```

### Account
```json
{
  "id": int,
  "userId": int,
  "accountNumber": string,
  "balance": number,
  "accountType": string,
  "createdAt": string // ISO timestamp
}
```

### Transaction
```json
{
  "id": int,
  "accountId": int,
  "type": "deposit" | "withdraw" | "transfer",
  "amount": number,
  "description": string,
  "createdAt": string // ISO timestamp
}
```

### Budget
```json
{
  "id": int,
  "userId": int,
  "name": string,
  "category": string,
  "amount": number,
  "period": string, // "monthly" | "yearly"
  "startDate": string,
  "endDate": string,
  "createdAt": string,
  "updatedAt": string
}
```

### Goal
```json
{
  "id": int,
  "userId": int,
  "name": string,
  "targetAmount": number,
  "currentAmount": number,
  "deadline": string,
  "type": string, // "short-term" | "long-term"
  "status": string, // "active" | "completed" | "cancelled"
  "createdAt": string,
  "updatedAt": string
}
```

---

## 11. General Notes

- All endpoints (except login/register) require a valid JWT in the `Authorization` header.
- All data is scoped to the authenticated user.
- Most endpoints return 403 if the user tries to access or modify resources they do not own.
- Timestamps are in ISO format (string).
- For error handling, check for HTTP 400/401/403/404/500 responses and display appropriate messages.

---

## 12. Additional Info

- Some analytics and AI endpoints are placeholders and may return static or zero data until further backend implementation.
- If you need a full OpenAPI/Swagger spec, see backend Swagger UI or ask for the YAML/JSON. 