# Security Policy

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities, exposed secrets, or authentication/authorization bugs.

Instead, report vulnerabilities privately using **GitHub Security Advisories**:
1. Go to the **Security** tab of `https://github.com/Master-Bruce-Wayne/Xpenzee`.
2. Click **Advisories** → **Report a vulnerability**.
3. Provide a clear description, affected file(s) or endpoint(s), steps to reproduce, and potential impact.

You can expect an initial acknowledgment as soon as possible, and we will coordinate a fix before publicly disclosing details.

## Security Expectations for Contributors

- **Never commit secrets:** Do not commit `.env` files, API keys, JWT secrets, database URIs, or session cookies.
- **Personal Gemini keys** are entered in the app, kept in tab memory and sent only on explicit AI requests. Never persist them, expose them through build variables, configure a shared fallback or log the `X-Gemini-API-Key` header. Use HTTPS outside loopback.
- **Strict data isolation:** Every category, expense, and AI endpoint on the server must remain scoped to `req.user._id`.
- **Safe local development:** Use your own MongoDB database and (optional) Gemini key when developing or testing locally.

## Supported Versions

Security fixes are applied to the latest state of the `main` branch.
