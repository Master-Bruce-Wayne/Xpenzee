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

## Claiming an issue

Post a new comment containing only `/assign` on an open, unlocked issue. If the issue is free, the bot assigns it to you and posts your deadline. Otherwise, it gives you a place in the queue in comment order. Repeat requests don't change your position or reset your timer. Delete your request to leave the queue while you're waiting.

You have **72 hours from assignment** to open a pull request against `main`. Include `Closes #123` in the PR description, replacing `123` with the issue number. Check that the PR appears under **Development** on the issue. Your own open draft PR counts. Another contributor's PR or a plain mention of the issue doesn't count.

The bot checks about every 15 minutes. After the deadline, it releases the issue if you have no open linked PR, including if you later close or unlink your PR. The next person in line gets a fresh 72 hours. If nobody is waiting, the issue becomes available again.

Maintainers can remove an assignee to advance the queue early. Manual assignments have no timer. Reopening a closed issue clears the old queue.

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
