# FinBud — Personal Finance Web App

The React front end of **FinBud**, a full-stack personal-finance app for tracking accounts, transactions, budgets, goals, debts and investments, with dashboards and charts.

**Live demo:** [finbudddie.netlify.app](https://finbudddie.netlify.app) (sign in with any email and password)

**Back end:** [FunBankApp](https://github.com/jarom-bradshaw/FunBankApp) (Java / Spring Boot REST API)

> The back end isn't hosted right now, so the live demo runs in demo mode on sample data in your browser. Nothing is sent to a server.

## Features

- **Dashboard:** net worth, account cards, recent activity, and spending and net-worth charts
- **Accounts and transactions:** add accounts, record deposits, withdrawals and transfers, and filter and edit transaction history
- **Budgets and goals:** category budgets and savings goals with progress tracking
- **Debt management:** debts, payments and payoff plans
- **Investments and analytics:** portfolio views and spending breakdowns
- **Financial assistant chat:** chat interface with Markdown-formatted replies
- **Profile and notifications:** account settings and in-app notifications
- **Responsive layout:** desktop sidebar and mobile navigation, plus an accessibility settings page
- **Demo mode:** a built-in mock API serves every screen with sample data. Deployed builds with no back end configured start in demo mode; locally, the app offers it when the back end is unreachable

## Tech stack

| Area | Technology |
|---|---|
| UI | React 19, Vite 7 |
| State | Redux Toolkit (slices for auth, accounts, budgets, goals and transactions), redux-persist, React Context for auth and API fallback |
| Routing | React Router 7, with protected and public routes |
| Styling | Tailwind CSS 4 |
| Charts | Recharts |
| Testing | Vitest, React Testing Library, user-event, jsdom; GitHub Actions runs the tests on every push and PR |
| Linting | ESLint (React Hooks rules) |

## Architecture

```
Bobby/src/
  components/        Page and UI components (Dashboard, Budget, Goals, Debts, Chat, ...)
    charts/          Recharts visualizations (net worth, spending)
    __tests__/       Component tests
  store/             Redux Toolkit slices with async thunks for API calls
  context/           AuthContext (login state, JWT), ApiFallbackContext (mock-API prompt)
  utils/
    api.js           REST client for the back end, grouped by resource
    mockApi.js       In-memory mock of the same API, used in demo mode
    validation.js    Form validation helpers
    errorHandler.js  User-friendly error messages
```

**Data flow:** components dispatch Redux thunks → thunks call `utils/api.js` → the API client sends the JWT in an `Authorization: Bearer` header. If requests fail because the server can't be reached, `ApiFallbackContext` asks once whether to continue with mock data, and the answer applies to every request in the tab. Set `VITE_API_BASE_URL` at build time to point a deployed build at a hosted back end.

## Getting started

**Requirements:** Node.js 20+ and npm.

Dependencies are split between the repository root and `Bobby/`, so install both:

```powershell
npm install
cd Bobby
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

### Connecting to the back end

Start [FunBankApp](https://github.com/jarom-bradshaw/FunBankApp) first. It listens on `http://localhost:8080` and already allows requests from `localhost:5173`. The API address is set in `Bobby/src/utils/api.js` (`API_BASE_URL`).

Without the back end running, the app offers to switch to the mock API when the first request fails.

### Scripts (run in `Bobby/`)

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the tests with Vitest |
| `npm run test:coverage` | Run the tests with a coverage report |
| `npm run lint` | Run ESLint |

## Project docs

- [`Bobby/docs/requirements.md`](Bobby/docs/requirements.md): requirements
- [`Bobby/docs/goals.md`](Bobby/docs/goals.md): MVP scope and stretch goals
- [`Bobby/docs/epis/stories/features/`](Bobby/docs/epis/stories/features): user stories
- [`Bobby/docs/project-structure.md`](Bobby/docs/project-structure.md): project layout

## Roadmap

- Connect the chat to an LLM through the back end
- Bank-account linking (e.g. Plaid)
- End-to-end tests

## License

MIT. See [LICENSE](LICENSE).
