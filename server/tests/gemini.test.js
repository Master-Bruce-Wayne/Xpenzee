import test from "node:test";
import assert from "node:assert/strict";
import { generateMonthlySummaryWithAI, parseExpenseWithAI } from "../src/services/geminiService.js";

// Intercept the SDK transport. No real keys, Google calls or MongoDB required.
test("Gemini never falls back to the platform's environment", async (t) => {
  const previous = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "unused-platform-fixture";
  t.after(() => {
    if (previous === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previous;
  });
  const transport = t.mock.method(globalThis, "fetch", () => {
    throw new Error("Unexpected network request");
  });
  await assert.rejects(generateMonthlySummaryWithAI("", {}), { statusCode: 400 });
  await assert.rejects(parseExpenseWithAI("   ", "tea"), { statusCode: 400 });
  assert.equal(transport.mock.callCount(), 0);
});

test("concurrent Gemini requests use only their respective keys", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const key = new Headers(options.headers).get("x-goog-api-key");
    requests.push({ key, url: String(url), body: options.body });
    const text = key === "fixture-summary" ? "Monthly summary" : '{"amount":10}';
    return Response.json({ candidates: [{ content: { role: "model", parts: [{ text }] } }] });
  });
  const [summary, entry] = await Promise.all([
    generateMonthlySummaryWithAI("fixture-summary", { month: "2026-12" }),
    parseExpenseWithAI("fixture-parse", "Tea for 10"),
  ]);
  assert.equal(summary, "Monthly summary");
  assert.equal(entry.amount, 10);
  assert.deepEqual(requests.map((r) => r.key).sort(), ["fixture-parse", "fixture-summary"]);
  for (const { url, body } of requests) {
    assert.doesNotMatch(url + body, /fixture-(summary|parse)/);
  }
});

test("provider failures do not expose credentials or raw diagnostics", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({
    error: { code: 403, message: "provider diagnostics for fixture-secret" },
  }, { status: 403 }));
  await assert.rejects(generateMonthlySummaryWithAI("fixture-secret", {}), (err) => {
    assert.equal(err.statusCode, 400);
    assert.doesNotMatch(err.message, /fixture-secret|provider diagnostics/);
    return true;
  });
});
