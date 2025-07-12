# Issue 1.3: Fix Frontend API Integration with Backend

## Problem
Most of the APIs on the frontend are not working because:
1. Frontend API endpoints don't match the actual backend API structure
2. Missing proper error handling for API failures
3. Authentication flow needs to be updated to match backend expectations
4. API response formats may not match what frontend expects

## Backend API Analysis
From the backend API docs at http://localhost:8080/v3/api-docs, the actual endpoints are:

### Authentication
- POST `/api/auth/register` - User registration
- POST `/api/auth/login` - User login  
- GET `/api/auth/validate` - Validate JWT token

### Users
- GET `/api/users/profile` - Get user profile
- PUT `/api/users/profile` - Update user profile
- PATCH `/api/users/profile` - Partially update profile
- GET `/api/users/{username}` - Get user by username
- DELETE `/api/users/account` - Delete user account

### Accounts
- GET `/api/accounts` - Get user accounts
- POST `/api/accounts` - Create account
- PUT `/api/accounts/{accountId}` - Update account
- DELETE `/api/accounts/{accountId}` - Delete account
- POST `/api/accounts/deposit` - Deposit funds
- POST `/api/accounts/withdraw` - Withdraw funds
- POST `/api/accounts/transfer` - Transfer funds

### Transactions
- GET `/api/transactions` - Get transactions
- POST `/api/transactions` - Create transaction
- PUT `/api/transactions/{transactionId}` - Update transaction
- DELETE `/api/transactions/{transactionId}` - Delete transaction
- POST `/api/transactions/deposit` - Create deposit transaction
- POST `/api/transactions/withdraw` - Create withdrawal transaction
- POST `/api/transactions/transfer` - Create transfer transaction

### Budgets
- GET `/api/budgets` - Get budgets
- POST `/api/budgets` - Create budget
- PUT `/api/budgets/{id}` - Update budget
- DELETE `/api/budgets/{id}` - Delete budget

### Goals
- GET `/api/goals` - Get goals
- POST `/api/goals` - Create goal
- PUT `/api/goals/{id}` - Update goal
- DELETE `/api/goals/{id}` - Delete goal

### Analytics
- GET `/api/analytics/transactions` - Transaction analytics
- GET `/api/analytics/summary` - Summary analytics
- GET `/api/analytics/spending` - Spending analytics
- GET `/api/analytics/accounts` - Account analytics

## Task List
- [ ] Update `Bobby/src/utils/api.js` to match actual backend endpoints
  - [ ] Fix authentication endpoints (`/api/auth/register`, `/api/auth/login`, `/api/auth/validate`)
  - [ ] Update user endpoints to match backend structure
  - [ ] Fix account endpoints and add missing operations (deposit, withdraw, transfer)
  - [ ] Update transaction endpoints and add specific transaction types
  - [ ] Add budget endpoints
  - [ ] Add goal endpoints
  - [ ] Add analytics endpoints
- [ ] Test authentication flow end-to-end
  - [ ] Test registration
  - [ ] Test login
  - [ ] Test token validation
  - [ ] Test logout
- [ ] Test account management
  - [ ] Test account CRUD operations
  - [ ] Test deposit/withdraw/transfer operations
- [ ] Test transaction management
  - [ ] Test transaction CRUD operations
  - [ ] Test transaction type-specific endpoints
- [ ] Test budget and goal management
- [ ] Test analytics endpoints
- [ ] Update error handling for backend-specific errors
- [ ] Verify all components work with real API data

## Updates
- Backend is running on http://localhost:8080
- API documentation available at http://localhost:8080/v3/api-docs
- Frontend currently has incorrect endpoint mappings
- Need to update API base URL and endpoint paths 