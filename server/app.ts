import Fastify from "fastify";
import { Runtime } from "./codex/runtime.js";

export function createApp(runtime = new Runtime(), port = 4310) {
  const app = Fastify({ logger: false, bodyLimit: 4096 });
  const hosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
  const origins = new Set(["http://127.0.0.1:3000", "http://localhost:3000"]);
  app.addHook("onRequest", async (request, reply) => {
    if (!hosts.has(request.headers.host ?? ""))
      return reply.code(403).send({ error: "Local access only" });
    if (request.headers.origin && !origins.has(request.headers.origin)) {
      return reply.code(403).send({ error: "Origin not allowed" });
    }
    if (request.headers["sec-fetch-site"] === "cross-site")
      return reply.code(403).send({ error: "Cross-site access denied" });
  });
  app.get("/api/health", async () => ({
    status: "ok",
    service: "hashzen-workbench",
    executionEnabled: false,
  }));
  app.get("/api/runtime", async () => runtime.snapshot());
  app.post("/api/runtime/connect", async (_request, reply) => {
    void runtime.connect();
    return reply.code(202).send({ accepted: true });
  });
  app.post("/api/runtime/disconnect", async () => {
    runtime.disconnect();
    return { disconnected: true };
  });
  const streams = new Set<() => void>();
  app.get("/api/events", (request, reply) => {
    if (streams.size >= 10)
      return reply.code(503).send({ error: "Too many event connections" });
    reply.hijack();
    reply.raw.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    const send = () => {
      if (reply.raw.writableLength > 256_000) return close();
      reply.raw.write(`data: ${JSON.stringify(runtime.snapshot())}\n\n`);
    };
    const heartbeat = setInterval(
      () => reply.raw.write(": heartbeat\n\n"),
      15_000,
    );
    const close = () => {
      clearInterval(heartbeat);
      runtime.off("change", send);
      streams.delete(close);
      reply.raw.end();
    };
    streams.add(close);
    runtime.on("change", send);
    reply.raw.on("close", close);
    request.raw.on("error", close);
    send();
  });
  app.addHook("preClose", async () => {
    for (const close of streams) close();
    runtime.disconnect();
  });
  return app;
}
