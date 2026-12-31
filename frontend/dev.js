/* global process */
import { spawn } from "node:child_process";
import { createServer } from "vite";

// Run the API from its own directory so dotenv never loads the root .env.
const web = await createServer({ server: { host: "127.0.0.1", port: 5174, strictPort: true } });
await web.listen();
const api = spawn(process.execPath, ["src/server.js"], {
  cwd: new URL("../server/", import.meta.url),
  stdio: "inherit",
  windowsHide: true,
});
api.once("exit", async (code) => {
  await web.close();
  process.exitCode = code ?? 0;
});
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => api.kill());
}
web.printUrls();
