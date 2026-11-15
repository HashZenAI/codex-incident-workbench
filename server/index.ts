import { createApp } from "./app.js";

const port = Number(process.env.BACKEND_PORT ?? 4310);
if (!Number.isInteger(port) || port < 1024 || port > 65535)
  throw new Error("Invalid BACKEND_PORT");
const app = createApp(undefined, port);
try {
  await app.listen({ port, host: "127.0.0.1" });
  console.log(`HashZen backend: http://127.0.0.1:${port}`);
} catch (error) {
  console.error(
    error instanceof Error ? error.message : "Backend startup failed",
  );
  process.exitCode = 1;
}
let closing = false;
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, async () => {
    if (closing) return;
    closing = true;
    await app.close();
  });
}
