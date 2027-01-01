# Contributing to Xpenzee

Thank you for your interest in contributing to **Xpenzee**! Contributions of all sizes—bug fixes, UI polish, documentation improvements, tests, and new features—are welcome.

Please also read and follow our [Code of Conduct](./CODE_OF_CONDUCT.md) and [Security Policy](./SECURITY.md).

---

## Quick Local Setup

### 1. Fork & Clone
```bash
git clone https://github.com/<your-username>/Xpenzee.git
cd Xpenzee
git remote add upstream https://github.com/Master-Bruce-Wayne/Xpenzee.git
```

### 2. Install, configure and run

Follow the [README setup instructions](README.md#local-setup) from the dependency installation step. Use a personal database and the generated local JWT secret. If you test Gemini, enter your own key in the app. A shared provider key is never required.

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
   npm test
   npm run build
   git status
   ```
   Run these commands from the repository root. Put new `*.test.js` files in `frontend/tests/` or `server/tests/` so Node discovers them automatically. The tests run without MongoDB, a running API or a Gemini key.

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

- CSV exports for filtered expense history
- API integration tests and accessibility checks
- More tests for date boundaries and budget calculations

Thank you for helping make **Xpenzee** better!
