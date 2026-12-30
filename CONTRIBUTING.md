# Contributing to Xpenzee

Thank you for your interest in contributing to **Xpenzee**! Contributions of all sizes—bug fixes, UI polish, documentation improvements, tests, and new features—are welcome.

Please also read and follow our [Code of Conduct](./CODE_OF_CONDUCT.md) and [Security Policy](./SECURITY.md).

---

## Quick Local Setup

### Prerequisites
- **Git**
- **Node.js 18+** (Node 20+ recommended)
- **MongoDB** (choose any one):
  - **Local MongoDB** running on `127.0.0.1:27017`
  - **Docker:**
    ```bash
    docker run -d --name xpenzee-mongo -p 27017:27017 mongo:7
    ```
  - **MongoDB Atlas** free M0 cluster
- *(Optional)* A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/) if you are working on AI features. Without it, Xpenzee still runs cleanly with AI features disabled.

### 1. Fork & Clone
```bash
git clone https://github.com/<your-username>/Xpenzee.git
cd Xpenzee
git remote add upstream https://github.com/Master-Bruce-Wayne/Xpenzee.git
```

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables

Copy `server/.env.example` to `server/.env`:
- **macOS / Linux / Git Bash:**
  ```bash
  cp server/.env.example server/.env
  ```
- **Windows PowerShell:**
  ```powershell
  Copy-Item server\.env.example server\.env
  ```

Generate a random `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Update `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/xpenzee
JWT_SECRET=<paste-generated-secret>
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash
```

> **Note:** Never commit `.env` files, API keys, or real database credentials. Contributors must use their own local/personal database and API keys.

`frontend/.env` is optional during local development because Vite automatically proxies `/api` to `http://localhost:5000`.

### 4. Start Both Servers
Open two terminals from the repository root:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:server
```

```bash
# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

Verify the server is healthy by visiting `http://localhost:5000/api/health`. You should see:
```json
{ "status": "ok", "aiEnabled": false }
```
*(Shows `true` when `GEMINI_API_KEY` is configured.)*

---

## Contribution Workflow

1. **Find or open an issue** first for non-trivial changes so we can align on the approach. Look for issues labeled `good first issue` or `help wanted` to get started quickly.
2. **Sync with `upstream` and create a branch:**
   ```bash
   git checkout main
   git pull upstream main
   git checkout -b feat/short-description
   ```
   Suggested branch prefixes: `feat/`, `fix/`, `docs/`, `refactor/`, `chore/`, `test/`.
3. **Make focused, well-scoped changes** following the existing project structure:
   - Frontend code lives in `frontend/src/` (React 19 + Vite + Redux Toolkit + Tailwind CSS).
   - Backend code lives in `server/src/` (Express + Mongoose + ESM).
   - Keep secrets strictly in `server/.env` (never add `VITE_GEMINI_API_KEY` or other secrets to `frontend/`).
4. **Verify before committing:**
   ```bash
   npm run lint
   npm run build
   git status
   ```
   Ensure no `.env` files or unrelated artifacts are staged.
5. **Commit using clear messages** (Conventional Commits style preferred):
   - `feat: add expense editing modal`
   - `fix: handle empty date input in AddNew`
   - `docs: clarify MongoDB Atlas setup steps`
6. **Push and open a Pull Request** against `Master-Bruce-Wayne/Xpenzee:main`. Fill out the PR template and attach screenshots or a short GIF for UI changes.

---

## Code Guidelines

- Keep code readable, modular, and consistent with surrounding files.
- Scope **every** database query, update, and delete on the backend to `req.user._id`.
- Validate request bodies and ObjectIds cleanly; pass unexpected errors to `next(err)`.
- Prefer React Router `<Link>` over `<a href>` for internal navigation.
- Avoid introducing unnecessary dependencies—explain why if you add one.

---

## Good Areas to Contribute

- Edit existing expenses and categories from the UI (`PUT` endpoints are already wired on the backend!)
- Dark-themed Recharts styling & switching `LineChart` to a `BarChart` or date-based trend chart
- Filtering, search, and CSV export on the expense history table
- Automated tests (Vitest / React Testing Library for frontend, Supertest for backend)
- Month selector on Dashboard & Categories pages
- Accessibility & mobile responsiveness improvements

Thank you for helping make **Xpenzee** better!
