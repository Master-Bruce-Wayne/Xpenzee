import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import dotenv from "dotenv";
import mongoose from "mongoose";

// Only used on machines explicitly configured with a private MongoDB data folder.
export async function startLocalMongo(dir) {
  const config = dotenv.config({ path: join(dir, "server.env") });
  if (config.error || !config.parsed?.MONGO_URI || !existsSync(join(dir, "data", "WiredTiger"))) {
    throw new Error("Missing local database or credentials. Check LOCAL_MONGO_DIR.");
  }
  const { hostname, port } = new URL(process.env.MONGO_URI);
  if (hostname !== "127.0.0.1" || !port) throw new Error("Local MongoDB requires an IPv4 loopback address and port.");

  const client = new mongoose.mongo.MongoClient(process.env.MONGO_URI, { serverSelectionTimeoutMS: 1200 });
  try {
    await client.db().command({ ping: 1 });
    return;
  } catch (err) {
    if (err.cause?.code !== "ECONNREFUSED" && !err.message.includes("ECONNREFUSED")) throw err;
  } finally {
    await client.close();
  }

  const mongo = spawn(process.env.MONGOD_BIN || "mongod", [
    "--dbpath", join(dir, "data"), "--bind_ip", hostname, "--port", port, "--auth",
    "--logpath", join(dir, "mongod.log"), "--logappend", "--wiredTigerCacheSizeGB", "0.25",
  ], { windowsHide: true, detached: true, stdio: "ignore" });
  await new Promise((resolve, reject) => {
    mongo.once("error", reject);
    mongo.once("spawn", resolve);
  });
  mongo.unref();
  // Mongoose handles readiness and retries in connectDB.
  await wait(500);
  if (mongo.exitCode !== null) throw new Error("MongoDB exited. Check mongod.log in LOCAL_MONGO_DIR.");
}
