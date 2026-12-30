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
- **AI is 100% optional** — leave `GEMINI_API_KEY` blank to run everything cleanly without an AI key.
- **Keys stay server-side** — Gemini calls are proxied through `/api/ai/*` and never shipped to the browser.

---

## Architecture

```mermaid
flowchart LR
    U["Browser (React 19 + Vite)"] -->|"/api/* (HTTP-only JWT cookie)"| API["Express API Server"]
    API -->|"Mongoose ODM"| DB[("MongoDB")]
    API -->|"Optional server-side key"| AI["Google Gemini API"]
```

---

## Features

- **Authentication:** Signup, login, and logout using `bcryptjs` password hashing and HTTP-only JWT cookies.
- **Categories & Monthly Budgets:** Create, rename/update, and delete categories with case-insensitive duplicate protection and live **current-month spend aggregation** in MongoDB.
- **Expense Management:** Add, browse, and delete expenses formatted in INR (`₹`) with UTC-safe date handling.
- **Visual Dashboard:** Interactive category distribution Pie Chart and spending trend Line Chart powered by Recharts.
- **Optional Gemini AI (Server-Side):**
  - **AI Autofill** — converts plain-English sentences into structured expense fields and suggests/creates new categories.
  - **Monthly Spending Insights** — concise month-over-month advisor summary computed from MongoDB transactions and cached per session.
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
│   │   ├── components/     # Sidebar, ExpenseTable, PieChart, LineChart
│   │   ├── hooks/          # Data fetching & chart aggregation hooks
│   │   ├── pages/          # Dashboard, Categories, AddNew, Expenses, Login, Signup
│   │   └── redux/          # user, categories & expenses slices
│   ├── .env.example
│   └── vite.config.js      # Dev proxy: /api -> http://localhost:5000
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

## Quick Setup Guide

### Prerequisites
- **Git**
- **Node.js 18+** (Node 20+ recommended)
- **MongoDB** — pick whichever is easiest:
  - **Local MongoDB** on `127.0.0.1:27017`
  - **Docker:** `docker run -d --name xpenzee-mongo -p 27017:27017 mongo:7`
  - **MongoDB Atlas** free M0 cluster
- *(Optional)* A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### 1. Clone & Install
```bash
git clone https://github.com/Master-Bruce-Wayne/Xpenzee.git
cd Xpenzee
npm run install:all
```

### 2. Configure `server/.env`

```bash
# macOS / Linux / Git Bash
cp server/.env.example server/.env
```
```powershell
# Windows PowerShell
Copy-Item server\.env.example server\.env
```

Generate a strong `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/xpenzee
JWT_SECRET=<paste-generated-secret>
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash
```

> **Frontend env?** Optional for local development—Vite automatically proxies `/api` to `http://localhost:5000`. If you change the backend port, copy `frontend/.env.example` to `frontend/.env` and update `VITE_API_URL`.

### 3. Run Both Servers
Open two terminals from the root directory:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:server
```
```bash
# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

### 4. Verify It Works
1. Open `http://localhost:5000/api/health` → `{ "status": "ok", "aiEnabled": false }` (`true` if `GEMINI_API_KEY` is set).
2. Open `http://localhost:5173`, sign up, create a category, and add an expense!

---

## Root Scripts

| Command | Description |
| :--- | :--- |
| `npm run install:all` | Install dependencies in both `server/` and `frontend/` |
| `npm run dev:server` | Start Express API with `node --watch` |
| `npm run dev:frontend` | Start Vite dev server on port `5173` |
| `npm run lint` | Run ESLint on `frontend/` |
| `npm run build` | Build production bundle in `frontend/dist/` |
| `npm start` | Start Express API in production mode |

---

## API Reference

| Group | Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- | :--- |
| Health | `GET` | `/api/health` | Public | Server & AI status |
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
| AI | `GET` | `/api/ai/status` | Required | Check if Gemini AI is enabled |
| AI | `POST` | `/api/ai/parse-expense` | Required | Parse natural language into expense fields |
| AI | `POST` | `/api/ai/monthly-summary` | Required | Generate monthly spending insights |

---

## Security & Keys

- **Never commit `.env` files or API keys.** Both `.env` and `**/.env` are ignored in `.gitignore`.
- **Keep `GEMINI_API_KEY` server-only** in `server/.env`. Never expose it in `frontend/` via `VITE_*` variables.
- Found a security issue? Please follow [SECURITY.md](./SECURITY.md) instead of opening a public issue.

---

## Roadmap / Good First Issues

- [ ] UI modals to **edit** existing expenses & categories (backend `PUT` routes already exist)
- [ ] Dark-mode styling for charts & date-based spending trend / bar chart
- [ ] Search, category/date filters, and CSV export on History page
- [ ] Month selector on Dashboard & Categories pages
- [ ] Automated unit & API integration tests (Vitest, Supertest)
- [ ] Improved mobile sidebar / responsive layout

---

## Contributing

Contributions are always welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for setup details, coding guidelines, and the PR workflow, and please follow our [Code of Conduct](./CODE_OF_CONDUCT.md).

1. Fork the repository
2. Create a branch (`git checkout -b feat/your-feature`)
3. Verify `npm run lint` and `npm run build` pass
4. Open a Pull Request against `main`

---

## License

This project is licensed under the **MIT License** — see [LICENSE](./LICENSE) for details.

<div align="center">

If you find **Xpenzee** useful, consider giving it a ⭐ on GitHub!

</div>
