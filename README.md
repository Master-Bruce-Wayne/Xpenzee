<div align="center">

# 💸 Xpenzee

**A full-stack MERN personal expense tracker with budgets, visual analytics, and optional server-side Google Gemini AI.**

[![CI](https://github.com/Master-Bruce-Wayne/Xpenzee/actions/workflows/ci.yml/badge.svg)](https://github.com/Master-Bruce-Wayne/Xpenzee/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)
[![GitHub Issues](https://img.shields.io/github/issues/Master-Bruce-Wayne/Xpenzee)](https://github.com/Master-Bruce-Wayne/Xpenzee/issues)
[![GitHub Stars](https://img.shields.io/github/stars/Master-Bruce-Wayne/Xpenzee?style=social)](https://github.com/Master-Bruce-Wayne/Xpenzee/stargazers)

![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-764ABC?logo=redux&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Gemini_AI-optional-4285F4?logo=googlegemini&logoColor=white)

</div>

---

## Overview

**Xpenzee** helps you track daily spending, set monthly category budgets, visualize where your money goes, and optionally parse natural-language entries (like *"spent 350 on lunch with friends yesterday"*) using **Google Gemini AI**.

Built with security and contributor friendliness in mind:
- **No Firebase lock-in** — runs on standard **MongoDB + Express + React + Node.js**.
- **Gemini is optional.** Every user supplies their own key from the account menu. The app has no shared key.
- **Keys are temporary.** Only explicit AI actions send the key to the API. Reload, sign out or disconnect to clear it.

---

## Architecture

```mermaid
flowchart LR
    U["Browser (React 19 + Vite)"] -->|"/api/* (HTTP-only JWT cookie)"| API["Express API Server"]
    API -->|"Mongoose ODM"| DB[("MongoDB")]
    API -->|"User-supplied key for this request"| AI["Google Gemini API"]
```

---

## Features

- **Authentication:** Signup, login, and logout using `bcryptjs` password hashing and HTTP-only JWT cookies.
- **Categories & Monthly Budgets:** Create, rename/update, and delete categories with case-insensitive duplicate protection and live **current-month spend aggregation** in MongoDB.
- **Expense Management:** Add, edit, search, filter, and delete expenses formatted in INR (`₹`) with UTC-safe date handling.
- **Monthly Dashboard:** Compare spending with the previous month and recurring category budgets. Review daily or weekly trends and open filtered expense history from the category breakdown.
- **Responsive interface:** Light and dark themes, compact mobile navigation, and accessible edit and delete dialogs.
- **Optional Gemini AI (Server-Side):**
  - **AI Autofill** — converts plain-English sentences into structured expense fields and suggests/creates new categories.
  - **Monthly Spending Insights** — choose a month with expenses and select **Generate insights**. Google receives the selected month, its spending by category and the comparison totals. Individual descriptions are excluded. Autofill sends the entered text and category names. Google API usage may incur charges.
- **Hardened Backend:** `helmet` security headers, strict CORS allowlist, rate limiting on auth & AI routes, ObjectId validation, and per-user query isolation (`req.user._id`).

---

## Project Structure

```text
Xpenzee/
├── .github/
│   ├── ISSUE_TEMPLATE/     # Bug report & feature request forms
│   ├── workflows/ci.yml    # Automated lint, build & API smoke check
│   ├── dependabot.yml      # Weekly dependency update PRs
│   └── PULL_REQUEST_TEMPLATE.md
├── frontend/               # React 19 + Vite + Redux Toolkit + Tailwind CSS
│   ├── src/
│   │   ├── api/            # Axios client (withCredentials)
│   │   ├── components/     # Navigation, forms, expense table, charts
│   │   ├── hooks/          # Shared ledger operations
│   │   ├── pages/          # Dashboard, Categories, AddNew, Expenses, Login, Signup
│   │   └── redux/          # User and ledger slices
│   ├── .env.example
│   └── vite.config.js      # Dev proxy to http://127.0.0.1:5000
├── server/                 # Node.js + Express + MongoDB (Mongoose)
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── controllers/    # Auth, categories, expenses, AI
│   │   ├── middleware/     # JWT auth, rate limiter, error handler
│   │   ├── models/         # User, Category, Expense schemas
│   │   ├── routes/         # REST API route definitions
│   │   └── services/       # Server-only Gemini AI wrapper
│   └── .env.example
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── SECURITY.md
└── package.json            # Convenience root scripts
```

---

## Local setup

Use **Node.js 20.19.0 or newer**, npm and Git. For persistent accounts, choose a MongoDB instance in step 2. Gemini is optional.

### 1. Clone and install

```bash
git clone https://github.com/Master-Bruce-Wayne/Xpenzee.git
cd Xpenzee
npm --prefix server ci
npm --prefix frontend ci
```

Run the remaining commands from the repository root. The two installs use the committed lockfiles. You can also run `npm run install:all` to install both sets of dependencies with `npm install`.

**Just exploring?** Run `npm run dev:frontend` and open [the demo](http://localhost:5173/demo/). If Vite prints another address, append `/demo/` to it. The demo stores sample records in the current browser tab and works without MongoDB or an API key. Use **Reset demo** in the account menu to restore the samples. Demo entries stay separate from signed-in accounts.

### 2. Choose a database

- **Installed MongoDB** — Start the MongoDB service on your computer. The example configuration uses `mongodb://127.0.0.1:27017/xpenzee`. If your instance requires authentication, use its authenticated connection string.
- **Docker** — For local development, run the command below once. It binds MongoDB to the loopback interface and stores records in a named volume. Use `docker start xpenzee-mongo` to restart the container later.
- **MongoDB Atlas** — Create a database user with read/write access to `xpenzee`, allow your current IP and copy the driver connection string. Set the database name to `xpenzee` before the query string and supply the database user's credentials in your private configuration. Encode reserved characters in the username and password.

```bash
docker run -d --name xpenzee-mongo -p 127.0.0.1:27017:27017 -v xpenzee-data:/data/db mongo:7
```

### 3. Configure the API

For a new checkout, run this command in PowerShell, Bash or macOS Terminal. It creates `server/.env` from [the example](server/.env.example), generates a random JWT signing secret without printing it and refuses to overwrite an existing file.

```bash
node -e "const fs=require('node:fs'); const key=require('node:crypto').randomBytes(64).toString('hex'); const template=fs.readFileSync('server/.env.example','utf8'); fs.writeFileSync('server/.env',template.replace(/^JWT_SECRET=.*$/m,'JWT_SECRET='+key),{flag:'wx',mode:0o600})"
```

If you already have a working `server/.env`, keep it. Check these settings before starting the app.

| Setting | Purpose |
| --- | --- |
| `MONGO_URI` | Connection string from step 2. Change it for Atlas or a custom local database. |
| `JWT_SECRET` | Private, random signing secret. Keep it stable across restarts. Replacing it invalidates existing sessions. |
| `PORT` | API port. The Vite proxy expects `5000`. |
| `HOST` | Set to `127.0.0.1` to restrict the API to this computer. |
| `CLIENT_URL` | Comma-separated frontend origins. The example allows both `http://127.0.0.1:5174` and `http://localhost:5173`. |
| `NODE_ENV` | Use `development` for local HTTP. |
| `GEMINI_MODEL` | Optional model name. Each account supplies its own API key in the app. |

The frontend uses `/api` by default. Vite proxies requests to `http://127.0.0.1:5000`. If you use a different API address, set `VITE_API_URL` in `frontend/.env` to the full API base including `/api`. Keep the frontend and API on the same hostname for local cookie sessions. Never put credentials in a `VITE_*` variable.

<details>
<summary>Existing private local MongoDB installations</summary>

Leave `LOCAL_MONGO_DIR` unset for the standard setup above. If you already have a provisioned private instance, set `LOCAL_MONGO_DIR` in `server/.env` to its folder outside the repository. That folder must contain `data/WiredTiger` and a private `server.env` with an authenticated loopback `MONGO_URI` including the port, plus `JWT_SECRET`. Remove duplicate values from `server/.env` because existing environment variables take precedence. Set `MONGOD_BIN` to the executable path if `mongod` is outside your PATH.

The API reuses the running instance or starts it with authentication and writes `mongod.log` in that folder. The database process runs independently of Vite. This option does not create a database user or initialize an empty data directory.

</details>

### 4. Start the full app

```bash
npm run dev
```

Open [Xpenzee](http://127.0.0.1:5174/) and [check the API](http://127.0.0.1:5174/api/health). A connected installation returns the following response.

```json
{ "status": "ok", "database": "connected", "aiMode": "user-key" }
```

1. [Create an account](http://127.0.0.1:5174/signup) and set a monthly budget under **Categories**.
2. Choose **Add expense**, enter an amount and save it.
3. Check **Dashboard** and **Expenses**. Refresh or sign out and back in to verify persistence.

Use Ctrl+C to stop the frontend and API. Run `npm run dev` again to restart them. For separate terminals, use `npm run dev:server` and `npm run dev:frontend` instead. The standalone frontend defaults to [localhost:5173](http://localhost:5173/).

### 5. Optional Gemini features

1. Create your own key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Sign in and choose **Add Gemini key** in the account menu. Select **Use key in this tab**.
3. On a dashboard month with expenses, select **Generate insights**. Alternatively, use **Autofill** when adding an expense and review the fields before saving.
4. Select **Manage Gemini key → Disconnect** to clear the key. Reloading or signing out also clears it.

Xpenzee keeps the key in tab memory and sends it through the API only for an explicit AI action. It does not save the key to MongoDB or browser storage. Manual entry, budgets and charts work without it.

### Verify your changes

```bash
npm run lint
npm run build
npm test
```

From the repository root, `npm test` discovers `*.test.js` files in `frontend/tests/` and `server/tests/`. The suites cover INR totals, calendar grouping, category normalization and key isolation. They simulate Gemini responses and run without MongoDB, a running API or a Gemini key.

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| Setup reports `EEXIST` | A local `server/.env` already exists. Review it instead of replacing its secrets. |
| MongoDB connection refused | Start your service or container. Check the host, port, credentials and Atlas IP rules as applicable. |
| Port 5174 is busy | Stop the previous frontend process or run the two services separately. |
| Sign-in or API requests fail | Check the health endpoint, exact `CLIENT_URL` origin and proxy port. Restart the API after editing its environment. |
| Dashboard shows sample entries | Leave `/demo/` and sign in at the app root. |
| Insights are unavailable | Choose a month with expenses, enter your own key again after a reload and check model access and quota. |

---

## Root Scripts

| Command | Description |
| :--- | :--- |
| `npm run install:all` | Install dependencies in both `server/` and `frontend/` |
| `npm run dev` | Run both services with the UI at http://127.0.0.1:5174 |
| `npm run dev:server` | Start Express API with `node --watch` |
| `npm run dev:frontend` | Start Vite dev server on port `5173` |
| `npm run lint` | Run ESLint on `frontend/` |
| `npm test` | Run the frontend and server tests |
| `npm run build` | Build production bundle in `frontend/dist/` |
| `npm start` | Start the Express API only, using the configured environment |

---

## API Reference

| Group | Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- | :--- |
| Health | `GET` | `/api/health` | Public | Database connection and AI key mode |
| Auth | `POST` | `/api/auth/signup` | Public | Register user & set session cookie |
| Auth | `POST` | `/api/auth/login` | Public | Sign in & set session cookie |
| Auth | `POST` | `/api/auth/logout` | Public | Clear session cookie |
| Auth | `GET` | `/api/auth/me` | Required | Get authenticated user |
| Categories | `GET` | `/api/categories` | Required | List categories with current-month spend |
| Categories | `POST` | `/api/categories` | Required | Create category |
| Categories | `PUT` | `/api/categories/:id` | Required | Update name / monthly budget |
| Categories | `DELETE` | `/api/categories/:id` | Required | Delete category |
| Expenses | `GET` | `/api/expenses` | Required | List expenses (newest first) |
| Expenses | `POST` | `/api/expenses` | Required | Create expense |
| Expenses | `PUT` | `/api/expenses/:id` | Required | Update expense |
| Expenses | `DELETE` | `/api/expenses/:id` | Required | Delete expense |
| AI | `GET` | `/api/ai/status` | Required | Check the personal key requirement |
| AI | `POST` | `/api/ai/parse-expense` | Required | Parse natural language into expense fields |
| AI | `POST` | `/api/ai/monthly-summary` | Required | Generate monthly spending insights |

---

## Security & Keys

- **Never commit `.env` files or API keys.** Both `.env` and `**/.env` are ignored in `.gitignore`.
- AI POST requests require the user's `X-Gemini-API-Key` header. Keep it out of request logs, URLs, storage and environment files. Use HTTPS outside loopback.
- Found a security issue? Please follow [SECURITY.md](./SECURITY.md) instead of opening a public issue.

---

## Roadmap / Good First Issues

- [ ] CSV export for filtered expense history
- [ ] API integration tests

---

## Contributing

Contributions are always welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for setup details, coding guidelines, and the PR workflow, and please follow our [Code of Conduct](./CODE_OF_CONDUCT.md).

1. Fork the repository
2. Create a branch (`git checkout -b feat/your-feature`)
3. Verify `npm run lint`, `npm test` and `npm run build` pass
4. Open a Pull Request against `main`

---

## License

This project is licensed under the **MIT License** — see [LICENSE](./LICENSE) for details.

<div align="center">

If you find **Xpenzee** useful, consider giving it a ⭐ on GitHub!

</div>
