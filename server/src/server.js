import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { isGeminiConfigured } from "./services/geminiService.js";

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in server/.env");
  }

  await connectDB();

  if (!isGeminiConfigured()) {
    console.warn("GEMINI_API_KEY is not set — AI endpoints will run in disabled mode (503).");
  }

  app.listen(PORT, () => {
    console.log(`Xpenzee server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
