import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  if (process.env.LOCAL_MONGO_DIR) {
    const { startLocalMongo } = await import("./config/localMongo.js");
    await startLocalMongo(process.env.LOCAL_MONGO_DIR);
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in server/.env");
  }

  await connectDB();

  app.listen(PORT, process.env.HOST, () => {
    console.log(`Xpenzee server running on http://${process.env.HOST || "localhost"}:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
