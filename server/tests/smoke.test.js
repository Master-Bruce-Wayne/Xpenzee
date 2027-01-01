import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import app from "../src/app.js";

test("API routes load and protect private endpoints", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => {
    if (!server.listening) return;
    return new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  await once(server, "listening");
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  const health = await fetch(`${base}/api/health`);
  assert.equal(health.status, 200);
  const healthBody = await health.json();
  assert.equal(healthBody.status, "ok");

  for (const path of ["/api/auth/me", "/api/categories", "/api/expenses", "/api/ai/status"]) {
    const res = await fetch(`${base}${path}`);
    assert.equal(res.status, 401, `Expected 401 for ${path}, got ${res.status}`);
  }

  const missing = await fetch(`${base}/api/nonexistent`);
  assert.equal(missing.status, 404);
});
